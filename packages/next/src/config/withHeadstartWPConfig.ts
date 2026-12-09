import { ConfigError, getSite, type HeadlessConfig } from '@headstartwp/core';
import fs from 'fs';
import type { NextConfig } from 'next';
import path from 'path';
import { ConcatOperation, ModifySourcePlugin } from './plugins/ModifySourcePlugin';

/**
 * @deprecated the built-in linaria/wyw-in-js integration is deprecated and will be
 * removed in the next major version. Configure the loader via `nextConfig.webpack` instead.
 */
type NextConfigWithLinaria = NextConfig & { linaria?: Record<string, unknown> };

type RemotePattern = {
	protocol?: 'http' | 'https';
	hostname: string;
	port?: string;
	pathname?: string;
};

const LINARIA_EXTENSION = '.linaria.module.css';

const isPackageInstalled = (packageName: string): boolean => {
	try {
		if (require.resolve(packageName)) {
			return true;
		}
	} catch (error) {
		// do nothing
	}

	return false;
};

function traverse(rules) {
	for (const rule of rules) {
		if (typeof rule.loader === 'string' && rule.loader.includes('css-loader')) {
			if (
				rule.options &&
				rule.options.modules &&
				typeof rule.options.modules.getLocalIdent === 'function'
			) {
				const nextGetLocalIdent = rule.options.modules.getLocalIdent;
				rule.options.modules.mode = 'local';
				rule.options.modules.auto = true;
				rule.options.modules.exportGlobals = true;
				rule.options.modules.exportOnlyLocals = false;
				rule.options.modules.getLocalIdent = (context, _, exportName, options) => {
					if (context.resourcePath.includes(LINARIA_EXTENSION)) {
						return exportName;
					}
					return nextGetLocalIdent(context, _, exportName, options);
				};
			}
		}
		if (typeof rule.use === 'object') {
			traverse(Array.isArray(rule.use) ? rule.use : [rule.use]);
		}
		if (Array.isArray(rule.oneOf)) {
			traverse(rule.oneOf);
		}
	}
}

function readNextPackageJson() {
	try {
		// Use require.resolve to get the path to the package.json
		const nextPackageJsonPath = require.resolve('next/package.json');
		const nextPackageJson = nextPackageJsonPath
			? JSON.parse(fs.readFileSync(nextPackageJsonPath, 'utf8'))
			: {};

		return nextPackageJson;
	} catch (e) {
		return {};
	}
}

function meetsMinimumVersion(versionString: string, compareVersion: number): boolean {
	if (versionString === 'latest') {
		return true;
	}

	try {
		// Remove the prefix (^, >=) from the version string
		const cleanedVersion = versionString.replace(/^[^\d]*/, '');

		// Split the version into major, minor, and patch components
		const [major] = cleanedVersion.split('.').map(Number);

		// Compare the major version number
		return major >= compareVersion;
	} catch (e) {
		return false;
	}
}

/**
 * HOC used to wrap the nextjs config object with the headless config object.
 *
 * @param {object} nextConfig The nextjs config object
 * @param {object} headlessConfig The headless config
 * @param withHeadstarWPConfigOptions
 * @returns
 */
