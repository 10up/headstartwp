---
slug: /getting-started/migrating-from-pages-router
sidebar_position: 6
sidebar_label: Migrating from the Pages Router
---

# Migrating from the Pages Router

HeadstartWP 2.0 supports the App Router only. This guide moves a HeadstartWP 1.x project from the Pages Router to the App Router. When the move is done, follow [Upgrading to HeadstartWP 2.0](./upgrading-to-2.md).

This guide covers the HeadstartWP APIs. For general Next.js changes, such as layouts, Server Components and Client Components, read the [Next.js App Router migration guide](https://nextjs.org/docs/app/guides/migrating/app-router-migration).

## Plan the migration

Do the migration on HeadstartWP 1.x, and upgrade to 2.0 afterwards. HeadstartWP 1.x supports both routers in the same project. You can move one route at a time and deploy between steps. HeadstartWP 2.0 does not inject its config into `pages` files, so a half-migrated project does not work on 2.0.

The App Router API in `@headstartwp/next/app` is the same in 1.x and 2.0. Code that you write during the migration keeps working after the upgrade.

:::caution Multisite and Polylang
If your project uses [multisite](../06-WordPress%20Integration/multisite.md) or [Polylang](../06-WordPress%20Integration/polylang.md), move all routes in one step. `AppMiddleware` rewrites each request to one folder layout. It uses `pages/_sites/[site]` for the Pages Router and `app/[site]` or `app/[lang]` for the App Router. It can't send some requests to `pages` and others to `app`. See [Multisite and Polylang](#7-multisite-and-polylang).
:::

The steps are:

1. [Get ready on HeadstartWP 1.x](#1-get-ready-on-headstartwp-1x)
2. [Add a root layout](#2-replace-_app-and-_document-with-a-root-layout)
3. [Move each route](#3-move-a-route)
4. [Replace the other data hooks](#4-replace-the-other-data-hooks)
5. [Move SEO to `generateMetadata`](#5-move-seo-to-generatemetadata)
6. [Move the preview and revalidate endpoints](#6-move-the-preview-and-revalidate-endpoints)
7. [Update multisite and Polylang](#7-multisite-and-polylang)
8. [Remove the `pages` directory and upgrade](#8-remove-the-pages-directory-and-upgrade)

## API map

Use this table to find the App Router replacement for each Pages Router API. Import App Router APIs from `@headstartwp/next/app`.

| Pages Router (`@headstartwp/next`) | App Router (`@headstartwp/next/app`) |
| --- | --- |
| `usePost` | [`queryPost`](../02-Data%20Fetching/queryPost.md) |
| `usePosts` | [`queryPosts`](../02-Data%20Fetching/queryPosts.md) |
| `usePostOrPosts` | [`queryPostOrPosts`](../02-Data%20Fetching/queryPostOrPosts.md) |
| `useSearchNative`, `useSearch` | [`querySearch`](../02-Data%20Fetching/querySearch.md) |
| `useTerms` | [`queryTerms`](../02-Data%20Fetching/queryTerms.md) |
| `useAuthorArchive` | [`queryAuthorArchive`](../02-Data%20Fetching/queryAuthorArchive.md) |
| `useAppSettings` | [`queryAppSettings`](../02-Data%20Fetching/queryAppSettings.md) |
| `useMenu('primary')` | `queryAppSettings({ menu: 'primary' })`, which returns `menu` |
| `useSeo`, `Yoast` | `generateMetadata` with `seo.metadata`, and `JSONLD` with `seo.schema` |
| `fetchHookData`, `addHookData` | Not needed. Server Components call the query functions directly. |
| `handleError` | Built into every query function |
| `getStaticPaths` | `generateStaticParams` |
| `revalidate` in `getStaticProps` | `options.next.revalidate` in the query function |
| `HeadlessApp` | `HeadstartWPApp` in the root layout |
| `previewHandler` | `previewRouteHandler` |
| `revalidateHandler` | `revalidateRouteHandler` |
| `withSiteContext`, `getSiteFromContext` | The `site` route param, and `loadHeadstartWPConfig` |
| `LinkBlock`, `TwitterBlock`, `ImageComponent` | `LinkBlock`, `TwitterBlock`, `ImageBlock` |
| `HeadlessGetStaticProps`, `HeadlessGetServerSideProps` | `HeadstartWPRoute`, `HeadstartWPLayout` |

The client hooks in `@headstartwp/core/react`, such as `useFetchPost` and `useFetchPosts`, still work in Client Components. See [Client Components](#client-side-data).

## 1. Get ready on HeadstartWP 1.x

The App Router API needs Next.js 15 or later. Upgrade Next.js first if your project is older. Then install the newest HeadstartWP 1.x:

```bash
npm install @headstartwp/next@v1 @headstartwp/core@latest
```

Keep `withHeadstartWPConfig` in `next.config.js` and keep your `headstartwp.config.js`. HeadstartWP 1.x injects the config into both `pages` and `app` files.

## 2. Replace `_app` and `_document` with a root layout

The root layout `src/app/layout.tsx` replaces `pages/_app.tsx` and `pages/_document.tsx`. `HeadstartWPApp` replaces `HeadlessApp`.

Before:

```tsx title="src/pages/_app.tsx"
import { HeadlessApp } from '@headstartwp/next';
import type { AppProps } from 'next/app';
import { Link } from '../components/Link';
import Layout from '../components/Layout';
import '../styles.css';

const MyApp = ({ Component, pageProps }: AppProps) => {
	const { fallback = {}, themeJson = {}, ...props } = pageProps;

	return (
		<HeadlessApp
			pageProps={pageProps}
			swrConfig={{ revalidateOnFocus: false }}
			settings={{ linkComponent: Link }}
			useYoastHtml
		>
			<Layout>
				<Component {...props} />
			</Layout>
		</HeadlessApp>
	);
};

export default MyApp;
```

After:

```tsx title="src/app/layout.tsx"
import {
	BlockLibraryStyles,
	HeadstartWPApp,
	Link,
	PreviewIndicator,
	queryAppSettings,
} from '@headstartwp/next/app';
import type { SettingsContextProps } from '@headstartwp/core/react';
import { Menu } from '@headstartwp/core/react';
import '../styles.css';

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
	const { menu, data, config } = await queryAppSettings({ menu: 'primary' });

	const settings: SettingsContextProps = {
		...config,
		linkComponent: Link,
	};

	return (
		<html lang="en">
			<body>
				<BlockLibraryStyles />
				<HeadstartWPApp settings={settings} themeJSON={data['theme.json']}>
					{menu ? <Menu items={menu} /> : null}
					{children}
					<PreviewIndicator />
				</HeadstartWPApp>
			</body>
		</html>
	);
};

export default RootLayout;
```

Note these changes:

- `HeadstartWPApp` takes `themeJSON` from `queryAppSettings`. It no longer reads `pageProps`.
- `HeadstartWPApp` has no `swrConfig` prop. Server Components don't use SWR.
- `HeadstartWPApp` has no `useYoastHtml` or `handleYoast` props. Each route builds its SEO tags in `generateMetadata`. See [step 5](#5-move-seo-to-generatemetadata).
- Move global CSS imports from `_app.tsx` to the root layout.
- `@headstartwp/next/app` exports a `Link` component. You can use it in place of a custom link component that removes the WordPress URL from links.
- `PreviewIndicator` shows a notice and an **Exit Preview** button while a preview is active.
- `next/router` events don't exist in the App Router. Remove listeners such as NProgress route events, or move them to a Client Component.
- Replace `pages/404.tsx` with `app/not-found.tsx`. Replace `pages/500.tsx` with `app/error.tsx`, which must be a Client Component.

## 3. Move a route

Move one route at a time. Create the App Router route, check it, and then delete the Pages Router file. Next.js fails the build when both routers define the same path.

The example below moves the catch-all route for posts and pages.

Before:

```tsx title="src/pages/[...path].tsx"
import { usePost, fetchHookData, addHookData, handleError } from '@headstartwp/next';
import { BlocksRenderer } from '@headstartwp/core/react';

const params = { postType: ['post', 'page'] };

const SinglePage = () => {
	const { loading, error, data } = usePost(params);

	if (loading) {
		return 'Loading...';
	}

	if (error) {
		return 'error...';
	}

	return (
		<article>
			<h1>{data.post.title.rendered}</h1>
			<BlocksRenderer html={data.post.content.rendered ?? ''} />
		</article>
	);
};

export default SinglePage;

export async function getStaticProps(context) {
	try {
		const postData = await fetchHookData(usePost.fetcher(), context, { params });

		return addHookData([postData], { revalidate: 300 });
	} catch (e) {
		return handleError(e, context);
	}
}
```

After:

```tsx title="src/app/(single)/[...path]/page.tsx"
import { BlocksRenderer } from '@headstartwp/core/react';
import type { HeadstartWPRoute } from '@headstartwp/next/app';
import { JSONLD, queryPost } from '@headstartwp/next/app';
import type { Metadata } from 'next';

async function query({ params }: HeadstartWPRoute) {
	return queryPost({
		routeParams: await params,
		params: { postType: ['post', 'page'] },
		options: { next: { revalidate: 300 } },
	});
}

export async function generateMetadata({ params }: HeadstartWPRoute): Promise<Metadata> {
	const { seo } = await query({ params });

	return seo.metadata;
}

const SinglePage = async ({ params }: HeadstartWPRoute) => {
	const { data, seo } = await query({ params });

	return (
		<article>
			<h1>{data.post.title.rendered}</h1>
			<BlocksRenderer html={data.post.content.rendered ?? ''} />
			{seo.schema ? <JSONLD schema={seo.schema} /> : null}
		</article>
	);
};

export default SinglePage;
```

Note these changes:

- The page is an async Server Component. It waits for the data, so it has no loading state.
- `routeParams: await params` passes the URL segments to the query. The query extracts the slug from them, as `usePost` did with the Next.js router.
- The `query` helper holds the params in one place. `generateMetadata` and the page both call it. Next.js deduplicates the identical requests during one render.
- You don't need `handleError`. Each query function calls `notFound()` when WordPress has no matching content. With `redirectStrategy: '404'`, the query also follows WordPress redirects first. Pass `handleError: false` to handle errors yourself.
- In the Pages Router, child components often called `usePost` again to read the SWR cache. In the App Router, pass the data to child components as props.

### Caching

The query functions don't cache by default. Set caching with the `options` argument:

| Pages Router | App Router query option |
| --- | --- |
| `getStaticProps` with `revalidate: 300` | `options: { next: { revalidate: 300 } }` |
| `getStaticProps` without `revalidate` | `options: { cache: 'force-cache' }` |
| `getServerSideProps` | No option. Each request fetches fresh data. |

You can also add cache tags with `options.next.tags`. See [queryPost](../02-Data%20Fetching/queryPost.md#caching-and-revalidation).

### Static paths

`generateStaticParams` replaces `getStaticPaths`. Use the query functions in place of `usePosts.fetcher()`:

```tsx title="src/app/(single)/[...path]/page.tsx"
import { getHeadstartWPConfig, removeSourceUrl } from '@headstartwp/core';
import { queryPosts } from '@headstartwp/next/app';

export async function generateStaticParams() {
	const { sourceUrl = '', hostUrl = '/' } = getHeadstartWPConfig();

	const { data } = await queryPosts({
		params: { postType: 'post', per_page: 50 },
	});

	return data.posts.map((post) => ({
		path: removeSourceUrl({ backendUrl: sourceUrl, link: post.link, publicUrl: hostUrl })
			.substring(1)
			.split('/'),
	}));
}
```

`fallback: 'blocking'` has no replacement. The App Router renders paths that `generateStaticParams` doesn't return when a visitor requests them.

## 4. Replace the other data hooks

Every Pages Router data hook has a query function. Each query function takes `routeParams`, `params` and `options`, and returns `data` and `config`. All of them except `queryAppSettings` and `queryTerms` also return `seo`. The `params` are the same params that you passed to the hook.

### Archives

```tsx title="src/app/category/[...path]/page.tsx"
import type { HeadstartWPRoute } from '@headstartwp/next/app';
import { queryPosts } from '@headstartwp/next/app';
import Link from 'next/link';

const CategoryArchive = async ({ params }: HeadstartWPRoute) => {
	const { data } = await queryPosts({
		routeParams: await params,
		params: { taxonomy: 'category' },
	});

	return (
		<>
			<h1>{data.queriedObject.term?.name}</h1>
			<ul>
				{data.posts.map((post) => (
					<li key={post.id}>
						<Link href={post.link}>{post.title.rendered}</Link>
					</li>
				))}
			</ul>
		</>
	);
};

export default CategoryArchive;
```

### Single post or archive

`queryPostOrPosts` replaces `usePostOrPosts`. Use `isSingle` and `isArchive` to choose the template. See [queryPostOrPosts](../02-Data%20Fetching/queryPostOrPosts.md).

### Search

`querySearch` replaces `useSearchNative`. It uses the WordPress search endpoint and returns `data.searchResults`. If your project used `useSearch`, move it to `querySearch` too. Then update the template, because search results have a different shape from post objects. See [querySearch](../02-Data%20Fetching/querySearch.md).

### Menus and app settings

`useMenu` and `useAppSettings` read data that `fetchHookData(useAppSettings.fetcher(), context)` loaded on each page. In the App Router, call `queryAppSettings` where you need the data. The root layout example in [step 2](#2-replace-_app-and-_document-with-a-root-layout) renders the primary menu.

### Client-side data

Fetch data in Server Components when you can. For data that must load in the browser, use the hooks from `@headstartwp/core/react` in a Client Component. The `@headstartwp/next` hooks such as `usePosts` don't exist in the App Router.

```tsx title="src/components/RelatedPosts.tsx"
'use client';

import { useFetchPosts } from '@headstartwp/core/react';

export const RelatedPosts = ({ category }: { category: string }) => {
	const { data, loading } = useFetchPosts({ per_page: 3, category });

	if (loading) {
		return <div>Loading...</div>;
	}

	return (
		<ul>
			{data.posts.map((post) => (
				<li key={post.id}>{post.title.rendered}</li>
			))}
		</ul>
	);
};
```

See [Client Components](../02-Data%20Fetching/introduction.md#client-components).

## 5. Move SEO to `generateMetadata`

The Pages Router rendered Yoast tags with the `Yoast` component in `HeadlessApp`. In the App Router, each route returns its metadata from `generateMetadata`. Every query function returns `seo.metadata` for this purpose.

```tsx
export async function generateMetadata({ params }: HeadstartWPRoute): Promise<Metadata> {
	const { seo } = await query({ params });

	return seo.metadata;
}
```

Render the Yoast schema with `<JSONLD schema={seo.schema} />`. Remove calls to `useSeo`. See [SEO & Metadata](../02-Data%20Fetching/seo.md).

## 6. Move the preview and revalidate endpoints

The WordPress plugin still calls `/api/preview` and `/api/revalidate`. Only the files change.

Before:

```ts title="src/pages/api/preview.ts"
import { previewHandler } from '@headstartwp/next';

export default async function handler(req, res) {
	return previewHandler(req, res);
}
```

After:

```ts title="src/app/api/preview/route.ts"
import { previewRouteHandler } from '@headstartwp/next/app';
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
	return previewRouteHandler(request);
}
```

Move the revalidate endpoint the same way:

```ts title="src/app/api/revalidate/route.ts"
import { revalidateRouteHandler } from '@headstartwp/next/app';
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
	return revalidateRouteHandler(request);
}
```

Note these changes:

- The preview options now take one object. For example, `getRedirectPath(defaultRedirectPath, post)` becomes `getRedirectPath({ defaultRedirectPath, post })`. The same is true for `preparePreviewData` and `onRedirect`.
- Previews use Next.js Draft Mode. The query functions read the preview data on their own, so code that read `context.previewData` is not needed.
- Move any other API routes, such as a cache health check, to route handlers in `app/api`.

See [Previews](../06-WordPress%20Integration/previews.md) and [On-demand ISR revalidation](../06-WordPress%20Integration/revalidate.md).

## 7. Multisite and Polylang

Move these projects in one step, as the caution at the top of this guide explains.

For multisite:

1. Move the routes from `pages/_sites/[site]/` to `app/[site]/`. Keep the root layout, `not-found.tsx` and `api/` outside `[site]`.
2. Pass `routeParams: await params` to every query. The queries read the `site` param and use that site's config.
3. Replace `withSiteContext` and `getSiteFromContext` with `loadHeadstartWPConfig(params)`.

For Polylang:

1. Remove the `i18n` option from `next.config.js`.
2. Add the locales to `i18n.locales` in `headstartwp.config.js`.
3. Move the routes to `app/[lang]/`.

On HeadstartWP 1.x, `AppMiddleware` needs the `appRouter` option for these rewrites:

```ts title="src/middleware.ts"
export async function middleware(req: NextRequest) {
	return AppMiddleware(req, { appRouter: true });
}
```

HeadstartWP 2.0 always uses App Router behavior, so you remove the option when you upgrade. See [Multisite](../06-WordPress%20Integration/multisite.md) and [Polylang](../06-WordPress%20Integration/polylang.md).

## 8. Remove the `pages` directory and upgrade

When every route works in `app`, finish the migration:

1. Delete the `pages` directory.
2. Search for imports from the root `@headstartwp/next` export. HeadstartWP 2.0 removes it.

   ```bash
   grep -rn "from '@headstartwp/next'" src
   ```

   Change each result to `@headstartwp/next/app`, `@headstartwp/next/config` or `@headstartwp/next/middlewares`.
3. Deploy and check the site on HeadstartWP 1.x.
4. Follow [Upgrading to HeadstartWP 2.0](./upgrading-to-2.md).

## Use a coding agent

The repository has [PRDs](https://github.com/10up/headstartwp/blob/trunk/prds/README.md) for both routers. Give your coding agent this guide, the [App Router starter PRD](https://github.com/10up/headstartwp/blob/trunk/prds/app-router-starter.md) and your Pages Router project. The PRD describes every App Router route and its acceptance criteria. Ask the agent to move one route at a time, as this guide describes.
