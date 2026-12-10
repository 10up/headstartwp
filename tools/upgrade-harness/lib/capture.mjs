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

// Decode each entity once, in a single pass, so "&amp;lt;" becomes "&lt;" and not "<".
const ENTITIES = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	'#39': "'",
	'#039': "'",
	'#x27': "'",
	nbsp: ' ',
};
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#0?39|#x27|nbsp);/g, (_, e) => ENTITIES[e]);

// Strip non-visible blocks and tags. Repeat until nothing changes, so nested or broken
// markup cannot leave a tag behind. The result is only compared, never rendered.
function stripTags(html) {
	let previous;
	let text = html;
	do {
		previous = text;
		text = text
			.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, ' ')
			.replace(/<\/?[a-z!][^>]*>/gi, ' ');
	} while (text !== previous);
	return text.replace(/[<>]/g, ' ');
}

// React streams a Suspense boundary that is not ready at the first flush as a placeholder
// (<!--$?--><template id="B:n"></template>…<!--/$-->), then sends the content later in
// <div hidden id="S:n">…</div> and a script that swaps it in. How much streams depends on
// server timing, not on the code. Do the swap here, so a streamed page and the same page
// rendered in one pass capture the same.
function resolveStreamedBoundaries(html) {
	const segments = new Map();
	const opener = /<div hidden id="S:([^"]+)">/g;
	let result = html;
	let match;
	while ((match = opener.exec(result))) {
		// Find the matching </div>, counting nested divs.
		const tags = /<div\b[^>]*>|<\/div\s*>/gi;
		tags.lastIndex = match.index + match[0].length;
		let depth = 1;
		let tag;
		while (depth > 0 && (tag = tags.exec(result))) depth += tag[0][1] === '/' ? -1 : 1;
		if (depth !== 0) break;
		segments.set(match[1], result.slice(match.index + match[0].length, tag.index));
		result = result.slice(0, match.index) + result.slice(tags.lastIndex);
		opener.lastIndex = match.index;
	}
	return result.replace(
		/<!--\$\?--><template id="B:([^"]+)"><\/template>[\s\S]*?<!--\/\$-->/g,
		(pending, id) => (segments.has(id) ? `<!--$-->${segments.get(id)}<!--/$-->` : pending),
	);
}

// Remove build-specific noise so two builds of the same content compare equal.
// Apply a replacement until nothing changes, so removed markup cannot re-form.
function replaceUntilStable(text, pattern, replacement) {
	let previous;
	let result = text;
	do {
		previous = result;
		result = result.replace(pattern, replacement);
	} while (result !== previous);
	return result;
}

function normalize(html) {
	// Page data and RSC payloads differ on every build. Replace them with markers.
	let result = replaceUntilStable(
		html,
		/<script id="__NEXT_DATA__"[^>]*>[\s\S]*?<\/script\s*>/gi,
		'<!-- next-data -->',
	);
	result = replaceUntilStable(
		result,
		/<script\b[^>]*>self\.__next_f\.push[\s\S]*?<\/script\s*>/gi,
		'<!-- rsc-payload -->',
	);
	return result
		.replace(/\/_next\/static\/[^"' )]+/g, '/_next/static/…')
		.replace(/"buildId":"[^"]+"/g, '"buildId":"…"')
		.replace(/\b(nonce|data-precedence|data-href)="[^"]*"/g, '$1="…"')
		.replace(/localhost:\d+/g, 'localhost:PORT')
		.replace(/<!-- -->/g, '')
		.replace(/>\s+</g, '><');
}

function visibleText(html) {
	return decode(stripTags(html)).replace(/\s+/g, ' ').trim();
}

const first = (re, html) => {
	const m = html.match(re);
	return m ? decode(stripTags(m[1])).replace(/\s+/g, ' ').trim() : null;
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
		html = resolveStreamedBoundaries(await res.text());
	} catch (e) {
		html = String(e);
		failures++;
	}
	const ms = Date.now() - started;
	const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
	const text = visibleText(body);
	// Count elements outside scripts: inline scripts can contain "<a" in code (for example "b<a.length").
	const markup = replaceUntilStable(body, /<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ');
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
		links: (markup.match(/<a\b/gi) || []).length,
		images: (markup.match(/<img\b/gi) || []).length,
		textLength: text.length,
		textHash: createHash('sha1').update(text).digest('hex').slice(0, 12),
		text: text.slice(0, 4000),
		ms,
	};
	console.log(`${String(status).padEnd(4)} ${String(ms).padStart(5)}ms  ${p}`);
}
writeFileSync(`${out}/pages.json`, JSON.stringify(summary, null, 2));
process.exit(failures ? 1 : 0);