export function withHeadstartWPConfig(
	nextConfig: NextConfig = {},
	headlessConfig: HeadlessConfig = {},
	withHeadstarWPConfigOptions: { injectConfig: boolean } = { injectConfig: true },
): NextConfig {
	const cwd = process.cwd();
	const isUsingAppRouter =
		fs.existsSync(path.join(cwd, 'src', 'app')) || fs.existsSync(path.join(cwd, 'app'));

	const headlessConfigPath = path.resolve(cwd, 'headless.config.js');
	const headstartWpConfigPath = path.resolve(cwd, 'headstartwp.config.js');
	const headstartWpConfigClientPath = path.resolve(cwd, 'headstartwp.config.client.js');
	const headstartWpConfigServerPath = path.resolve(cwd, 'headstartwp.config.server.js');

	let clientConfigPath = '';
	let serverConfigPath = '';

	if (fs.existsSync(headstartWpConfigClientPath)) {
		clientConfigPath = headstartWpConfigClientPath;
	}

	if (fs.existsSync(headstartWpConfigServerPath)) {
		serverConfigPath = headstartWpConfigServerPath;
	}

	if (!clientConfigPath && !serverConfigPath) {
		if (fs.existsSync(headstartWpConfigPath)) {
			clientConfigPath = headstartWpConfigPath;
			serverConfigPath = headstartWpConfigPath;
		} else if (fs.existsSync(headlessConfigPath)) {
			clientConfigPath = headlessConfigPath;
			serverConfigPath = headlessConfigPath;
		}
	}

	// Normalize paths for webpack
	if (clientConfigPath) {
		clientConfigPath = path.normalize(clientConfigPath).replace(/\\/g, '/');
	}
	if (serverConfigPath) {
		serverConfigPath = path.normalize(serverConfigPath).replace(/\\/g, '/');
	}

	if (!clientConfigPath && !serverConfigPath) {
		throw new ConfigError(
			'Missing config, when splitting config between server and client you need to specify both headstartwp.config.client.js and headstartwp.server.config.js',
		);
	}

	if (Object.keys(headlessConfig).length === 0) {
		// eslint-disable-next-line
		headlessConfig = require(serverConfigPath);
	}

	if (!headlessConfig.sourceUrl && !headlessConfig.sites) {
		throw new ConfigError(
			'Missing sourceUrl in headstartwp.config.js (or headless.config.js). Please add it to your config file.',
		);
	}

	const imageDomains: string[] = nextConfig.images?.domains ?? [];

	const sites = headlessConfig.sites || [headlessConfig];
	const isMultisite = (headlessConfig?.sites?.length ?? 0) > 0;

	sites.forEach((site) => {
		try {
			const imageMainDomain = new URL(site.sourceUrl || '');

			imageDomains.push(imageMainDomain.hostname);
		} catch (e) {
			// do nothing
		}
	});

	const nextPackageJson = readNextPackageJson();
	const useImageRemotePatterns = meetsMinimumVersion(nextPackageJson?.version ?? '', 14);
	const imageConfig: { domains?: string[]; remotePatterns?: RemotePattern[] } = {};

	if (useImageRemotePatterns) {
		imageConfig.remotePatterns =
			nextConfig?.images?.remotePatterns ??
			imageDomains.map((each) => {
				return {
					hostname: each,
				};
			});
	} else {
		imageConfig.domains = imageDomains;
	}

	const config: NextConfig = {
		...nextConfig,
		images: {
			...nextConfig.images,
			...imageConfig,
		},
		async rewrites() {
			const rewrites =
				typeof nextConfig.rewrites === 'function' ? await nextConfig.rewrites() : [];

			sites.forEach((rawSite) => {
				const site = getSite(rawSite);
				const wpUrl = site.sourceUrl;

				let prefix = isMultisite ? '/_sites/:site' : '';
				if (isUsingAppRouter) {
					prefix = isMultisite ? '/:site' : '';
				}

				const shouldRewriteYoastSEOUrls =
					site.integrations?.yoastSEO?.enable === true ? 1 : 0;

				// Extract site host for has check
				let siteHost = site.host;

				// If host is not defined but hostUrl is, infer host from hostUrl
				if (typeof siteHost === 'undefined' && typeof site.hostUrl !== 'undefined') {
					try {
						const url = new URL(site.hostUrl);
						siteHost = url.host;
					} catch (e) {
						// do nothing, keep siteHost undefined
					}
				}

				const hasHostCheck = siteHost && {
					has: [{ type: 'header' as const, key: 'host', value: siteHost }],
				};

				const defaultRewrites = [
					{
						source: `${prefix}/cache-healthcheck`,
						destination: '/api/cache-healthcheck',
						...hasHostCheck,
					},
					{
						source: `${prefix}/block-library.css`,
						destination: `${wpUrl}/wp-includes/css/dist/block-library/style.min.css`,
						...hasHostCheck,
					},
					{
						source: `${prefix}/feed`,
						destination: `${wpUrl}/feed/?rewrite_urls=1`,
						...hasHostCheck,
					},
					{
						source: `${prefix}/robots.txt`,
						destination: `${wpUrl}/robots.txt?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
						...hasHostCheck,
					},
					// Yoast redirects sitemap.xml to sitemap_index.xml,
					// doing this upfront to avoid being redirected to the wp domain
					{
						source: `${prefix}/sitemap.xml`,
						destination: `${wpUrl}/sitemap_index.xml?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
						...hasHostCheck,
					},
					// this matches anything that has sitemap and ends with .xml.
					// This could probably be fine tuned but this should do the trick
					{
						// eslint-disable-next-line
						source: `${prefix}/:sitemap(.*sitemap.*\.xml)`,
						destination: `${wpUrl}/:sitemap?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
						...hasHostCheck,
					},
					// This is to match the sitemap stylesheet,
					// which gets added into the sitemap xml markup by Yoast.
					// And if we don't rewrite this, users may see CSP/CORS error
					// due to different host domains in the url,
					// between WordPress and NextJS app.
					{
						// eslint-disable-next-line
						source: "/:path(.*main-sitemap\.xsl)",
						destination: `${wpUrl}/:path`,
						...hasHostCheck,
					},
					{
						source: `${prefix}/ads.txt`,
						destination: `${wpUrl}/ads.txt`,
						...hasHostCheck,
					},
				];
				if (Array.isArray(rewrites)) {
					rewrites.push(...defaultRewrites);
				} else {
					rewrites.fallback = rewrites.fallback ?? [];
					rewrites.fallback.push(...defaultRewrites);
				}
			});

			return rewrites;
		},

		webpack: (config, options) => {
			const importSetHeadlessClientConfig = `
				import { setHeadstartWPConfig as __setHeadstartWPConfig } from '@headstartwp/core/utils';
				import __headlessConfig from '${clientConfigPath}';
				__setHeadstartWPConfig(__headlessConfig);
			`;

			const importSetHeadlessServerConfig = `
				import { setHeadstartWPConfig as __setHeadstartWPConfig } from '@headstartwp/core/utils';
				import __headlessConfig from '${serverConfigPath}';
				__setHeadstartWPConfig(__headlessConfig);
			`;

			config.plugins.push(
				new ModifySourcePlugin({
					rules: [
						{
							test: (normalModule) => {
								if (!withHeadstarWPConfigOptions.injectConfig) {
									return false;
								}

								const userRequest = normalModule.userRequest || '';

								const startIndex =
									userRequest.lastIndexOf('!') === -1
										? 0
										: userRequest.lastIndexOf('!') + 1;

								const moduleRequest = userRequest
									.substring(startIndex)
									.replace(/\\/g, '/');

								// skip next/dist/pages/_app.js
								if (/next\/dist\/pages\/_app.js/.test(moduleRequest)) {
									return false;
								}

								if (moduleRequest.includes('node_modules')) {
									return false;
								}

								const matched =
									/_app.(tsx|ts|js|mjs|jsx)$/.test(moduleRequest) ||
									/middleware.(ts|js|mjs)$/.test(moduleRequest) ||
									/pages\/api\/.*.(ts|js|mjs)/.test(moduleRequest) ||
									/app\/.*layout.(tsx|ts|js|mjs|jsx)$/.test(moduleRequest) ||
									/app\/.*.\/route.(ts|js|mjs)$/.test(moduleRequest);

								return matched;
							},
							operations: [
								new ConcatOperation(
									'start',
									options.isServer && options.nextRuntime === 'nodejs'
										? importSetHeadlessServerConfig
										: importSetHeadlessClientConfig,
								),
							],
						},
					],
				}),
			);

			const isLinariaInstalled =
				isPackageInstalled('@linaria/webpack-loader') ||
				isPackageInstalled('@wyw-in-js/webpack-loader');

			// only load linaria with the pages router configuration if not using app router
			if (isLinariaInstalled && !isUsingAppRouter) {
				// eslint-disable-next-line no-console
				console.warn(
					'[@headstartwp/next] Deprecation notice: built-in linaria/wyw-in-js support is ' +
						'deprecated and will be removed in the next major version. HeadstartWP no longer ' +
						'ships a styling solution — configure the loader yourself via `nextConfig.webpack` ' +
						'if you want to keep using it.',
				);

				const isWYWInJS = isPackageInstalled('@wyw-in-js/webpack-loader');

				traverse(config.module.rules);
				config.module.rules.push({
					test: /\.(tsx|ts|js|mjs|jsx)$/,
					exclude: /node_modules/,
					use: [
						{
							loader: isWYWInJS
								? '@wyw-in-js/webpack-loader'
								: '@linaria/webpack-loader',
							options: {
								sourceMap: process.env.NODE_ENV !== 'production',
								...((nextConfig as NextConfigWithLinaria).linaria || {}),
								extension: LINARIA_EXTENSION,
								babelOptions: {
									presets: ['next/babel', isWYWInJS ? '@wyw-in-js' : '@linaria'],
								},
							},
						},
					],
				});
			}

			if (typeof nextConfig.webpack === 'function') {
				return nextConfig.webpack(config, options);
			}

			return config;
		},
	};

	// if i18n is sets
	// but we are on pages router
	// error it out!
	if ((headlessConfig.i18n?.locales?.length ?? 0) > 0 && !isUsingAppRouter) {
		throw new ConfigError(
			'The `i18n` option is not supported in the pages router. In the Pages router you must set the locales in the next config',
		);
	}

	return config;
}

export function withHeadlessConfig(
	nextConfig: NextConfig = {},
	headlessConfig: HeadlessConfig = {},
	withHeadstarWPConfigOptions: { injectConfig: boolean } = {
		injectConfig: true,
	},
) {
	return withHeadstartWPConfig(nextConfig, headlessConfig, withHeadstarWPConfigOptions);
}
