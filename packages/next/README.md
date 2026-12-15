# @headstartwp/next

> `@headstartwp/next` is the Next.js bindings for HeadstartWP.

[![Support Level](https://img.shields.io/badge/support-active-green.svg)](#support-level) [![Next Package MIT License](https://img.shields.io/badge/next%20package-MIT-green)](https://github.com/10up/headstartwp/blob/develop/packages/next/LICENSE.md)

This package has three exports:
- `@headstartwp/next/app`: App Router data fetching (`queryPost`, `queryPosts` and others), the preview and revalidate route handlers, and components such as `HeadstartWPApp`.
- `@headstartwp/next/config`: `withHeadstartWPConfig`, for `next.config.js` or `next.config.mjs`.
- `@headstartwp/next/middlewares`: `AppMiddleware`, for `src/proxy.ts`.

## Installation

```
npm install --save @headstartwp/next
```

## Versions

HeadstartWP 2.x supports Next.js 16 and the App Router only. HeadstartWP 1.x supports both the App Router and the Pages Router. Both versions are in long-term support.

- To upgrade from 1.x, follow [Upgrading to HeadstartWP 2.0](https://headstartwp.fueled.com/docs/learn/getting-started/upgrading-to-2/).
- To move a Pages Router project to the App Router, follow [Migrating from the Pages Router](https://headstartwp.fueled.com/docs/learn/getting-started/migrating-from-pages-router/).
- To stay on 1.x, install it with `npm install @headstartwp/next@v1`.

## Support Level

**Active:** 10up is actively working on this, and we expect to continue work for the foreseeable future including keeping tested up to the most recent version of WordPress.  Bug reports, feature requests, questions, and pull requests are welcome.

## Like what you see?

[![Work with the 10up WordPress Practice at Fueled](https://github.com/10up/.github/blob/trunk/profile/10up-github-banner.jpg)](http://10up.com/contact/)
