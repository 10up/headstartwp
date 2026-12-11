---
'@headstartwp/next': major
'@10up/next-redis-cache-provider': major
'@headstartwp/block-primitives': major
---

Upgrade to Next.js 16, drop webpack in favour of Turbopack, and remove Pages Router support.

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
