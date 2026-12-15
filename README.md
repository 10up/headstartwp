
# HeadstartWP

> A modern headless WordPress solution.

[![Support Level](https://img.shields.io/badge/support-active-green.svg)](#support-level) [![eslint](https://github.com/10up/headstartwp/actions/workflows/lint.yml/badge.svg)](https://github.com/10up/headstartwp/actions/workflows/lint.yml) [![PHPCS check](https://github.com/10up/headstartwp/actions/workflows/phpcs.yml/badge.svg)](https://github.com/10up/headstartwp/actions/workflows/phpcs.yml) [![unit tests](https://github.com/10up/headstartwp/actions/workflows/unit-tests.yml/badge.svg)](https://github.com/10up/headstartwp/actions/workflows/unit-tests.yml)
[![Core Package MIT License](https://img.shields.io/badge/core%20package-MIT-green)](https://github.com/10up/headstartwp/blob/develop/packages/core/LICENSE.md) [![Hooks Package MIT License](https://img.shields.io/badge/hooks%20package-MIT-green)](https://github.com/10up/headstartwp/blob/develop/packages/hooks/LICENSE.md) [![Next Package MIT License](https://img.shields.io/badge/next%20package-MIT-green)](https://github.com/10up/headstartwp/blob/develop/packages/next/LICENSE.md)
[![HeadstartWP Plugin GPLv2 License](https://img.shields.io/badge/Headless%20WordPress%20plugin-GPLv2-orange)](https://github.com/10up/headstartwp/blob/develop/wp/tenup-headless-wp/LICENSE.md)

## Documentation

See our [Getting Started](https://headstartwp.fueled.com/docs/learn/getting-started/quick-setup/) guide.

Visit [headstartwp.fueled.com/docs](https://headstartwp.fueled.com/docs) for the full documentation.

### Running docs site locally

The docs site lives in the `docs` directory. It is currently not part of the monorepo/workspace setup so `npm install` must be executed in the `docs` dir. To run the docs site locally run the following commands:

```bash
cd docs
npm install
npm run start
```

## Versions

| HeadstartWP | Next.js | React | Routers | npm dist-tag | Status |
| --- | --- | --- | --- | --- | --- |
| 2.x | 16 | 18.2 or later | App Router | `latest` | Long-term support |
| 1.x | 15 | 18 | App Router and Pages Router | `lts-v1` | Long-term support |

Both versions are in long-term support, and there is no 3.0 planned. HeadstartWP 2.x supports the App Router only. Pages Router projects stay on 1.x, or move to the App Router to upgrade.

To move a project from 1.x to 2.x, follow [Upgrading to HeadstartWP 2.0](https://headstartwp.fueled.com/docs/learn/getting-started/upgrading-to-2/). A Pages Router project moves to the App Router first, with [Migrating from the Pages Router](https://headstartwp.fueled.com/docs/learn/getting-started/migrating-from-pages-router/). If a project can't move to Next.js 16 or the App Router yet, keep it on 1.x:

```bash
npm install @headstartwp/next@v1
```

## Support Level

**Active:** 10up is actively working on this, and we expect to continue work for the foreseeable future including keeping tested up to the most recent version of WordPress.  Bug reports, feature requests, questions, and pull requests are welcome.

## Changelog

A complete listing of all notable changes to 10up's Headless Framework are documented in CHANGELOG.md files within the [core](https://github.com/10up/headstartwp/blob/develop/packages/core/CHANGELOG.md), [hooks](https://github.com/10up/headstartwp/blob/develop/packages/hooks/CHANGELOG.md), and [next](https://github.com/10up/headstartwp/blob/develop/packages/next/CHANGELOG.md) packages.

## Repository Structure and Engineering Guidelines

Visit the [CONTRIBUTING](/CONTRIBUTING.md) page for initial contribution and engineering guidance.

This repository is a monorepo. The `packages` directory contains every tool published to npm, and `wp` contains the HeadstartWP WordPress plugin and local development tooling.

## Starting a new project

HeadstartWP no longer ships starter or example projects. Instead, [`prds/`](./prds/README.md) contains product requirement documents describing each former example project (App Router starter, multisite, Polylang, ElasticPress search, universal blocks, Pages Router references, and a Vite SPA). Point your LLM coding agent at [`prds/00-foundation.md`](./prds/00-foundation.md) plus the PRD that matches what you're building, and describe what's specific to your project.

## Like what you see?

[![Work with the 10up WordPress Practice at Fueled](https://github.com/10up/.github/blob/trunk/profile/10up-github-banner.jpg)](http://10up.com/contact/)
