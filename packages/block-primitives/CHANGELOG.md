# @headstartwp/block-primitives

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

## 1.0.0

### Major Changes

- 5ca9089: Target the WordPress 7 package generation.

  `@wordpress/*` peer dependencies move to the WP 7 line (`block-editor@^15.13.2`,
  `data@^10.40.1`, `components@^32.2.1`, `blob@^4.40.1`). Consumers on the WP 6.5
  generation will need to upgrade alongside this release.

  The `@types/wordpress__block-editor` and `@types/wordpress__block-library`
  dependencies are removed — the WP 7 packages ship their own types, and the
  DefinitelyTyped packages pulled a conflicting older `@wordpress/components` into
  the tree. `DropdownProps` is now derived from the public `Dropdown` component
  rather than a deep `build-types/` import, which `@wordpress/components@32` no
  longer exposes through its `exports` map.

### Patch Changes

- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.
- Updated dependencies [34f10b1]
- Updated dependencies [be0d3ef]
- Updated dependencies [ad80e35]
- Updated dependencies [2ed27d8]
  - @headstartwp/core@1.7.0

## 1.0.0-next.2

### Patch Changes

- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

- Updated dependencies [ad80e35]
  - @headstartwp/core@1.7.0-next.3

## 1.0.0-next.1

### Major Changes

- 5ca9089: Target the WordPress 7 package generation.

  `@wordpress/*` peer dependencies move to the WP 7 line (`block-editor@^15.13.2`,
  `data@^10.40.1`, `components@^32.2.1`, `blob@^4.40.1`). Consumers on the WP 6.5
  generation will need to upgrade alongside this release.

  The `@types/wordpress__block-editor` and `@types/wordpress__block-library`
  dependencies are removed — the WP 7 packages ship their own types, and the
  DefinitelyTyped packages pulled a conflicting older `@wordpress/components` into
  the tree. `DropdownProps` is now derived from the public `Dropdown` component
  rather than a deep `build-types/` import, which `@wordpress/components@32` no
  longer exposes through its `exports` map.

### Patch Changes

- Updated dependencies [be0d3ef]
  - @headstartwp/core@1.7.0-next.1

## 0.1.1-next.0

### Patch Changes

- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.
- Updated dependencies [34f10b1]
  - @headstartwp/core@1.6.2-next.0

## 0.1.0

### Minor Changes

- 27ff57c: Add support for Next.js 15

### Patch Changes

- 2ef9d09: Introducing blocks-primitives package and minor patch to core package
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

## 0.1.0-next.1

### Minor Changes

- 27ff57c: Add support for Next.js 15

### Patch Changes

- Updated dependencies [27ff57c]
  - @headstartwp/core@1.5.0-next.10

## 0.0.2-next.0

### Patch Changes

- 2ef9d09: Introducing blocks-primitives package and minor patch to core package
- Updated dependencies [2ef9d09]
  - @headstartwp/core@1.5.0-next.9
