import { ConfigError, getSite, type HeadlessConfig } from '@headstartwp/core';
import fs from 'fs';
import type { NextConfig } from 'next';
import path from 'path';

/**
 * Resolves the path to the compiled config-injection loader.
 *
 * Turbopack resolves loaders from disk, so it must be referenced by an absolute path to the
 * built (js) file.
 *
 * @returns absolute path to the loader
 */
function resolveInjectConfigLoader(): string {
	const candidates = [
		'./loaders/injectHeadstartWPConfigLoader.js',
		// resolves the TypeScript source when running from `src` (e.g. under jest)
		'./loaders/injectHeadstartWPConfigLoader',
	];

	for (const candidate of candidates) {
		try {
			return require.resolve(candidate);
		} catch (e) {
			// try the next candidate
		}
	}

	return path.join(__dirname, 'loaders', 'injectHeadstartWPConfigLoader.js');
}

/**
 * Project relative paths that receive the headstartwp config bootstrap.
 *
 * These are the framework entrypoints where the config must be available before user code runs.
 */
const INJECT_CONFIG_PATHS = [
	/(^|\/)(proxy|middleware)\.(ts|js|mjs)$/,
	/(^|\/)app\/.*layout\.(tsx|ts|jsx|js|mjs)$/,
	/(^|\/)app\/.*\/route\.(ts|js|mjs)$/,
];

type RemotePattern = {
	protocol?: 'http' | 'https';
	hostname: string;
	port?: string;
	pathname?: string;
};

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
	const isUsingPagesRouter =
		fs.existsSync(path.join(cwd, 'src', 'pages')) || fs.existsSync(path.join(cwd, 'pages'));

	if (isUsingPagesRouter && !isUsingAppRouter) {
		throw new ConfigError(
			'HeadstartWP 2.x supports the App Router only, and this project has a `pages` directory but no `app` directory. Move the project to the App Router, or keep it on HeadstartWP 1.x (`npm install @headstartwp/next@v1`).',
		);
	}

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

	// Normalize paths for the bundler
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

	const imageConfig: { remotePatterns?: RemotePattern[] } = {
		remotePatterns:
			nextConfig?.images?.remotePatterns ??
			imageDomains.map((hostname) => {
				return { hostname };
			}),
	};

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

				const prefix = isMultisite ? '/:site' : '';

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

				const defaultRewrites: Array<{
					source: string;
					destination: string;
					has?: Array<{ type: 'header'; key: string; value: string }>;
				}> = [];

				// Define rewrite paths and their destinations
				const rewritePaths = [
					{ path: '/cache-healthcheck', destination: '/api/cache-healthcheck' },
					{
						path: '/block-library.css',
						destination: `${wpUrl}/wp-includes/css/dist/block-library/style.min.css`,
					},
					{ path: '/feed', destination: `${wpUrl}/feed/?rewrite_urls=1` },
					{
						path: '/robots.txt',
						destination: `${wpUrl}/robots.txt?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
					},
					{
						path: '/sitemap.xml',
						destination: `${wpUrl}/sitemap_index.xml?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
					},
					{
						path: '/:sitemap(.*sitemap.*\\.xml)',
						destination: `${wpUrl}/:sitemap?rewrite_urls=${shouldRewriteYoastSEOUrls}`,
					},
					{
						path: '/ads.txt',
						destination: `${wpUrl}/ads.txt`,
					},
				];

				rewritePaths.forEach(({ path, destination }) => {
					defaultRewrites.push({
						source: `${prefix}${path}`,
						destination,
						...hasHostCheck,
					});
				});

				// Handle sitemap stylesheet separately (it doesn't use prefix)
				const sitemapXslPath = '/:path(.*main-sitemap\\.xsl)';
				defaultRewrites.push({
					// eslint-disable-next-line
					source: sitemapXslPath,
					destination: `${wpUrl}/:path`,
					...hasHostCheck,
				});
				if (Array.isArray(rewrites)) {
					rewrites.push(...defaultRewrites);
				} else {
					rewrites.fallback = rewrites.fallback ?? [];
					rewrites.fallback.push(...defaultRewrites);
				}
			});

			return rewrites;
		},
	};

	if (withHeadstarWPConfigOptions.injectConfig) {
		// HeadstartWP needs its config to be registered before any framework entrypoint runs. That
		// is done with a Turbopack loader rule that prepends the bootstrap to those entrypoints.
		const injectConfigLoader = resolveInjectConfigLoader();
		const matchesInjectedPath = {
			any: INJECT_CONFIG_PATHS.map((injectedPath) => ({ path: injectedPath })),
		};

		const injectConfigRules = [
			{
				condition: {
					all: [{ not: 'foreign' }, 'browser', matchesInjectedPath],
				},
				loaders: [
					{ loader: injectConfigLoader, options: { configPath: clientConfigPath } },
				],
			},
			{
				condition: {
					all: [{ not: 'foreign' }, { not: 'browser' }, matchesInjectedPath],
				},
				loaders: [
					{ loader: injectConfigLoader, options: { configPath: serverConfigPath } },
				],
			},
		];

		const turbopackConfig = (nextConfig.turbopack ?? {}) as Record<string, any>;
		const turbopackRules = (turbopackConfig.rules ?? {}) as Record<string, any>;
		const existingRule = turbopackRules['*'];

		config.turbopack = {
			...turbopackConfig,
			rules: {
				...turbopackRules,
				'*': [
					...(Array.isArray(existingRule) ? existingRule : [existingRule].filter(Boolean)),
					...injectConfigRules,
				],
			},
		} as NextConfig['turbopack'];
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
