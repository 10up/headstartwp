---
slug: /getting-started/upgrading-to-2
sidebar_position: 5
---

# Upgrading to HeadstartWP 2.0

HeadstartWP 2.0 moves to Next.js 16 and supports the App Router only. Next.js 16 builds with Turbopack by default, so HeadstartWP no longer uses webpack to inject its config.

:::caution Pages Router projects
HeadstartWP 2.0 removes the Pages Router API. A project that still uses the Pages Router must move to the App Router before it upgrades, or stay on [HeadstartWP 1.x](#staying-on-1x). For the move itself, see the [Next.js App Router migration guide](https://nextjs.org/docs/app/guides/migrating/app-router-migration) and the [App Router data fetching docs](../02-Data%20Fetching/introduction.md).
:::

Only three packages get a new major version:

| Package | 1.x | 2.0 |
| --- | --- | --- |
| `@headstartwp/next` | 1.6.x | 2.0.0 |
| `@headstartwp/block-primitives` | 1.0.x | 2.0.0 |
| `@10up/next-redis-cache-provider` | 2.0.x | 3.0.0 |

`@headstartwp/core`, `@headstartwp/epio-search` and the WordPress plugin keep their current versions. They work with both 1.x and 2.0.

## Requirements

- The App Router
- Next.js 16 or later
- React 18.2 or later. The starters use React 19.
- Node.js 24 or later

## 1. Upgrade the packages

Follow the [Next.js 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16) for Next.js and React first. Then upgrade the HeadstartWP packages:

```bash
npm install @headstartwp/next@^2 @headstartwp/core@latest
# If you use them:
npm install @10up/next-redis-cache-provider@^3 @headstartwp/block-primitives@^2
```

## 2. Rename `middleware.ts` to `proxy.ts`

Next.js 16 renamed the `middleware` file convention to `proxy`. Rename `src/middleware.ts` to `src/proxy.ts`, and rename the exported function:

```diff title="src/proxy.ts"
 import { AppMiddleware } from '@headstartwp/next/middlewares';
 import type { NextRequest } from 'next/server';

-export async function middleware(req: NextRequest) {
+export async function proxy(req: NextRequest) {
 	return AppMiddleware(req, { appRouter: true });
 }
```

Keep your `config.matcher` as it is. `proxy` always runs on the Node.js runtime. If your middleware sets `runtime: 'edge'`, remove that setting.

## 3. Remove webpack configuration

`withHeadstartWPConfig` now injects the HeadstartWP config with a Turbopack loader rule (`turbopack.rules`). Next.js 16 fails the build when a `webpack` function is present in `next.config.js`, and HeadstartWP 2.0 does not support `next build --webpack`.

- Move any custom `webpack` changes to [`turbopack`](https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack) options, or remove them.
- Remove `@next/bundle-analyzer`. Use `next experimental-analyze` to inspect bundles.

## 4. Replace Linaria

HeadstartWP 1.7 deprecated the built-in Linaria (wyw-in-js) integration, and 2.0 removes it. Move those styles to another approach, such as CSS Modules, plain CSS or Tailwind.

## 5. Remove Pages Router imports

`@headstartwp/next` no longer has a root export. Every import from `@headstartwp/next` must change:

- App Router code imports from `@headstartwp/next/app`. Replace hooks such as `usePost` and `usePosts` with the server queries `queryPost` and `queryPosts`.
- Remove `previewHandler` and `revalidateHandler` API routes. Use the App Router route handlers `previewRouteHandler` and `revalidateRouteHandler`.
- Remove `HeadlessApp` and `Yoast`. Use `HeadstartWPApp`, and build SEO tags in `generateMetadata` with the metadata that queries return. See [SEO & Metadata](../02-Data%20Fetching/seo.md).

`withHeadstartWPConfig` now throws an error when the project has a `pages` directory but no `app` directory. A project with both directories still builds, but HeadstartWP no longer injects its config into `pages` files. Move every route that uses HeadstartWP to `app` first. `AppMiddleware` always uses App Router behavior, so you can remove `{ appRouter: true }`.

## 6. Check the rest of your Next.js config

- Remove the `eslint` option. Next.js 16 removed it, and `next build` no longer runs ESLint. Run your linter as a separate step.
- `withHeadstartWPConfig` always sets `images.remotePatterns`. The `images.domains` fallback for Next.js 13 and earlier is gone.

## Staying on 1.x

Projects that can't move to Next.js 16 or the App Router yet can stay on HeadstartWP 1.x. HeadstartWP 1.x supports both routers. Bug and security fixes for 1.x are published under the `lts-v1` npm dist-tag. To install the newest 1.x:

```bash
npm install @headstartwp/next@v1
```

HeadstartWP 1.x and 2.x are both in long-term support. Fixes go to both lines where they apply.
