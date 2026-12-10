// Mock WordPress REST API for the HeadstartWP upgrade harness.
//
// Serves the fixtures captured from js1.10up.com (packages/core/test/__fixtures__)
// with the endpoints and query parameters the starter projects use. Every
// "https://js1.10up.com" in the data is rewritten to this server's own origin.
//
// Usage: node server.mjs [port]   (default 8899)
// Unknown requests return 404 and are logged, so new endpoints show up in the log.

import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const PORT = Number(process.argv[2] || process.env.MOCK_WP_PORT || 8899);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const dir = path.dirname(fileURLToPath(import.meta.url));

const load = (name) =>
	JSON.parse(
		readFileSync(path.join(dir, 'fixtures', name), 'utf8')
			.replaceAll('https:\\/\\/js1.10up.com', ORIGIN.replaceAll('/', '\\/'))
			.replaceAll('https://js1.10up.com', ORIGIN),
	);

const basePosts = load('posts.json');
const pages = load('pages.json');
const categories = load('categories.json');
const tags = load('tags.json');

// A fresh WordPress install has a "sample-page" page; the App Router starter's home page uses it.
const frontPage = pages.find((p) => p.slug === 'front-page');
if (frontPage && !pages.some((p) => p.slug === 'sample-page')) {
	pages.push({
		...structuredClone(frontPage),
		id: 2,
		slug: 'sample-page',
		link: `${ORIGIN}/sample-page/`,
		title: { rendered: 'Sample Page' },
	});
}

// 10 fixture posts are too few for pagination. Clone them twice with new ids, slugs and dates.
const clones = [1, 2].flatMap((n) =>
	basePosts.map((p) => {
		const c = structuredClone(p);
		const date = new Date(new Date(p.date).getTime() - n * 400 * 24 * 3600 * 1000);
		const ymd = date.toISOString().slice(0, 10).replace(/-/g, '/');
		c.id = p.id + n * 1000;
		c.slug = `${p.slug}-${n + 1}`;
		c.date = c.date_gmt = c.modified = c.modified_gmt = date.toISOString().slice(0, 19);
		c.link = `${ORIGIN}/${ymd}/${c.slug}/`;
		c.title = { ...c.title, rendered: `${p.title.rendered} (${n + 1})` };
		if (c.yoast_head_json)
			c.yoast_head_json = { ...c.yoast_head_json, canonical: c.link, og_url: c.link };
		return c;
	}),
);
const posts = [...basePosts, ...clones];

// Tag three posts "headless" so the tag archive has content.
const headlessTag = tags.find((t) => t.slug === 'headless');
if (headlessTag) {
	for (const p of posts.slice(0, 3)) {
		const terms = p._embedded?.['wp:term'];
		if (terms && !terms.flat().some((t) => t.id === headlessTag.id)) {
			terms[1] = [
				...(terms[1] ?? []),
				{
					id: headlessTag.id,
					link: headlessTag.link,
					name: headlessTag.name,
					slug: headlessTag.slug,
					taxonomy: 'post_tag',
				},
			];
		}
		p.tags = [...new Set([...(p.tags ?? []), headlessTag.id])];
	}
}

const users = [
	...new Map(
		[...posts, ...pages].flatMap((p) => p._embedded?.author ?? []).map((u) => [u.id, u]),
	).values(),
];

const HOME_PAGE = pages.find((p) => p.slug === 'front-page');

const menuItem = (id, title, url, object, type, order) => ({
	ID: id,
	title,
	slug: new URL(url).pathname.split('/').filter(Boolean).pop() ?? '',
	post_parent: '0',
	guid: `${ORIGIN}/?p=${id}`,
	menu_item_parent: '0',
	object_id: object,
	url,
	target: '',
	attr_title: '',
	description: '',
	classes: [''],
	menu_order: order,
	post_type: 'nav_menu_item',
	post_mime_type: '',
	object,
	type,
	type_label: type === 'taxonomy' ? 'Category' : 'Page',
});

