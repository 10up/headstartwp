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
	/(^|\/)_app\.(tsx|ts|jsx|js|mjs)$/,
	/(^|\/)(proxy|middleware)\.(ts|js|mjs)$/,
	/(^|\/)pages\/api\/.*\.(ts|js|mjs)$/,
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

			// Check if i18n is configured for pages router
			const hasI18n =
				!isUsingAppRouter &&
				nextConfig.i18n !== undefined &&
				nextConfig.i18n !== null &&
				Array.isArray(nextConfig.i18n.locales) &&
				nextConfig.i18n.locales.length > 0;
			const locales = hasI18n && nextConfig.i18n ? nextConfig.i18n.locales : [];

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

				// Helper function to create rewrite sources with locale support
				// Returns an array of sources to handle both localized and non-localized paths
				const createRewriteSources = (path: string): string[] => {
					if (hasI18n && locales.length > 0) {
						// For pages router with i18n, create rewrites for each locale plus default
						const sources: string[] = [];
						// Add rewrite without locale (for default locale or when locale is stripped)
						sources.push(`${prefix}${path}`);
						// Add rewrites for each locale
						locales.forEach((locale) => {
							sources.push(`${prefix}/${locale}${path}`);
						});
						return sources;
					}
					return [`${prefix}${path}`];
				};

				// Build rewrites array - create multiple rewrites for each path when i18n is enabled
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

				// Create rewrites for each path (with locale variants if i18n is enabled)
				rewritePaths.forEach(({ path, destination }) => {
					const sources = createRewriteSources(path);
					sources.forEach((source) => {
						defaultRewrites.push({
							source,
							destination,
							...hasHostCheck,
						});
					});
				});

				// Handle sitemap stylesheet separately (it doesn't use prefix)
				const sitemapXslPath = '/:path(.*main-sitemap\\.xsl)';
				if (hasI18n && locales.length > 0) {
					// Add rewrite without locale
					defaultRewrites.push({
						// eslint-disable-next-line
						source: sitemapXslPath,
						destination: `${wpUrl}/:path`,
						...hasHostCheck,
					});
					// Add rewrites for each locale
					locales.forEach((locale) => {
						defaultRewrites.push({
							// eslint-disable-next-line
							source: `/${locale}${sitemapXslPath}`,
							destination: `${wpUrl}/:path`,
							...hasHostCheck,
						});
					});
				} else {
					defaultRewrites.push({
						// eslint-disable-next-line
						source: sitemapXslPath,
						destination: `${wpUrl}/:path`,
						...hasHostCheck,
					});
				}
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
