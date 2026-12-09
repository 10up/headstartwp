---
'@headstartwp/core': patch
'@headstartwp/next': patch
'@headstartwp/block-primitives': patch
'@headstartwp/epio-search': patch
'@headstartwp/headstartwp': patch
---

Fix typos across the repository (props @szepeviktor, #953).

- `@headstartwp/epio-search`: the `EPHit` type now uses `highlight`, the field Elasticsearch returns, instead of `hightlight`.
- `@headstartwp/block-primitives`: image `sizes` entries now use `orientation`, the field WordPress returns, instead of `orientantion`.
- `@headstartwp/next`: `prepareSEOMetadata` keeps the misspelled `metatada` key as a deprecated alias of `metadata`. The unsupported-locale error now reads "Unsupported lang".
- WordPress plugin: adds the `tenup_headless_wp_search_title_variables_replacements` filter. The misspelled `tenup_headless_wp_search_title_variables_replacments` filter still runs after it.