const appData = {
	menus: {
		primary: [
			menuItem(1001, 'Home', `${ORIGIN}/`, 'custom', 'custom', 1),
			...pages
				.filter((p) => ['about-us', 'privacy-policy'].includes(p.slug))
				.map((p, i) => menuItem(1002 + i, p.title.rendered, p.link, 'page', 'post_type', 2 + i)),
			...categories
				.filter((c) => c.slug === 'news')
				.map((c) => menuItem(1010, c.name, c.link, 'category', 'taxonomy', 10)),
			menuItem(1011, 'Blog', `${ORIGIN}/blog/`, 'custom', 'custom', 11),
		],
	},
	home: { id: HOME_PAGE?.id ?? 0, slug: HOME_PAGE?.slug ?? '' },
	settings: {
		site_name: 'HeadstartWP Upgrade Harness',
		site_desc: 'Mock WordPress backend',
		site_wp_url: ORIGIN,
		site_rss_url: `${ORIGIN}/feed/`,
		posts_per_page: '4',
		privacy_policy_url: `${ORIGIN}/privacy-policy/`,
	},
	redirects: [],
	'theme.json': { settings: {}, styles: { spacing: {} } },
};

const list = (v) =>
	v
		? String(v)
				.split(',')
				.map((s) => decodeURIComponent(s.trim()))
		: [];

const matchesTerm = (item, taxonomy, values) =>
	(item._embedded?.['wp:term'] ?? [])
		.flat()
		.some(
			(t) =>
				t.taxonomy === taxonomy &&
				values.some((v) => (/^\d+$/.test(v) ? Number(v) === t.id : v === t.slug)),
		);

function pick(obj, fields) {
	if (!fields.length) return obj;
	return Object.fromEntries(fields.filter((f) => f in obj).map((f) => [f, obj[f]]));
}

function collection(res, items, q, { postLike = false } = {}) {
	let results = [...items];
	const slug = list(q.get('slug'));
	const include = list(q.get('include')).map(Number);
	const search = q.get('search');

	if (slug.length) results = results.filter((p) => slug.includes(p.slug));
	if (include.length) results = results.filter((p) => include.includes(p.id));
	if (search) {
		const s = search.toLowerCase();
		results = results.filter((p) =>
			[p.title?.rendered, p.content?.rendered, p.name].some((t) => t?.toLowerCase().includes(s)),
		);
	}

	if (postLike) {
		const cats = list(q.get('categories') ?? q.get('category'));
		const tg = list(q.get('tags') ?? q.get('tag'));
		const author = list(q.get('author'));
		if (cats.length) results = results.filter((p) => matchesTerm(p, 'category', cats));
		if (tg.length) results = results.filter((p) => matchesTerm(p, 'post_tag', tg));
		if (author.length)
			results = results.filter((p) =>
				(p._embedded?.author ?? []).some((a) =>
					author.some((v) => (/^\d+$/.test(v) ? Number(v) === a.id : v === a.slug)),
				),
			);
		if (!q.has('_embed')) results = results.map((p) => ({ ...p, _embedded: undefined }));
	}

	const total = results.length;
	const perPage = Math.max(1, Number(q.get('per_page') || 10));
	const page = Math.max(1, Number(q.get('page') || 1));
	const totalPages = Math.max(1, Math.ceil(total / perPage));

	if (page > totalPages) {
		return send(res, 400, {
			code: 'rest_post_invalid_page_number',
			message: 'The page number requested is larger than the number of pages available.',
			data: { status: 400 },
		});
	}

	const fields = list(q.get('_fields'));
	results = results.slice((page - 1) * perPage, page * perPage).map((p) => pick(p, fields));

	return send(res, 200, results, {
		'X-WP-Total': String(total),
		'X-WP-TotalPages': String(totalPages),
	});
}

function single(res, items, id, q) {
	const item = items.find((p) => p.id === Number(id));
	if (!item) return send(res, 404, { code: 'rest_post_invalid_id', data: { status: 404 } });
	return send(res, 200, q.has('_embed') ? item : { ...item, _embedded: undefined });
}

