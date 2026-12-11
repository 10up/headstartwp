// Compares baseline and candidate results for each starter and prints a Markdown report.
// Exit code 1 when the candidate is worse in a way that needs a human to look.
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const results = process.argv[2];
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const json = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});
const steps = (dir) =>
	Object.fromEntries(
		read(`${dir}/steps.txt`)
			.trim()
			.split('\n')
			.filter(Boolean)
			.map((l) => l.split('=')),
	);

// "First Load JS" per route from `next build` output (sizes in kB).
function routeSizes(buildLog) {
	const sizes = {};
	for (const line of buildLog.split('\n')) {
		const m = line.match(/^[│├└┌ ]+[○●ƒλ◐]?\s*(\/\S*)\s+([\d.]+\s*k?B)\s+([\d.]+\s*k?B)/);
		if (m) sizes[m[1]] = toKb(m[3]);
	}
	const shared = buildLog.match(/First Load JS shared by all\s+([\d.]+\s*k?B)/);
	if (shared) sizes['(shared by all)'] = toKb(shared[1]);
	return sizes;
}
const toKb = (s) => (s.trim().endsWith('kB') ? parseFloat(s) : parseFloat(s) / 1000);

const tscErrors = (log) =>
	log
		.split('\n')
		.filter((l) => /error TS\d+/.test(l))
		.map((l) => l.trim());
const serverErrors = (log) =>
	log
		.split('\n')
		.filter((l) => /\b(error|unhandled|TypeError|ReferenceError)\b/i.test(l) && !/^\s*$/.test(l))
		.length;

function firstDifference(a = '', b = '') {
	const wa = a.split(' ');
	const wb = b.split(' ');
	let i = 0;
	while (i < wa.length && i < wb.length && wa[i] === wb[i]) i++;
	return { baseline: wa.slice(i, i + 15).join(' '), candidate: wb.slice(i, i + 15).join(' ') };
}

let problems = 0;
const out = [];
out.push('# HeadstartWP upgrade harness report', '', read(`${results}/meta.txt`).trim(), '');

