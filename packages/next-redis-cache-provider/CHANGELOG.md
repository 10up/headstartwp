# @10up/next-redis-cache-provider

## 3.0.0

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

## 3.0.0-next.0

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

## 2.0.1

### Patch Changes

- d36260b: Fix type errors with Next.js 15.5.26 and later, which added image cache context types to the `CacheHandler` interface.
- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.

## 2.0.1-next.1

### Patch Changes

- d36260b: Fix type errors with Next.js 15.5.26 and later, which added image cache context types to the `CacheHandler` interface.

## 2.0.1-next.0

### Patch Changes

- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.

## 2.0.0

### Major Changes

- 1c0bf8f: Introducing support for App Router

### Minor Changes

- 27ff57c: Add support for Next.js 15

## 2.0.0-next.1

### Minor Changes

- 27ff57c: Add support for Next.js 15

## 2.0.0-next.0

### Major Changes

- 1c0bf8f: Introducing support for App Router

## 1.0.0

### Major Changes

- 6956fbb8: Support for >= Next.js 13.5

## 1.0.0-next.0

### Major Changes

- 6956fbb8: Support for >= Next.js 13.5

## 0.2.0

### Minor Changes

- 3e73ab7a: Add support for redis sentinel

### Patch Changes

- 1a24e7f8: Fix sentinel connection params

## 0.2.0-next.1

### Patch Changes

- 1a24e7f8: Fix sentinel connection params

## 0.2.0-next.0

### Minor Changes

- 3e73ab7a: Add support for redis sentinel

## 0.1.5

### Patch Changes

- e69b92c: Add ability to use a persisted client

## 0.1.4

### Patch Changes

- 5062f08: Fixes several bugs related to Next ISR support

## 0.1.3

### Patch Changes

- 94076db: Fix how VIP env vars are checked

## 0.1.2

### Patch Changes

- 412a444: Fix for how redis client is built for VIP envs

## 0.1.1

### Patch Changes

- 345c23b: Add support for Redis on VIP Hosting