function yoastHead(res, q) {
	const url = (q.get('url') || '').replace(/\/?$/, '/');
	const item = [...posts, ...pages, ...categories, ...tags].find(
		(p) => (p.link || '').replace(/\/?$/, '/') === url,
	);
	// Real Yoast always includes robots; some fixtures and the fallback do not.
	const robots = {
		index: 'index',
		follow: 'follow',
		'max-snippet': 'max-snippet:-1',
		'max-image-preview': 'max-image-preview:large',
		'max-video-preview': 'max-video-preview:-1',
	};
	const json = item?.yoast_head_json ?? {
		title: 'HeadstartWP Upgrade Harness',
		canonical: q.get('url'),
	};
	return send(res, 200, {
		status: 200,
		html: item?.yoast_head ?? '<title>HeadstartWP Upgrade Harness</title>',
		json: { robots, ...json },
	});
}

function searchEndpoint(res, q) {
	const s = (q.get('search') || '').toLowerCase();
	const subtype = list(q.get('subtype') || 'post,page');
	const items = [
		...(subtype.includes('post') ? posts : []),
		...(subtype.includes('page') ? pages : []),
	].filter(
		(p) =>
			!s ||
			p.title.rendered.toLowerCase().includes(s) ||
			p.content.rendered.toLowerCase().includes(s),
	);
	const mapped = items.map((p) => ({
		id: p.id,
		title: p.title.rendered,
		url: p.link,
		type: 'post',
		subtype: p.type,
		_embedded: q.has('_embed') ? { self: [p] } : undefined,
	}));
	return collection(
		res,
		mapped,
		new URLSearchParams({ per_page: q.get('per_page') || '10', page: q.get('page') || '1' }),
	);
}

function send(res, status, body, headers = {}) {
	res.writeHead(status, {
		'Content-Type': 'application/json; charset=UTF-8',
		'Access-Control-Expose-Headers': 'X-WP-Total, X-WP-TotalPages, Link',
		...headers,
	});
	res.end(JSON.stringify(body));
}

// Optional delay (ms) on post list requests, to reproduce slow backends where
// React streams Suspense boundaries after the first flush. Default: no delay.
const DELAY_MS = Number(process.env.MOCK_WP_DELAY_MS || 0);

const server = http.createServer(async (req, res) => {
	if (DELAY_MS && req.url.includes('/wp/v2/posts?')) {
		await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
	}
	const url = new URL(req.url, ORIGIN);
	// Support both pretty permalinks (/wp-json/...) and ?rest_route=...
	const route = url.pathname.startsWith('/wp-json')
		? url.pathname.slice('/wp-json'.length)
		: url.searchParams.get('rest_route') || url.pathname;
	const q = url.searchParams;
	const r = route.replace(/\/+$/, '');
	let m;

	if (
		req.method === 'HEAD' ||
		(req.method === 'GET' && !url.pathname.startsWith('/wp-json') && !q.get('rest_route'))
	) {
		// Front-end URLs on the "WordPress" domain: used by redirect checks.
		res.writeHead(200, { 'Content-Type': 'text/html' });
		return res.end(req.method === 'HEAD' ? undefined : '<html></html>');
	}

	if (r === '' || r === '/')
		return send(res, 200, {
			name: appData.settings.site_name,
			url: ORIGIN,
			namespaces: ['wp/v2', 'headless-wp/v1', 'yoast/v1'],
		});
	if (r === '/headless-wp/v1/app') return send(res, 200, appData);
	if (r === '/yoast/v1/get_head') return yoastHead(res, q);
	if (r === '/wp/v2/posts') return collection(res, posts, q, { postLike: true });
	if (r === '/wp/v2/pages') return collection(res, pages, q, { postLike: true });
	if (r === '/wp/v2/categories') return collection(res, categories, q);
	if (r === '/wp/v2/tags') return collection(res, tags, q);
	if (r === '/wp/v2/users') return collection(res, users, q);
	if (r === '/wp/v2/search') return searchEndpoint(res, q);
	if ((m = r.match(/^\/wp\/v2\/posts\/(\d+)$/))) return single(res, posts, m[1], q);
	if ((m = r.match(/^\/wp\/v2\/pages\/(\d+)$/))) return single(res, pages, m[1], q);

	console.log(`[mock-wp] 404 ${req.method} ${req.url}`);
	return send(res, 404, {
		code: 'rest_no_route',
		message: 'No route was found matching the URL and request method.',
		data: { status: 404 },
	});
});

server.listen(PORT, '127.0.0.1', () => console.log(`[mock-wp] listening on ${ORIGIN}`));
