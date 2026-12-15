# Release Instructions

Releases are automated with [changesets](https://github.com/changesets/changesets) and a single GitHub
Actions workflow, [`.github/workflows/release.yml`](.github/workflows/release.yml). You never bump versions,
edit the plugin header, tag, publish to npm, or write GitHub Releases by hand.

## QA

Before any major or minor release, we will run through our [QA plan](https://docs.google.com/spreadsheets/d/1Ep0FwOnjaXCcZOvrZok9AuEEt1MbPzhk9CLU9KjdG00/edit#gid=0).

## 1. Add a changeset to your PR

Any PR that should ship in a release needs a changeset:

1. Run `npx changeset add`.
2. Select the packages to bump (space to select, enter to continue) and choose major/minor/patch. Include
   `@headstartwp/headstartwp` when the WordPress plugin changes.
3. Write the changelog entry. You can edit it later in `.changeset/<name>.md`.
4. Commit the file with your PR.

The changeset bot comments on PRs without one. The **Release check** workflow dry-runs the version step on
every PR and shows which packages would be released in the run summary.

## 2. What happens on merge

| Branch | npm dist-tag | Plugin repo branch | Release PR title |
| --- | --- | --- | --- |
| `develop` | `next` (prerelease, e.g. `1.7.0-next.0`) | `next` | `Release (next)` |
| `trunk` | `latest` | `trunk` | `Release` (hotfixes only, see below) |

On every push to `develop` or `trunk`, the Release workflow:

1. **Opens or updates a Release PR** when there are unreleased changesets. The PR contains the version bumps,
   CHANGELOG entries, the synced plugin version (`plugin.php` header and `HEADLESS_WP_PLUGIN_VERSION`, via
   `scripts/version-plugin.sh`) and a refreshed `package-lock.json`. Merge more PRs and it updates itself.
2. **Publishes** once you merge the Release PR:
   - npm packages via trusted publishing, with provenance attestations
   - git tags (`@headstartwp/core@x.y.z`, …) and a GitHub Release per package with its changelog
3. **Releases the WordPress plugin** if `wp/headless-wp/package.json`'s version isn't tagged yet in
   [10up/headstartwp-plugin](https://github.com/10up/headstartwp-plugin): pushes the plugin to that repo,
   tags it (Composer installs from these tags), and creates a `@headstartwp/headstartwp@x.y.z` GitHub
   Release here.
4. **On `trunk` only, opens a `trunk → develop` back-merge PR** after a stable release. Merge it with a
   merge commit.

### Prereleases → stable

1. Merge feature PRs (with changesets) into `develop`. The workflow puts `develop` into prerelease mode
   (`.changeset/pre.json`) and maintains the `Release (next)` PR.
2. Merge `Release (next)` to publish `@next`. Test it.
3. Open a PR from `develop` into `trunk`. The **Upgrade harness** check on that PR compares the current
   `@latest` with `@next` in the starter projects. Its report is in the run summary.
4. Merge the PR with **Create a merge commit**. In the same run, the workflow exits prerelease mode, commits
   the stable versions to `trunk` ("chore: promote from @next"), and publishes `@latest`, the plugin and
   the GitHub Releases. There is no `Release` PR in this step.
5. Merge the automated back-merge PR into `develop` with a merge commit. Its CI runs wait for approval.
   See [Bot-opened PRs](#bot-opened-prs).

After a stable release, the `next` dist-tag still points to the last prerelease. The next prerelease from
`develop` moves it forward.

Hotfixes can go straight to `trunk` with a changeset. Because `trunk` is not in prerelease mode, the
workflow opens a `Release` PR for them. Merge it to publish, then merge the back-merge PR.

## 3. Maintaining 1.x and 2.x

Both major versions are in long-term support. There is no plan for a 3.0.

| Line | Next.js | Routers | Branch | npm dist-tag |
| --- | --- | --- | --- | --- |
| 2.x | 16 | App Router only | `develop` → `trunk` | `next`, then `latest` |
| 1.x | 15 | App Router and Pages Router | `release/1.x` | `lts-v1` |

Where a change lands depends on the package:

| Package | Land the change on | Released from |
| --- | --- | --- |
| `@headstartwp/core`, `@headstartwp/epio-search`, the WordPress plugin | `develop` only | `trunk`, as `latest` |
| `@headstartwp/next`, `@headstartwp/block-primitives`, `@10up/next-redis-cache-provider` | `develop` for 2.x, and `release/1.x` too when 1.x has the same problem | `trunk` for 2.x, `release/1.x` for 1.x |
| A Pages Router-only fix | `release/1.x` only | `release/1.x` |

- `core`, `epio-search` and the plugin have one version line that both majors use. A 1.x project gets a
  fix by updating `@headstartwp/core`. Never release these packages from `release/1.x`: their version
  numbers would clash with `trunk`.
- `@headstartwp/next` 1.x still uses the React hooks in `@headstartwp/core/react` for the Pages Router.
  A change to those hooks must keep working for 1.x. Before you release one, run the `next` tests on
  `release/1.x` against the new `core`.
- To bring a fix to 1.x, open a PR into `release/1.x` with the change and its own changeset. Cherry-pick
  the commit when the code is the same on both branches. After it merges, the 1.x workflow
  (`.github/workflows/release-v1.yml`) opens a "chore: version packages (1.x)" PR. Merging that PR
  publishes the 1.x versions under the `lts-v1` dist-tag. npm rejects `v1` as a tag name because it is
  also a version range. Projects install the newest 1.x with `@headstartwp/next@v1`, which npm reads as a
  range.

## One-time setup (maintainers)

### npm trusted publishing

For each published package (`@headstartwp/core`, `@headstartwp/next`, `@headstartwp/block-primitives`,
`@headstartwp/epio-search`, `@10up/next-redis-cache-provider`), on npmjs.com open **Settings → Trusted
publishing** and add a GitHub Actions publisher:

- Organization or user: `10up`
- Repository: `headstartwp`
- Workflow filename: `release.yml`
- Environment: leave empty

Before the first 1.x maintenance release from `release/1.x`, add a second trusted publisher to each package
with the workflow filename `release-v1.yml`. Both workflows publish only through trusted publishing. The
repository has no npm token.

### Repository secrets

- `API_GITHUB_TOKEN`: token with write access to `10up/headstartwp-plugin` (plugin push and tags).

`GITHUB_TOKEN` needs **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create
and approve pull requests** enabled, so the workflow can open the Release and back-merge PRs.

### Branch protection

`develop` requires one approving review. The back-merge PR is opened by `github-actions[bot]`, so a
maintainer can approve it.

The "promote from @next" step pushes directly to `trunk`, so `github-actions[bot]` must be allowed to
bypass protection there if direct pushes are restricted.

### Bot-opened PRs

The workflow opens the Release and back-merge PRs with `GITHUB_TOKEN`, so `github-actions[bot]` is their
author. GitHub holds the CI runs on these PRs until a maintainer approves them.

- To run CI, open the PR's checks and click **Approve and run workflows**.
- You don't need CI on the back-merge PR, because it only brings `trunk` commits that CI already checked.
  You can merge it without approving the runs.

Runs that nobody approves expire when the PR closes. GitHub then marks them as failed, with the message
"This workflow run required approval but was not approved before it expired." These failures are
expected, and you can ignore them.

If `develop` or `trunk` starts to require status checks, approve the runs before you merge.

## Troubleshooting

- **`E404`/`ENEEDAUTH` when publishing:** the trusted publisher on npmjs.com doesn't match (check the
  workflow filename `release.yml` and repository), or a package is missing from the list above.
- **`E422` provenance error:** the package's `repository.url` must point at `github.com/10up/headstartwp`.
- **Plugin didn't release:** its version was already tagged in `10up/headstartwp-plugin`. Add a changeset
  for `@headstartwp/headstartwp`. The plugin job reads the version from the commit the npm job released
  (on `trunk`, the "promote from @next" commit), not from the commit that started the run.
- **Re-run a release:** use **Actions → Release → Run workflow** on the branch. Every step is idempotent:
  already-published versions and existing plugin tags are skipped.
