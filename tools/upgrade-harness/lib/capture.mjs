// Fetches each path, saves the normalized HTML and a JSON summary per page.
// Usage: node capture.mjs <base-url> <out-dir> <urls-file>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const [base, out, urlsFile] = process.argv.slice(2);
const paths = readFileSync(urlsFile, 'utf8')
	.split('\n')
	.map((l) => l.trim())
	.filter((l) => l && !l.startsWith('#'));
mkdirSync(`${out}/html`, { recursive: true });

const decode = (s) =>
	s
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;|&#x27;/g, "'")
		.replace(/&nbsp;/g, ' ');

// Remove build-specific noise so two builds of the same content compare equal.
function normalize(html) {
	return html
		.replace(
			/<script id="__NEXT_DATA__"[^>]*>[\s\S]*?<\/script>/g,
			'<script id="__NEXT_DATA__">…</script>',
		)
		.replace(/<script\b[^>]*>self\.__next_f\.push[\s\S]*?<\/script>/g, '')
		.replace(/\/_next\/static\/[^"' )]+/g, '/_next/static/…')
		.replace(/"buildId":"[^"]+"/g, '"buildId":"…"')
		.replace(/\b(nonce|data-precedence|data-href)="[^"]*"/g, '$1="…"')
		.replace(/localhost:\d+/g, 'localhost:PORT')
		.replace(/<!-- -->/g, '')
		.replace(/>\s+</g, '><');
}

function visibleText(html) {
	return decode(
		html
			.replace(/<script[\s\S]*?<\/script>/gi, ' ')
			.replace(/<style[\s\S]*?<\/style>/gi, ' ')
			.replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
			.replace(/<[^>]+>/g, ' '),
	)
		.replace(/\s+/g, ' ')
		.trim();
}

const first = (re, html) => {
	const m = html.match(re);
	return m ? decode(m[1].replace(/<[^>]+>/g, '').trim()) : null;
};

const summary = {};
let failures = 0;
for (const p of paths) {
	const started = Date.now();
	let status = 0;
	let html = '';
	let location = null;
	let redirect = null;
	try {
		// Record the first hop (for example a trailing-slash 308), then follow redirects.
		const first = await fetch(base + p, { redirect: 'manual' });
		if (first.status >= 300 && first.status < 400) {
			redirect = first.status;
			location = first.headers.get('location');
		}
		// Warm-up request first: the first render can include streaming placeholders
		// (Suspense fallbacks) depending on timing. Record the second response.
		await fetch(base + p, { redirect: 'follow' })
			.then((r) => r.text())
			.catch(() => {});
		const res = await fetch(base + p, { redirect: 'follow' });
		status = res.status;
		html = await res.text();
	} catch (e) {
		html = String(e);
		failures++;
	}
	const ms = Date.now() - started;
	const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
	const text = visibleText(body);
	const file = p === '/' ? 'index' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__');
	writeFileSync(`${out}/html/${file}.html`, normalize(html));
	summary[p] = {
		status,
		redirect,
		location: location?.replace(/localhost:\d+/, 'localhost:PORT') ?? null,
		title: first(/<title[^>]*>([\s\S]*?)<\/title>/i, html),
		description: first(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i, html),
		canonical:
			first(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i, html)?.replace(
				/localhost:\d+/,
				'localhost:PORT',
			) ?? null,
		h1: first(/<h1[^>]*>([\s\S]*?)<\/h1>/i, body),
		links: (body.match(/<a\b/gi) || []).length,
		images: (body.match(/<img\b/gi) || []).length,
		textLength: text.length,
		textHash: createHash('sha1').update(text).digest('hex').slice(0, 12),
		text: text.slice(0, 4000),
		ms,
	};
	console.log(`${String(status).padEnd(4)} ${String(ms).padStart(5)}ms  ${p}`);
}
writeFileSync(`${out}/pages.json`, JSON.stringify(summary, null, 2));
process.exit(failures ? 1 : 0);
