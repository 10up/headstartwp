# @headstartwp/epio-search

## 1.0.1

### Patch Changes

- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.

## 1.0.1-next.1

### Patch Changes

- ad80e35: Fix typos across the repository (props @szepeviktor, #953).

  - `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
  - `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
  - `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
  - WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.

## 1.0.1-next.0

### Patch Changes

- d1dc425: Publish from the new automated Release workflow with npm provenance. `package.json` now declares `repository` (required for provenance). No runtime changes.

## 1.0.0

### Major Changes

- ad4b378: Introducing `@headstartwp/epio-search`

### Minor Changes

- 27ff57c: Add support for Next.js 15

### Patch Changes

- db201da: correctly export types

## 1.0.0-next.3

### Minor Changes

- 27ff57c: Add support for Next.js 15

## 1.0.0-next.2

### Major Changes

- ad4b378: Introducing `@headstartwp/epio-search`
