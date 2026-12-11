# HeadstartWP upgrade harness

Checks that a release candidate is a safe upgrade for existing projects, before it goes to `latest`.

It takes the official starter projects as they shipped with the current stable release, installs them,
then upgrades only the HeadstartWP packages and compares the two runs:

| Starter         | Router       | Covers                                                                                          |
| --------------- | ------------ | ----------------------------------------------------------------------------------------------- |
| `wp-nextjs`     | Pages Router | `getStaticProps` / `getServerSideProps`, Linaria, middleware, preview and revalidate API routes |
| `wp-nextjs-app` | App Router   | Server Components, `queryPost`/`queryPosts`, streaming, `generateMetadata`, JSON-LD             |

HeadstartWP 2.x supports the App Router only, so on `develop` and `trunk` the harness compares `wp-nextjs-app`
(see `projects.txt`). The copy on `release/1.x` still compares both starters.

For each starter and each version, it runs:

1. `npm install`. The candidate reuses the baseline lockfile, so only the HeadstartWP packages change.
2. `tsc --noEmit`, to catch type changes that would break a user's build.
3. `next build`, against a mock WordPress backend.
4. A `require()` check of `@10up/next-redis-cache-provider`.
5. `next start`, then a capture of every path in `lib/urls.txt`: the status, redirect, title, meta description,
   canonical, H1, link and image counts, and a hash of the visible text.

`lib/compare.mjs` then writes `results/report.md`. It flags failed steps, new TypeScript errors, any route whose
First Load JS grows by more than 10%, and any page field that changed.

## Run it

```bash
bash tools/upgrade-harness/run.sh                  # baseline "latest", candidate "next"
bash tools/upgrade-harness/run.sh 1.6.1 1.7.0      # any two versions or dist-tags
bash tools/upgrade-harness/run.sh latest ./packed   # a folder of `npm pack` tarballs
```

A folder argument tests packages before they are published. Fill it with `npm pack --pack-destination`
for `@headstartwp/core`, `@headstartwp/next` and `@10up/next-redis-cache-provider`.

Requirements: Node 20 or later, npm, git and curl. The run takes about 5 minutes. It exits with code 1 when
something needs review, so it can also run in CI.

## In CI

`.github/workflows/upgrade-harness.yml` runs the harness:

- on every pull request into `trunk`. The `develop` → `trunk` PR is the stable release, so it compares
  current stable (`latest`) with the prerelease (`next`) that PR is about to promote;
- by hand from the Actions tab ("Upgrade harness" → "Run workflow"), with any two versions or dist-tags.

The report appears in the run's job summary. The full results, including the HTML of every captured page,
are kept for 30 days as the `upgrade-harness-results` artifact.

The PR check compares the published `next` tag. Merge the latest "Release (next)" PR first, so `next` contains
everything on `develop`.

## The mock WordPress backend

`mock-wp/server.mjs` serves the fixtures that `packages/core` uses in its tests, which were captured from
`js1.10up.com`: 10 posts, pages, categories and tags with Yoast data. It also:

- rewrites every `js1.10up.com` URL to the mock's own address,
- adds a `sample-page` page, 20 cloned posts so there are 3 pages of posts, and a `headless` tag on 3 posts,
- serves `headless-wp/v1/app` with a primary menu and a static front page (`front-page`),
- logs any request it can't answer to `results/mock-wp.log`, so new endpoints show up there.

You can point the starters at a real WordPress site instead. Change `MOCK` in `run.sh`, or edit the
`.env.local` the script writes.

## Notes

- Where Google Fonts is unreachable, set `MOCK_GOOGLE_FONTS=1`. `lib/google-fonts-mock.js` then answers
  `next/font/google` through Next's `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`. This works for webpack builds
  (Next.js 15) only, because Turbopack still downloads the font file. CI leaves it off.
- Next.js 16 no longer prints First Load JS sizes in `next build`, so the bundle size check only works when
  both builds use Next.js 15. The report says when a build printed no sizes.
- Each page is requested once to warm it up, and the second response is recorded.
- How much of a page React streams after the first flush depends on server speed. On a slow server,
  a `Suspense` boundary arrives as a placeholder plus hidden content that a script swaps in. The capture
  does that swap itself, so a streamed page and the same page rendered in one pass compare equal.
  Links and images are counted outside `<script>` blocks.
- `MOCK_WP_DELAY_MS=1500` delays the mock's post list responses, to reproduce slow backends and streaming
  locally.
- The starters come from commit `3865317`, the last 2.0 branch commit that had them, upgraded for Next.js 16.
  Set `STARTER_REF` to a full commit SHA to use another version. The 1.x starters are at `f67617f`.

## Major releases

A major release can need changes in the project itself, such as Next.js 16's `middleware.ts` to
`proxy.ts` rename. Installing the new packages into the old starters would then fail for reasons the
upgrade guide already covers.

For these releases, `candidate-starters.ref` names a commit whose starters were upgraded to follow the
upgrade guide. The candidate run then installs those starters fresh with the candidate packages, and
compares their pages with the baseline. You can also set `CANDIDATE_STARTER_REF` for one run.

`projects.txt` lists the starters to compare. HeadstartWP 2.0 removes the Pages Router, so it lists the
App Router starter (`wp-nextjs-app`) only. Set `PROJECTS` to override it for one run.

HeadstartWP 2.0 used this, with the Next.js 16 starters from commit `3865317`. Since 2.0 shipped, those
starters are the baseline (`STARTER_REF` in `run.sh`), and there is no `candidate-starters.ref`. Add one
only if a future release needs changes in the project itself.
