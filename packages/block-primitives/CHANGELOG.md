# @headstartwp/block-primitives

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
