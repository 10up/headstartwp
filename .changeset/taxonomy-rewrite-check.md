---
'@headstartwp/headstartwp': patch
---

Skip taxonomies whose `rewrite` setting is not an array or has no slug when building links, instead of reading an undefined array offset (props @michael-sumner, #937).
