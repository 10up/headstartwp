---
sidebar_label: Quick Setup
slug: /getting-started/quick-setup
sidebar_position: 0
---

# Quick Setup

If you're new to Next.js, we recommend reviewing [Next.js docs](https://nextjs.org/docs/getting-started).

## System Requirements

- Node.js 24 or later
- npm 11 or later
- WordPress with the HeadstartWP plugin installed
- Next.js 15 and React 18 (HeadstartWP 1.x)

## Installation

HeadstartWP no longer ships a starter project. Instead, the repository contains
[PRDs](https://github.com/10up/headstartwp/blob/trunk/prds/README.md) (product requirement documents)
written for LLM coding agents such as Claude, Cursor or Copilot. Each PRD describes a complete project, and
the agent generates it for you against the package versions you're installing.

For a Pages Router project, give your agent
[`00-foundation.md`](https://github.com/10up/headstartwp/blob/trunk/prds/00-foundation.md) and the
[Pages Router starter PRD](https://github.com/10up/headstartwp/blob/trunk/prds/pages-router-starter.md).
For multisite, use the [Pages Router multisite PRD](https://github.com/10up/headstartwp/blob/trunk/prds/pages-router-multisite.md).
Then run `npm run dev` and open http://localhost:3000 in your browser.

The pages in this section link to files in the
[archived Pages Router starter project](https://github.com/10up/headstartwp/tree/761f4bebff8fe136c9a85bf25daf9afb857395f2/projects/wp-nextjs),
the last version before the starter projects were removed.

### Environment Variables

Set `NEXT_PUBLIC_HEADLESS_WP_URL` to your WordPress URL, in your environment or in a `.env.local` file.

If you're developing locally and using HTTPS with WordPress and you don't have valid certs, you will need to add `NODE_TLS_REJECT_UNAUTHORIZED=0` as an env variable

```
NEXT_PUBLIC_HEADLESS_WP_URL=https://wordpress.test
NODE_TLS_REJECT_UNAUTHORIZED=0
```

## Something Missing?

If something is missing in the documentation or if you found some part confusing, please file an [issue](https://github.com/10up/headstartwp/issues) for the documentation repository with your suggestions for improvement.