for (const project of readdirSync(results).filter((d) => existsSync(`${results}/${d}/baseline`))) {
	const b = `${results}/${project}/baseline`;
	const c = `${results}/${project}/candidate`;
	out.push(`## ${project}`, '');

	out.push('### Installed versions', '', '| baseline | candidate |', '|---|---|');
	const vb = read(`${b}/versions.txt`)
		.split('\n')
		.filter((l) => l.includes('@'))
		.map((l) => l.replace(/^[^a-z@]+/i, ''));
	const vc = read(`${c}/versions.txt`)
		.split('\n')
		.filter((l) => l.includes('@'))
		.map((l) => l.replace(/^[^a-z@]+/i, ''));
	for (let i = 0; i < Math.max(vb.length, vc.length); i++)
		out.push(`| ${vb[i] ?? ''} | ${vc[i] ?? ''} |`);
	out.push('');

	const sb = steps(b);
	const sc = steps(c);
	out.push('### Steps (0 = passed)', '', '| step | baseline | candidate |', '|---|---|---|');
	for (const k of ['install', 'tsc', 'build', 'redis_require', 'capture']) {
		const flag = sb[k] === '0' && sc[k] !== '0' ? ' ⚠️' : '';
		if (flag) problems++;
		out.push(`| ${k} | ${sb[k] ?? '–'} | ${sc[k] ?? '–'}${flag} |`);
	}
	out.push('');

	const eb = new Set(tscErrors(read(`${b}/tsc.log`)));
	const newErrors = tscErrors(read(`${c}/tsc.log`)).filter((e) => !eb.has(e));
	if (newErrors.length) {
		problems++;
		out.push(
			'### New TypeScript errors in candidate',
			'',
			'```',
			...newErrors.slice(0, 30),
			'```',
			'',
		);
	}

	const rb = routeSizes(read(`${b}/build.log`));
	const rc = routeSizes(read(`${c}/build.log`));
	const routes = [...new Set([...Object.keys(rb), ...Object.keys(rc)])];
	if (routes.length) {
		out.push(
			'### First Load JS (kB)',
			'',
			'| route | baseline | candidate | change |',
			'|---|---|---|---|',
		);
		for (const r of routes) {
			const d = rb[r] != null && rc[r] != null ? rc[r] - rb[r] : null;
			const pct = d != null && rb[r] ? (100 * d) / rb[r] : 0;
			const flag = pct > 10 ? ' ⚠️' : '';
			if (flag) problems++;
			out.push(
				`| ${r} | ${rb[r] ?? '–'} | ${rc[r] ?? '–'} | ${d == null ? '–' : `${d >= 0 ? '+' : ''}${d.toFixed(1)} (${pct.toFixed(1)}%)`}${flag} |`,
			);
		}
		out.push('');
		const missing = (sizes) => Object.keys(sizes).length === 0;
		if (missing(rb) !== missing(rc)) {
			out.push(
				`The ${missing(rc) ? 'candidate' : 'baseline'} build printed no route sizes. Next.js 16 no longer prints them, so this check cannot compare bundle sizes for that build. Use \`next experimental-analyze\` to inspect them.`,
				'',
			);
		}
	}

	const pb = json(`${b}/pages.json`);
	const pc = json(`${c}/pages.json`);
	const fields = [
		'status',
		'redirect',
		'location',
		'title',
		'description',
		'canonical',
		'h1',
		'links',
		'images',
		'textHash',
	];
	out.push('### Pages', '', '| path | status | result | ms (b → c) |', '|---|---|---|---|');
	const details = [];
	for (const p of Object.keys({ ...pb, ...pc })) {
		const x = pb[p] ?? {};
		const y = pc[p] ?? {};
		const changed = fields.filter((f) => JSON.stringify(x[f]) !== JSON.stringify(y[f]));
		const statusFlag = x.status !== y.status ? ' ⚠️' : '';
		if (changed.length) problems++;
		out.push(
			`| \`${p}\` | ${x.status} → ${y.status}${statusFlag} | ${changed.length ? `changed: ${changed.join(', ')}` : 'identical'} | ${x.ms} → ${y.ms} |`,
		);
		if (changed.length) {
			details.push(`#### \`${p}\``, '');
			for (const f of changed.filter((f) => f !== 'textHash'))
				details.push(`- **${f}:** \`${JSON.stringify(x[f])}\` → \`${JSON.stringify(y[f])}\``);
			if (changed.includes('textHash')) {
				const d = firstDifference(x.text, y.text);
				details.push(
					`- **text** (${x.textLength} → ${y.textLength} chars), first difference:`,
					`  - baseline: "…${d.baseline}…"`,
					`  - candidate: "…${d.candidate}…"`,
				);
			}
			details.push('');
		}
	}
	out.push('');
	if (details.length) out.push('### Page differences', '', ...details);

	// New build warnings (for example deprecation notices) are listed for information.
	const warnings = (log) =>
		new Set(
			log
				.split('\n')
				.filter((l) => /\b(warn(ing)?|deprecat\w*)\b/i.test(l))
				.map((l) => l.trim()),
		);
	const wb = warnings(read(`${b}/build.log`));
	const newWarnings = [...warnings(read(`${c}/build.log`))].filter((l) => !wb.has(l));
	if (newWarnings.length) {
		out.push(
			'### New build warnings in candidate (information only)',
			'',
			'```',
			...newWarnings.slice(0, 20),
			'```',
			'',
		);
	}

	const se = [serverErrors(read(`${b}/server.log`)), serverErrors(read(`${c}/server.log`))];
	out.push(
		`Server log error lines: baseline ${se[0]}, candidate ${se[1]}${se[1] > se[0] ? ' ⚠️' : ''}`,
		'',
	);
	if (se[1] > se[0]) problems++;
}

const mock404 = read(`${results}/mock-wp.log`)
	.split('\n')
	.filter((l) => l.includes('404'));
if (mock404.length)
	out.push(
		'## Mock WordPress: unhandled requests',
		'',
		'```',
		...[...new Set(mock404)].slice(0, 40),
		'```',
		'',
	);

out.push(
	problems
		? `**${problems} item(s) need review (marked ⚠️ or changed).**`
		: '**No differences found.**',
);
console.log(out.join('\n'));
process.exit(problems ? 1 : 0);
