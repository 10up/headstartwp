# @headstartwp/next

## 2.0.1

### Patch Changes

- 5569ec1: Update the package README for 2.x. It now lists the `@headstartwp/next/app` export, removes the mention of a default export, and links the guide for migrating from the Pages Router.

## 2.0.0

### Major Changes

- 033ea24: Upgrade to Next.js 16, drop webpack in favour of Turbopack, and remove Pages Router support.

  `@headstartwp/next` now requires Next.js >= 16 and React >= 18.2 (Next.js 16's own floor), and
  `@headstartwp/block-primitives` requires React >= 18.2. HeadstartWP 2.x supports the App Router
  only.

  The 1.x line stays available for projects that can't move yet, including Pages Router projects:
  `@headstartwp/next@1.x` supports Next.js 15 and both routers, and receives bug and security fixes,
  published under the `v1` npm dist-tag.

  **Breaking changes**

  - The webpack `ModifySourcePlugin` has been removed. The headstartwp config is now injected
    through a Turbopack loader rule (`turbopack.rules`) emitted by `withHeadstartWPConfig`,
    because Next.js 16 builds with Turbopack by default and fails when a webpack config is
    present. Building with `--webpack` is no longer supported.
  - The built-in linaria / wyw-in-js integration has been removed along with the webpack config.
  - `withHeadstartWPConfig` always emits `images.remotePatterns`; the Next.js < 14
    `images.domains` fallback is gone.
  - The `middleware` convention is deprecated in Next.js 16 — rename `middleware.ts` to
    `proxy.ts` and rename the exported `middleware` function to `proxy`. Note that `proxy` always
    runs on the Node.js runtime.
  - The `eslint` option was removed from the Next.js config; `next build` no longer lints.
  - The Pages Router API has been removed. `@headstartwp/next` no longer has a root export, so
    `import … from '@headstartwp/next'` fails; import from `@headstartwp/next/app` instead. Removed:
    the data hooks (`usePost`, `usePosts`, `useAppSettings`, `useMenu`, `useSearch`, `useSeo`,
    `useTerms`, …), `fetchHookData`, `addHookData`, `handleError` and the other
    `getStaticProps`/`getServerSideProps` helpers, the `previewHandler` and `revalidateHandler` API
    route handlers, and the `HeadlessApp`, `Yoast` and Pages Router `LinkBlock` components.
  - `withHeadstartWPConfig` throws when the project has a `pages` directory and no `app` directory.
    It no longer injects the config into `_app` or `pages/api` files, no longer adds `/_sites/:site`
    multisite rewrites, and no longer adds per-locale rewrites from the Next.js `i18n` config.
  - `AppMiddleware` always uses the App Router behavior. The `appRouter` option is deprecated and
    has no effect; passing `appRouter: false` logs a warning.

  **Fixes**

  - The injected config bootstrap is now inserted after the directive prologue, so a
    `'use client'` / `'use server'` directive at the top of a layout or route is preserved.

### Patch Changes

- Updated dependencies [4d9c135]
  - @headstartwp/core@1.7.1

## 2.0.0-next.0

### Major Changes

- 033ea24: Upgrade to Next.js 16, drop webpack in favour of Turbopack, and remove Pages Router support.

  `@headstartwp/next` now requires Next.js >= 16 and React >= 18.2 (Next.js 16's own floor), and
  `@headstartwp/block-primitives` requires React >= 18.2. HeadstartWP 2.x supports the App Router
  only.

  The 1.x line stays available for projects that can't move yet, including Pages Router projects:
  `@headstartwp/next@1.x` supports Next.js 15 and both routers, and receives bug and security fixes,
  published under the `v1` npm dist-tag.

  **Breaking changes**

  - The webpack `ModifySourcePlugin` has been removed. The headstartwp config is now injected
    through a Turbopack loader rule (`turbopack.rules`) emitted by `withHeadstartWPConfig`,
    because Next.js 16 builds with Turbopack by default and fails when a webpack config is
    present. Building with `--webpack` is no longer supported.
  - The built-in linaria / wyw-in-js integration has been removed along with the webpack config.
  - `withHeadstartWPConfig` always emits `images.remotePatterns`; the Next.js < 14
    `images.domains` fallback is gone.
  - The `middleware` convention is deprecated in Next.js 16 — rename `middleware.ts` to
    `proxy.ts` and rename the exported `middleware` function to `proxy`. Note that `proxy` always
    runs on the Node.js runtime.
  - The `eslint` option was removed from the Next.js config; `next build` no longer lints.
  - The Pages Router API has been removed. `@headstartwp/next` no longer has a root export, so
    `import … from '@headstartwp/next'` fails; import from `@headstartwp/next/app` instead. Removed:
    the data hooks (`usePost`, `usePosts`, `useAppSettings`, `useMenu`, `useSearch`, `useSeo`,
    `useTerms`, …), `fetchHookData`, `addHookData`, `handleError` and the other
    `getStaticProps`/`getServerSideProps` helpers, the `previewHandler` and `revalidateHandler` API
    route handlers, and the `HeadlessApp`, `Yoast` and Pages Router `LinkBlock` components.
  - `withHeadstartWPConfig` throws when the project has a `pages` directory and no `app` directory.
    It no longer injects the config into `_app` or `pages/api` files, no longer adds `/_sites/:site`
    multisite rewrites, and no longer adds per-locale rewrites from the Next.js `i18n` config.
  - `AppMiddleware` always uses the App Router behavior. The `appRouter` option is deprecated and
    has no effect; passing `appRouter: false` logs a warning.

  **Fixes**

  - The injected config bootstrap is now inserted after the directive prologue, so a
    `'use client'` / `'use server'` directive at the top of a layout or route is preserved.

### Patch Changes

- Updated dependencies [4d9c135]
  - @headstartwp/core@1.7.1-next.0

## 1.6.0

### Minor Changes

- b0e188f: Deprecate the built-in linaria/wyw-in-js webpack integration in `withHeadstartWPConfig`.

  The loader still runs when `@linaria/webpack-loader` or `@wyw-in-js/webpack-loader` is installed, but it now logs a deprecation warning and will be removed in the next major version. HeadstartWP no longer prescribes a styling solution — the example projects use plain CSS, and any styling approach (CSS Modules, Tailwind, CSS-in-JS) works. If you want to keep using linaria, configure the loader yourself via `nextConfig.webpack`.

- 2ed27d8: Replace the example and starter projects with LLM-ready PRDs.

  The `projects/` and `test-projects/` workspaces have been removed from the repository. Each one is now
  documented as a product requirements document in [`prds/`](https://github.com/10up/headstartwp/tree/develop/prds),
  written so an LLM coding agent can stand up an equivalent project against the package versions you are
  installing. Start with `prds/00-foundation.md` plus the PRD that matches your use case (most new projects
  want `prds/app-router-starter.md`).

  **Heads up:** `npx create-next-app -e https://github.com/10up/headstartwp/tree/trunk/projects/wp-nextjs-app`
  no longer works once this ships to `trunk`. The Quick Setup docs now describe the PRD workflow instead. The
  last commit containing the legacy projects is `1c5d2be` if you need to reference their code.

  No package APIs changed in this release.

### Patch Changes

- 34f10b1: Publish from the new automated Release workflow with npm provenance.

  Packages are now published by a single GitHub Actions workflow (`.github/workflows/release.yml`) using npm
  trusted publishing, so every release carries a signed provenance attestation linking it to the commit and
  workflow run that built it. `package.json` now declares `repository` (required for provenance). No runtime
  changes.

- 37647d0: Fix locale rewrites on the Pages Router (#938).
- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

- Updated dependencies [34f10b1]
- Updated dependencies [be0d3ef]
- Updated dependencies [ad80e35]
- Updated dependencies [2ed27d8]
  - @headstartwp/core@1.7.0

## 1.6.0-next.3

### Patch Changes

- 37647d0: Fix locale rewrites on the Pages Router (#938).
- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

- Updated dependencies [ad80e35]
  - @headstartwp/core@1.7.0-next.3

## 1.6.0-next.2

### Minor Changes

- 2ed27d8: Replace the example and starter projects with LLM-ready PRDs.

  The `projects/` and `test-projects/` workspaces have been removed from the repository. Each one is now
  documented as a product requirements document in [`prds/`](https://github.com/10up/headstartwp/tree/develop/prds),
  written so an LLM coding agent can stand up an equivalent project against the package versions you are
  installing. Start with `prds/00-foundation.md` plus the PRD that matches your use case (most new projects
  want `prds/app-router-starter.md`).

  **Heads up:** `npx create-next-app -e https://github.com/10up/headstartwp/tree/trunk/projects/wp-nextjs-app`
  no longer works once this ships to `trunk`. The Quick Setup docs now describe the PRD workflow instead. The
  last commit containing the legacy projects is `1c5d2be` if you need to reference their code.

  No package APIs changed in this release.

### Patch Changes

- Updated dependencies [2ed27d8]
  - @headstartwp/core@1.7.0-next.2

## 1.6.0-next.1

### Minor Changes

- b0e188f: Deprecate the built-in linaria/wyw-in-js webpack integration in `withHeadstartWPConfig`.

  The loader still runs when `@linaria/webpack-loader` or `@wyw-in-js/webpack-loader` is installed, but it now logs a deprecation warning and will be removed in the next major version. HeadstartWP no longer prescribes a styling solution — the example projects use plain CSS, and any styling approach (CSS Modules, Tailwind, CSS-in-JS) works. If you want to keep using linaria, configure the loader yourself via `nextConfig.webpack`.

### Patch Changes

- Updated dependencies [be0d3ef]
  - @headstartwp/core@1.7.0-next.1

## 1.5.3-next.0

### Patch Changes

- 34f10b1: Publish from the new automated Release workflow with npm provenance.

  Packages are now published by a single GitHub Actions workflow (`.github/workflows/release.yml`) using npm
  trusted publishing, so every release carries a signed provenance attestation linking it to the commit and
  workflow run that built it. `package.json` now declares `repository` (required for provenance). No runtime
  changes.

- Updated dependencies [34f10b1]
  - @headstartwp/core@1.6.2-next.0

## 1.5.2

### Patch Changes

- 31c9e69: Fix bug with preview mode not being handled properly. Fixes #932

## 1.5.1

### Patch Changes

- b8fc887: Fix issue with rewrites in multisite setups

## 1.5.0

### Minor Changes

- 6fa9ec2: Introducing previewRouteHandler to handle preview in Next.js App Router
- 96ea386: Initial App Router Support
- e969f38: Introducing SEO handling for App Router
- 2c51bfb: Link handling
- 79ae20e: Adding support for `i18n` routing in app router
- 1b408ed: Feature: Introducing the ability to load block library styles and dynamic inline styles generated by the block editor
- 27ff57c: Add support for Next.js 15
- 6fa9ec2: Introducing `revalidateRouteHandler` for handling revalidate requests in Route Handlers (App Router)
- 042980b: Add the ability to add aliases/slug to sites in the multisite setup
- 915c6b6: RSC compatible image block for next.js
- 4f7a665: Add `forwardBlockProps` to BlocksRenderer which automatically forwards block props to children components
- ca94535: Introduce `blockContext` prop to BlocksRenderer and `handleError` in query functions
- 24ddd61: support app router in withHeadstartWPConfig
- d696703: Multisite support in App Router

### Patch Changes

- 5900895: [Pages Router] Add support for `wyw-in-js` and latest version of linaria
- fbcad53: Fix: windows support
- 1c0bf8f: Fix fetch settings for next.js
- 392a74c: Fix: revalidate path
  Added: A new optional callback parameter was added to `revalidateRouteHandler`. This callback allows extra logic to be run after the path is revalidated. For instance, `revalidateTag` may need to be called for a specific query, or a redis tag may need to be deleted.
- d49ac5c: Allow overriding fetch strategy
- 9ea83c3: Fix: return config from queryPostOrPosts
- c1d70ec: Opt into image.remotePatters for Next.js versions that supports it
- 0c735b7: Fixed - Fixed isValidLocale function to validate against the configuration
  Added - New test condition for technically valid, but unsupported locale
- 14c398d: remove usage of defaultProps and intropduce the ability to attach a default test function directly to the component
- 9f7da69: Ensure query string is appended to URL rewrite/redirect in middleware
- c8baaa2: Fix type on prepareSeoMetadata
- 9bf2202: Fix: #861 wrapper removing custom images remotePatterns
- 4044248: Introducing `loadHeadstartWpConfig()`
- 9f05f3f: Fix fetch cache option
- feff893: Fix how enable() from draftMode is called
- c73d000: Fix: SEO with yoast disabled
- Updated dependencies [1c0bf8f]
- Updated dependencies [6fa9ec2]
- Updated dependencies [d49ac5c]
- Updated dependencies [96ea386]
- Updated dependencies [9ea83c3]
- Updated dependencies [318c9fa]
- Updated dependencies [e969f38]
- Updated dependencies [2c51bfb]
- Updated dependencies [79ae20e]
- Updated dependencies [fe250b7]
- Updated dependencies [1b408ed]
- Updated dependencies [5290658]
- Updated dependencies [27ff57c]
- Updated dependencies [14c398d]
- Updated dependencies [8ba6de7]
- Updated dependencies [6fa9ec2]
- Updated dependencies [042980b]
- Updated dependencies [d9dcec0]
- Updated dependencies [915c6b6]
- Updated dependencies [fc7e426]
- Updated dependencies [ee5be48]
- Updated dependencies [2ef9d09]
- Updated dependencies [4f7a665]
- Updated dependencies [4044248]
- Updated dependencies [9f05f3f]
- Updated dependencies [ca94535]
- Updated dependencies [d696703]
- Updated dependencies [c73d000]
  - @headstartwp/core@1.5.0

## 1.5.0-next.16

### Minor Changes

- 1b408ed: Feature: Introducing the ability to load block library styles and dynamic inline styles generated by the block editor

### Patch Changes

- Updated dependencies [1b408ed]
  - @headstartwp/core@1.5.0-next.12

## 1.5.0-next.15

### Patch Changes

- feff893: Fix how enable() from draftMode is called

## 1.5.0-next.14

### Patch Changes

- c8baaa2: Fix type on prepareSeoMetadata

## 1.5.0-next.13

### Patch Changes

- fbcad53: Fix: windows support
- Updated dependencies [318c9fa]
- Updated dependencies [ee5be48]
  - @headstartwp/core@1.5.0-next.11

## 1.5.0-next.12

### Minor Changes

- 27ff57c: Add support for Next.js 15

### Patch Changes

- Updated dependencies [27ff57c]
  - @headstartwp/core@1.5.0-next.10

## 1.5.0-next.11

### Patch Changes

- 392a74c: Fix: revalidate path
  Added: A new optional callback parameter was added to `revalidateRouteHandler`. This callback allows extra logic to be run after the path is revalidated. For instance, `revalidateTag` may need to be called for a specific query, or a redis tag may need to be deleted.

## 1.5.0-next.10

### Minor Changes

- 24ddd61: support app router in withHeadstartWPConfig

## 1.5.0-next.9

### Patch Changes

- 1c0bf8f: Fix fetch settings for next.js
- Updated dependencies [1c0bf8f]
  - @headstartwp/core@1.5.0-next.8

## 1.5.0-next.8

### Patch Changes

- 9f7da69: Ensure query string is appended to URL rewrite/redirect in middleware

## 1.5.0-next.7

### Minor Changes

- 042980b: Add the ability to add aliases/slug to sites in the multisite setup

### Patch Changes

- Updated dependencies [042980b]
  - @headstartwp/core@1.5.0-next.6

## 1.5.0-next.6

### Patch Changes

- 9bf2202: Fix: #861 wrapper removing custom images remotePatterns

## 1.5.0-next.5

### Patch Changes

- 5900895: [Pages Router] Add support for `wyw-in-js` and latest version of linaria
- Updated dependencies [8ba6de7]
- Updated dependencies [d9dcec0]
- Updated dependencies [fc7e426]
  - @headstartwp/core@1.5.0-next.5

## 1.5.0-next.4

### Patch Changes

- 9ea83c3: Fix: return config from queryPostOrPosts
- c1d70ec: Opt into image.remotePatters for Next.js versions that supports it
- Updated dependencies [9ea83c3]
  - @headstartwp/core@1.5.0-next.4

## 1.5.0-next.3

### Patch Changes

- 0c735b7: Fixed - Fixed isValidLocale function to validate against the configuration
  Added - New test condition for technically valid, but unsupported locale
- Updated dependencies [fe250b7]
  - @headstartwp/core@1.5.0-next.3

## 1.5.0-next.2

### Patch Changes

- d49ac5c: Allow overriding fetch strategy
- Updated dependencies [d49ac5c]
  - @headstartwp/core@1.5.0-next.2

## 1.5.0-next.1

### Minor Changes

- 915c6b6: RSC compatible image block for next.js

### Patch Changes

- Updated dependencies [915c6b6]
  - @headstartwp/core@1.5.0-next.1

## 1.5.0-next.0

### Minor Changes

- 6fa9ec2: Introducing previewRouteHandler to handle preview in Next.js App Router
- 96ea386: Initial App Router Support
- e969f38: Introducing SEO handling for App Router
- 2c51bfb: Link handling
- 79ae20e: Adding support for `i18n` routing in app router
- 6fa9ec2: Introducing `revalidateRouteHandler` for handling revalidate requests in Route Handlers (App Router)
- 4f7a665: Add `forwardBlockProps` to BlocksRenderer which automatically forwards block props to children components
- ca94535: Introduce `blockContext` prop to BlocksRenderer and `handleError` in query functions
- d696703: Multisite support in App Router

### Patch Changes

- 14c398d: remove usage of defaultProps and intropduce the ability to attach a default test function directly to the component
- 4044248: Introducing `loadHeadstartWpConfig()`
- 9f05f3f: Fix fetch cache option
- c73d000: Fix: SEO with yoast disabled
- Updated dependencies [6fa9ec2]
- Updated dependencies [96ea386]
- Updated dependencies [e969f38]
- Updated dependencies [2c51bfb]
- Updated dependencies [79ae20e]
- Updated dependencies [14c398d]
- Updated dependencies [6fa9ec2]
- Updated dependencies [4f7a665]
- Updated dependencies [4044248]
- Updated dependencies [9f05f3f]
- Updated dependencies [ca94535]
- Updated dependencies [d696703]
- Updated dependencies [c73d000]
  - @headstartwp/core@1.5.0-next.0

## 1.4.3

### Patch Changes

- f6e005c: Fix: Improve types for better page props type inference.

  It also updates types for data fetching hooks to better reflect the fact that `data` is treated as though it is always there and if users do not check for `loading` or `error` by themselves and there's no preloaded data, a runtime fatal error will be issued instead.

- Updated dependencies [f6e005c]
  - @headstartwp/core@1.4.4

## 1.4.2

### Patch Changes

- 0682d9c8: Fix: add .js to import statement for next.js path imports
- b3cd5fe1: Fix: more fixes for esm builds
- b4708b4a: Fix: deepmerge cjs package import
- e7c84d58: Fix builds with vite
- 399af783: Make ESM builds ESM compatible
- Updated dependencies [b3cd5fe1]
- Updated dependencies [e7c84d58]
- Updated dependencies [399af783]
  - @headstartwp/core@1.4.3

## 1.4.2-next.4

### Patch Changes

- b4708b4a: Fix: deepmerge cjs package import

## 1.4.2-next.3

### Patch Changes

- 0682d9c8: Fix: add .js to import statement for next.js path imports

## 1.4.2-next.2

### Patch Changes

- b3cd5fe1: Fix: more fixes for esm builds
- Updated dependencies [b3cd5fe1]
  - @headstartwp/core@1.4.3-next.2

## 1.4.2-next.1

### Patch Changes

- 399af783: Make ESM builds ESM compatible
- Updated dependencies [399af783]
  - @headstartwp/core@1.4.3-next.1

## 1.4.2-next.0

### Patch Changes

- e7c84d58: Fix builds with vite
- Updated dependencies [e7c84d58]
  - @headstartwp/core@1.4.3-next.0

## 1.4.1

### Patch Changes

- 38563cfd: Fix cache.beforeSet
- Updated dependencies [38563cfd]
  - @headstartwp/core@1.4.1

## 1.4.0

### Minor Changes

- cce64d2e: Introducing fetch strategy caching.

### Patch Changes

- 8d3a0f83: Normalize TTL to secs
- 669441f3: Fix: cache handler types, add isCached property
- 498fb394: caching: pass `fetchStrategyOptions` and `path` to cache functions.
- bdcc37f0: Make cache.enabled optional
- Updated dependencies [8d3a0f83]
- Updated dependencies [669441f3]
- Updated dependencies [cce64d2e]
- Updated dependencies [498fb394]
- Updated dependencies [bdcc37f0]
  - @headstartwp/core@1.4.0

## 1.4.0-next.4

### Patch Changes

- 8d3a0f83: Normalize TTL to secs
- Updated dependencies [8d3a0f83]
  - @headstartwp/core@1.4.0-next.4

## 1.4.0-next.3

### Patch Changes

- bdcc37f0: Make cache.enabled optional
- Updated dependencies [bdcc37f0]
  - @headstartwp/core@1.4.0-next.3

## 1.4.0-next.2

### Patch Changes

- 669441f3: Fix: cache handler types, add isCached property
- Updated dependencies [669441f3]
  - @headstartwp/core@1.4.0-next.2

## 1.4.0-next.1

### Patch Changes

- 498fb394: caching: pass `fetchStrategyOptions` and `path` to cache functions.
- Updated dependencies [498fb394]
  - @headstartwp/core@1.4.0-next.1

## 1.4.0-next.0

### Minor Changes

- cce64d2e: Introducing fetch strategy caching.

### Patch Changes

- Updated dependencies [cce64d2e]
  - @headstartwp/core@1.4.0-next.0

## 1.3.4

### Patch Changes

- 2c7313ac: Introducing `prepareFetchHookData` and making it public as it can be useful for projects customizing `fetchHookData` behavior.
- Updated dependencies [5d5a856a]
  - @headstartwp/core@1.3.4

## 1.3.3

### Patch Changes

- 95d6eb96: fix: make convertUrl and removeSourceUrl respect the original link's trailingslash
- 26246a01: Add the ability to leverage `post.link` for redirecting the previewed post to the appropriate route via the `preview.usePostLinkForRedirect` setting.
- Updated dependencies [95d6eb96]
- Updated dependencies [26246a01]
  - @headstartwp/core@1.3.2

## 1.3.2

### Patch Changes

- 5396b238: Hotfix preview alternative headers

## 1.3.1

### Patch Changes

- 0bd8e415: Add ability to preview using an alternative authorization header
- Updated dependencies [0bd8e415]
  - @headstartwp/core@1.3.1

## 1.3.0

### Minor Changes

- 8452279a: Implement WordPress native search endpoint

### Patch Changes

- 6a35eaa0: Fix invalid structured data ld+json
- e0e7c82f: Fix redirect status code when set to permanent'
- Updated dependencies [8452279a]
  - @headstartwp/core@1.3.0

## 1.2.0

### Minor Changes

- 6dc435f7: Add support for archive path matching `matchArchivePath`.
  Add support for passing a function to `customPostTypes` and `customTaxonomies` option in `headstartwp.config.js`.
  Rename `headless.config.js` to `headstartwp.config.js` but keep backward compatibility.
  Automatically load `headstartwp.config.js` or `headless.config.js` in `next.config.js`.

### Patch Changes

- Updated dependencies [6dc435f7]
  - @headstartwp/core@1.2.0

## 1.2.0-next.0

### Minor Changes

- 6dc435f7: Add support for archive path matching `matchArchivePath`.
  Add support for passing a function to `customPostTypes` and `customTaxonomies` option in `headstartwp.config.js`.
  Rename `headless.config.js` to `headstartwp.config.js` but keep backward compatibility.
  Automatically load `headstartwp.config.js` or `headless.config.js` in `next.config.js`.

### Patch Changes

- Updated dependencies [6dc435f7]
  - @headstartwp/core@1.2.0-next.0

## 1.1.6

### Patch Changes

- 5bf90ccd: Fix loading of the headless.config.js file to prevent injecting it twice.

## 1.1.6-next.0

### Patch Changes

- 5bf90ccd: Fix loading of the headless.config.js file to prevent injecting it twice.

## 1.1.5

### Patch Changes

- 556aba2b: Fix previews for custom post types

## 1.1.4

### Patch Changes

- Updated dependencies [15189a03]
- Updated dependencies [772c5f1c]
  - @headstartwp/core@1.1.2

## 1.1.4-next.0

### Patch Changes

- Updated dependencies [15189a03]
  - @headstartwp/core@1.1.2-next.0

## 1.1.3

### Patch Changes

- b07d4f8e: Fix previews

## 1.1.2

### Patch Changes

- 1922ffbd: Fix bug where previews were not working with locales as the redirect path for the preview cookie was incorrect.

## 1.1.1

### Patch Changes

- de501ff7: Fix an issue for images without width or height
- Updated dependencies [de501ff7]
  - @headstartwp/core@1.1.1

## 1.1.0

### Minor Changes

- 4275962b: Introducing `usePostOrPosts`.
- 569662b6: Improves the Next.js preview cookie handling and fixes a bug where the locale was not properly being passed from WP when previewing.

  First of all, it sets the preview cookie to expire within 5 minutes which aligns with the JWT token expiration.

  Secondly, it will narrow the cookie to the post path being previewed so that `context.preview` is not true for other paths and thus avoiding bypassing getStaticProps until the cookies are cleared (either expires or the browser closes).

### Patch Changes

- e6a0c231: Lower compilation target
- 232f4e68: Fix: only convertUrls if url starts with sourceUrl
- 90d5fa3c: Fix typo in files to be published to npm
- 1494a332: Further Optimize next.js props by removing yoast seo bloat.
- 866551f2: Fix an annoying bug that would require deleting the .next/cache folder after changing headless.config.js or .env files. Now you only need to restart the next.js server after changing those files.
- Updated dependencies [e6a0c231]
- Updated dependencies [24f8a99f]
- Updated dependencies [bb39a603]
- Updated dependencies [4275962b]
- Updated dependencies [569662b6]
- Updated dependencies [df3e65ce]
- Updated dependencies [e9064d69]
- Updated dependencies [56ddf9be]
- Updated dependencies [1494a332]
- Updated dependencies [d3ec9d83]
  - @headstartwp/core@1.1.0

## 1.1.0-next.3

### Minor Changes

- 4275962b: Introducing `usePostOrPosts`.

### Patch Changes

- 866551f2: Fix an annoying bug that would require deleting the .next/cache folder after changing headless.config.js or .env files. Now you only need to restart the next.js server after changing those files.
- Updated dependencies [4275962b]
  - @headstartwp/core@1.1.0-next.4

## 1.1.0-next.2

### Patch Changes

- e6a0c231: Lower compilation target
- 90d5fa3c: Fix typo in files to be published to npm
- Updated dependencies [e6a0c231]
- Updated dependencies [bb39a603]
  - @headstartwp/core@1.1.0-next.2

## 1.1.0-next.1

### Patch Changes

- 232f4e68: Fix: only convertUrls if url starts with sourceUrl
- 1494a332: Further Optimize next.js props by removing yoast seo bloat.
- Updated dependencies [1494a332]
  - @headstartwp/core@1.1.0-next.1

## 1.1.0-next.0

### Minor Changes

- 569662b6: Improves the Next.js preview cookie handling and fixes a bug where the locale was not properly being passed from WP when previewing.

  First of all, it sets the preview cookie to expire within 5 minutes which aligns with the JWT token expiration.

  Secondly, it will narrow the cookie to the post path being previewed so that `context.preview` is not true for other paths and thus avoiding bypassing getStaticProps until the cookies are cleared (either expires or the browser closes).

### Patch Changes

- Updated dependencies [24f8a99f]
- Updated dependencies [569662b6]
- Updated dependencies [df3e65ce]
- Updated dependencies [d3ec9d83]
  - @headstartwp/core@1.1.0-next.0

## 1.0.6

### Patch Changes

- 62ac6b36: Fixing typos.
- Updated dependencies [62ac6b36]
  - @headstartwp/core@1.0.5

## 1.0.5

### Patch Changes

- 5e63a790: Adding a custom vip image loader for VIP Node.js hosting
- c3de4f3d: Fix: avoid instanceof to prevent weird bugs
- Updated dependencies [c3de4f3d]
- Updated dependencies [2cbaec01]
- Updated dependencies [1beed833]
  - @headstartwp/core@1.0.4

## 1.0.5-next.0

### Patch Changes

- 5e63a790: Adding a custom vip image loader for VIP Node.js hosting
- c3de4f3d: Fix: avoid instanceof to prevent weird bugs
- Updated dependencies [c3de4f3d]
- Updated dependencies [2cbaec01]
- Updated dependencies [1beed833]
  - @headstartwp/core@1.0.4-next.0

## 1.0.4

### Patch Changes

- ba952037: Fix: fetch calls made under getStaticProps now always includes a timestamp in the query to ensure it always get latest content from the api
- Updated dependencies [ba952037]
  - @headstartwp/core@1.0.3

## 1.0.3

### Patch Changes

- 629a77c8: Fix compilation issue on latest next.js version

## 1.0.2

### Patch Changes

- e068bff: Fix config injection for api endpoints
- f00955b: Fix: Update the LinkBlock component to use raw attributes instead of block attributes
- Updated dependencies [b26210d]
  - @headstartwp/core@1.0.2

## 1.0.1

### Patch Changes

- f016b00: Re-exporting html-react-parser from core package
- Updated dependencies [f016b00]
  - @headstartwp/core@1.0.1

## 1.0.0

### Major Changes

- 1f4491f: Renaming to HeadstartWP

### Patch Changes

- af507b7: Updating swr to latest version
- 97ac0b0: Add devMode for more debugging data
- 7ec30e1: Abstract SWRConfig in core package
- 6ce773e: Reverting CJS only
- Updated dependencies [a5c5e52]
- Updated dependencies [1f4491f]
- Updated dependencies [af507b7]
- Updated dependencies [97ac0b0]
- Updated dependencies [7ec30e1]
- Updated dependencies [6ce773e]
  - @headstartwp/core@1.0.0

## 1.0.0-next.8

### Patch Changes

- 7ec30e1: Abstract SWRConfig in core package
- Updated dependencies [a5c5e52]
- Updated dependencies [7ec30e1]
  - @headstartwp/core@1.0.0-next.7

## 1.0.0-next.7

### Patch Changes

- f20d010: Re-add workaround
- Updated dependencies [f20d010]
  - @headstartwp/core@1.0.0-next.6

## 1.0.0-next.6

### Patch Changes

- 6ce773e: Reverting CJS only
- Updated dependencies [6ce773e]
  - @headstartwp/core@1.0.0-next.5

## 1.0.0-next.5

### Patch Changes

- 5bdd604: Switching to CJS only
- Updated dependencies [5bdd604]
  - @headstartwp/core@1.0.0-next.4

## 1.0.0-next.4

### Patch Changes

- 97ac0b0: Add devMode for more debugging data
- Updated dependencies [97ac0b0]
  - @headstartwp/core@1.0.0-next.3

## 1.0.0-next.3

### Patch Changes

- af507b7: Updating swr to latest version
- Updated dependencies [af507b7]
  - @headstartwp/core@1.0.0-next.2

## 1.0.0-next.2

### Major Changes

- 1f4491f: Renaming to HeadstartWP

### Patch Changes

- Updated dependencies [1f4491f]
  - @headstartwp/core@1.0.0-next.1

## 0.7.3-next.1

### Patch Changes

- 44d5607: New strategy for loading config
- Updated dependencies [44d5607]
  - @10up/headless-core@0.8.2-next.0

## 0.7.3-next.0

### Patch Changes

- 199baaa: Fix: removing old workaround for config loading

## 0.7.2

### Patch Changes

- 3cd203c: Add support for logging/debugging.
- Updated dependencies [3cd203c]
  - @10up/headless-core@0.8.1

## 0.7.1

### Patch Changes

- Updated dependencies [bd83dc9]
- Updated dependencies [3029765]
  - @10up/headless-core@0.8.0

## 0.7.0

### Minor Changes

- 2c62120: Rewriting feed URLs with front-end URLs (except for admin and wp-content upload links)
- fdde401: Introduces a new feature: The PolyLang Integration. To use simply enable the integration

  ```js title="headless.config.js"
  module.exports = {
    // other settings
    integrations: {
      yoastSEO: {
        enable: true,
      },
      polylang: {
        enable: true,
      },
    },
  };
  ```

  and add the supported locales to next.config.js.

  ```js title="next.config.js"
  module.exports = {
    i18n: {
      // These are all the locales you want to support in
      // your application
      locales: ["en", "fr", "nl"],
      // This is the default locale you want to be used when visiting
      // a non-locale prefixed path e.g. `/hello`
      defaultLocale: "en",
    },
  };
  ```

### Patch Changes

- 60af8c8: Improve package compatibility with system that do not support package.json exports
- 59c9ff9: Fix duplicate Yoast SEO meta tags
- a444791: Fix TS types
- Updated dependencies [60af8c8]
- Updated dependencies [1f7e4ff]
- Updated dependencies [fdde401]
- Updated dependencies [a444791]
  - @10up/headless-core@0.7.0

## 0.7.0-next.3

### Patch Changes

- 59c9ff9: Fix duplicate Yoast SEO meta tags

## 0.7.0-next.2

### Patch Changes

- 60af8c8: Improve package compatibility with system that do not support package.json exports
- Updated dependencies [60af8c8]
- Updated dependencies [1f7e4ff]
  - @10up/headless-core@0.7.0-next.2

## 0.7.0-next.1

### Patch Changes

- a444791: Fix TS types
- Updated dependencies [a444791]
  - @10up/headless-core@0.7.0-next.1

## 0.7.0-next.0

### Minor Changes

- 2c62120: Rewriting feed URLs with front-end URLs (except for admin and wp-content upload links)
- fdde401: Introduces a new feature: The PolyLang Integration. To use simply enable the integration

  ```js title="headless.config.js"
  module.exports = {
    // other settings
    integrations: {
      yoastSEO: {
        enable: true,
      },
      polylang: {
        enable: true,
      },
    },
  };
  ```

  and add the supported locales to next.config.js.

  ```js title="next.config.js"
  module.exports = {
    i18n: {
      // These are all the locales you want to support in
      // your application
      locales: ["en", "fr", "nl"],
      // This is the default locale you want to be used when visiting
      // a non-locale prefixed path e.g. `/hello`
      defaultLocale: "en",
    },
  };
  ```

### Patch Changes

- Updated dependencies [fdde401]
  - @10up/headless-core@0.7.0-next.0

## 0.6.4

### Patch Changes

- Updated dependencies [e827579]
  - @10up/headless-core@0.6.4

## 0.6.4-next.0

### Patch Changes

- Updated dependencies [e827579]
  - @10up/headless-core@0.6.4-next.0

## 0.6.3

### Patch Changes

- 664f306: Fix redirects by using resolvedUrl instead of req.url
- Updated dependencies [664f306]
  - @10up/headless-core@0.6.3

## 0.6.3-next.0

### Patch Changes

- 664f306: Fix redirects by using resolvedUrl instead of req.url
- Updated dependencies [664f306]
  - @10up/headless-core@0.6.3-next.0

## 0.6.2

### Patch Changes

- 9fa4319: Fix previews handling for multisite with locale
- Updated dependencies [9bf3642]
- Updated dependencies [9fa4319]
- Updated dependencies [3671143]
- Updated dependencies [61231c3]
  - @10up/headless-core@0.6.2

## 0.6.1

### Patch Changes

- 97c7cbb: Fix: improved check in isPreviewRequest and exposing defaultRedirect handler in previewHandler
- Updated dependencies [6282580]
  - @10up/headless-core@0.6.1

## 0.6.1-next.0

### Patch Changes

- 97c7cbb: Fix: improved check in isPreviewRequest and exposing defaultRedirect handler in previewHandler
- Updated dependencies [6282580]
  - @10up/headless-core@0.6.1-next.0

## 0.6.0

### Minor Changes

- 0c0350a: Improve TypeScript Support

### Patch Changes

- 83f2fd6: Remove unnecessary dependency.
- 4093142: Introducing types for next.js data-fetching methods and the ability to pass default param via fetcher()
- d062e6e: Fix: addHookData ts typing
- 13a1327: Update TypeScript types for WP entities
- Updated dependencies [83f2fd6]
- Updated dependencies [4093142]
- Updated dependencies [0c0350a]
- Updated dependencies [906f32a]
- Updated dependencies [d062e6e]
- Updated dependencies [13a1327]
  - @10up/headless-core@0.6.0

## 0.6.0-next.4

### Patch Changes

- 83f2fd6: Remove unnecessary dependency.
- Updated dependencies [83f2fd6]
  - @10up/headless-core@0.6.0-next.5

## 0.6.0-next.3

### Patch Changes

- d062e6e: Fix: addHookData ts typing
- Updated dependencies [d062e6e]
  - @10up/headless-core@0.6.0-next.4

## 0.6.0-next.2

### Patch Changes

- 4093142: Introducing types for next.js data-fetching methods and the ability to pass default param via fetcher()
- Updated dependencies [4093142]
  - @10up/headless-core@0.6.0-next.2

## 0.6.0-next.1

### Minor Changes

- 0c0350a: Improve TypeScript Support

### Patch Changes

- Updated dependencies [0c0350a]
  - @10up/headless-core@0.6.0-next.1

## 0.5.6-next.0

### Patch Changes

- 13a1327: Update TypeScript types for WP entities
- Updated dependencies [13a1327]
  - @10up/headless-core@0.5.4-next.0

## 0.5.5

### Patch Changes

- 2a35630: fix ts entry points in package.json
- Updated dependencies [2a35630]
  - @10up/headless-core@0.5.3

## 0.5.4

### Patch Changes

- d039566: [#318](https://github.com/10up/headstartwp/pull/318) feat: add an official yoast seo integration.
- Updated dependencies [d039566]
  - @10up/headless-core@0.5.2

## 0.5.3

### Patch Changes

- e7f94b9: [#313](https://github.com/10up/headstartwp/pull/313) feat: add support for yoast sitemaps.

## 0.5.2

### Patch Changes

- 6c68bea: feat: add a default rewrite rule for robots.txt

## 0.5.1

### Patch Changes

- 1de925a: Fix [#294](https://github.com/10up/headstartwp/issues/294): use the full path for multisite revalidation. PR [#296](https://github.com/10up/headstartwp/pull/296).

## 0.5.0

### Minor Changes

- 33592ea: Update Yoast robots tag and add article:modified_time, twitter:label and twitter:data tags
- 33592ea: Introducing Multisite support to the headless framework.
- 33592ea: Add ability to use the `yoast_head` html to populate the head tags instead of manually rendering every property of the yoast_head_json
- 33592ea: Parses the style attribute of HTML elements into an object, and passes that object down as a prop through the BlocksRenderer component.

  Also updates block components to pass style down as a prop to the provided components.

  Closes [#240](https://github.com/10up/headstartwp/issues/240)

- 33592ea: Add React 18 and Next.js 13 support.

### Patch Changes

- 33592ea: Merge rewrites config.
- 33592ea: Fix url replacement on Yoast component
- 33592ea: add missing key prop in `Yoast` component.
- 33592ea: Fix duplicate yoast tags
- 33592ea: Redirect :path/page/1 to :path/
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
- Updated dependencies [33592ea]
  - @10up/headless-core@0.5.0

## 0.5.0-next.6

### Patch Changes

- d41be3b: Fix duplicate yoast tags

## 0.5.0-next.5

### Patch Changes

- b5e59cd: Fix url replacement on Yoast component

## 0.5.0-next.4

### Minor Changes

- ae938bd: Add ability to use the `yoast_head` html to populate the head tags instead of manually rendering every property of the yoast_head_json

### Patch Changes

- 3fc39d3: Redirect :path/page/1 to :path/
- Updated dependencies [f393ac9]
- Updated dependencies [ae938bd]
  - @10up/headless-core@0.5.0-next.6

## 0.5.0-next.3

### Patch Changes

- 79c4d07: add missing key prop in `Yoast` component.
- Updated dependencies [9aea8ab]
  - @10up/headless-core@0.5.0-next.5

## 0.5.0-next.2

### Minor Changes

- be4137f: Update Yoast robots tag and add article:modified_time, twitter:label and twitter:data tags
- 73e2dc6: Parses the style attribute of HTML elements into an object, and passes that object down as a prop through the BlocksRenderer component.

  Also updates block components to pass style down as a prop to the provided components.

  Closes [#240](https://github.com/10up/headstartwp/issues/240)

- 7e3a45e: Add React 18 and Next.js 13 support.

### Patch Changes

- Updated dependencies [73e2dc6]
- Updated dependencies [7e3a45e]
  - @10up/headless-core@0.5.0-next.3

## 0.5.0-next.1

### Patch Changes

- 5b9bc8b: Merge rewrites config.

## 0.5.0-next.0

### Minor Changes

- ad92a7a: Introducing Multisite support to the headless framework.

### Patch Changes

- Updated dependencies [ad92a7a]
  - @10up/headless-core@0.5.0-next.0

## 0.4.3

### Patch Changes

- ae8739d: Optimize next.js props
- ec25cdd: Fix queried object detection, account for querying by id as well
- dc7edb1: Improve seo handling. The framework now assumes the main query is the one that draws params from the URL. The main query can also be manually set. Fixes [#185](https://github.com/10up/headstartwp/issues/185)
- 7923590: Fix: do not include preview params in swr key
- 9141bb3: Convert back-end urls in seo metadata to front-end urls
- b3d2216: Further optimize next.js props
- Updated dependencies [ae8739d]
- Updated dependencies [ec25cdd]
- Updated dependencies [dc7edb1]
- Updated dependencies [9141bb3]
- Updated dependencies [b3d2216]
  - @10up/headless-core@0.4.3

## 0.4.3-next.4

### Patch Changes

- b3d2216: Further optimize next.js props
- Updated dependencies [b3d2216]
  - @10up/headless-core@0.4.3-next.4

## 0.4.3-next.3

### Patch Changes

- ae8739d: Optimize next.js props
- Updated dependencies [ae8739d]
  - @10up/headless-core@0.4.3-next.3

## 0.4.3-next.2

### Patch Changes

- ec25cdd: Fix queried object detection, account for querying by id as well
- Updated dependencies [ec25cdd]
  - @10up/headless-core@0.4.3-next.2

## 0.4.3-next.1

### Patch Changes

- 9141bb3: Convert back-end urls in seo metadata to front-end urls
- Updated dependencies [9141bb3]
  - @10up/headless-core@0.4.3-next.1

## 0.4.3-next.0

### Patch Changes

- dc7edb1: Improve seo handling. The framework now assumes the main query is the one that draws params from the URL. The main query can also be manually set. Fixes [#185](https://github.com/10up/headstartwp/issues/185)
- 7923590: Fix: do not include preview params in swr key
- Updated dependencies [dc7edb1]
  - @10up/headless-core@0.4.3-next.0

## 0.4.2

### Patch Changes

- 82ac782: Fix [#210](https://github.com/10up/headstartwp/issues/210) - Some params are not taken into account by buildEndpointUrl
- 5df4762: Fix queriedObject: don't assume the first post term/author is the queried object. Moves queried object logic to fetch strategy.
- 18e408f: Introduce `swr` and `fetchStrategyOptions` namespaces in the fetch options. This allow fetchOptions to be passed directly to the fetch strategy.
- Updated dependencies [82ac782]
- Updated dependencies [5df4762]
- Updated dependencies [18e408f]
- Updated dependencies [b9cece0]
- Updated dependencies [5fb3696]
  - @10up/headless-core@0.4.2

## 0.4.2-next.2

### Patch Changes

- 18e408f: Introduce `swr` and `fetchStrategyOptions` namespaces in the fetch options. This allow fetchOptions to be passed directly to the fetch strategy.
- Updated dependencies [18e408f]
  - @10up/headless-core@0.4.2-next.2

## 0.4.2-next.1

### Patch Changes

- 82ac782: Fix [#210](https://github.com/10up/headstartwp/issues/210) - Some params are not taken into account by buildEndpointUrl
- Updated dependencies [82ac782]
- Updated dependencies [5fb3696]
  - @10up/headless-core@0.4.2-next.1

## 0.4.2-next.0

### Patch Changes

- 5df4762: Fix queriedObject: don't assume the first post term/author is the queried object. Moves queried object logic to fetch strategy.
- Updated dependencies [5df4762]
- Updated dependencies [b9cece0]
  - @10up/headless-core@0.4.2-next.0

## 0.4.1

### Patch Changes

- d41a49a: Optimize `addHookData` by removing duplicate theme.json and yoast_head_json

## 0.4.0

### Minor Changes

- 730d47e: Stop using `instanceof` since cjs builds does not work with instanceof. Instead check the error name property.
- 75d2adb: Introduces on-demand isr revalidation from the WordPress plugin. [#184](https://github.com/10up/headstartwp/pull/184)

### Patch Changes

- Updated dependencies [75d2adb]
  - @10up/headless-core@0.4.0

## 0.3.1

### Patch Changes

- 8268ca5: Fix: Allow overriding images in next config
- Updated dependencies [8268ca5]
  - @10up/headless-core@0.3.2

## 0.3.0

### Minor Changes

- 9b992b9: Throw an error when trying to access data from useFetch hooks when the data is not yet available.

### Patch Changes

- Updated dependencies [9b992b9]
  - @10up/headless-core@0.3.0

## 0.3.0-next.0

### Minor Changes

- 9b992b9: Throw an error when trying to access data from useFetch hooks when the data is not yet available.

### Patch Changes

- Updated dependencies [9b992b9]
  - @10up/headless-core@0.3.0-next.0

## 0.2.1

### Patch Changes

- Updated dependencies [e9c7ef0]
  - @10up/headless-core@0.2.1

## 0.2.1-next.0

### Patch Changes

- Updated dependencies [e9c7ef0]
  - @10up/headless-core@0.2.1-next.0

## 0.2.0

### Minor Changes

- a68a9b7: Release stable version

### Patch Changes

- Updated dependencies [a68a9b7]
  - @10up/headless-core@0.2.0
