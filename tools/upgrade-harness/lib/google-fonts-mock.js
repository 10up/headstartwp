// Stand-in for fonts.googleapis.com, loaded by next/font/google through
// NEXT_FONT_GOOGLE_MOCKED_RESPONSES. Answers every CSS URL with one @font-face
// rule for the requested family. The font "file" is a placeholder: it keeps
// builds working where Google is unreachable, and is identical for both runs.
module.exports = new Proxy(
	{},
	{
		get(_target, url) {
			if (typeof url !== 'string') return undefined;
			const family = (new URL(url).searchParams.get('family') || 'Mock')
				.split(':')[0]
				.replace(/\+/g, ' ');
			return `/* latin */
@font-face {
  font-family: '${family}';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/mock/v1/mock-latin.woff2) format('woff2');
  unicode-range: U+0000-00FF;
}
`;
		},
	},
);
