import { getDirectivePrologueEnd } from '../injectHeadstartWPConfigLoader';

describe('getDirectivePrologueEnd', () => {
	it('returns 0 when the module has no directive', () => {
		expect(getDirectivePrologueEnd('')).toBe(0);
		expect(getDirectivePrologueEnd("import x from 'y';")).toBe(0);
	});

	it('ends after a directive and its semicolon', () => {
		const source = "'use client';\nimport x from 'y';";
		expect(source.slice(getDirectivePrologueEnd(source))).toBe("\nimport x from 'y';");
	});

	it('skips comments and whitespace before directives', () => {
		const source = "// header\n/* license */\n  \"use client\"\nexport default 1;";
		expect(source.slice(getDirectivePrologueEnd(source))).toBe('export default 1;');
	});

	it('takes every directive in the prologue', () => {
		const source = "'use strict';\n'use client';\nconst a = 1;";
		expect(source.slice(getDirectivePrologueEnd(source))).toBe('\nconst a = 1;');
	});

	it('does not treat code between two comments as part of a comment', () => {
		// The directive here comes after an import, so it is not a directive.
		expect(getDirectivePrologueEnd("/* a */import x from 'y';/* b */'use client'")).toBe(0);
		expect(getDirectivePrologueEnd("/* a */*/'use client';")).toBe(0);
	});

	it('ignores a directive inside an unterminated comment', () => {
		expect(getDirectivePrologueEnd("/* 'use client'")).toBe(0);
	});

	it('scans long runs of comment markers in linear time', () => {
		const source = `/**/${' '.repeat(200_000)}${'//'.repeat(100_000)}`;
		const start = Date.now();
		expect(getDirectivePrologueEnd(source)).toBe(0);
		expect(Date.now() - start).toBeLessThan(1000);
	});
});
