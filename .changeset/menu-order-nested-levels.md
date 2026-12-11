---
'@headstartwp/core': patch
---

Fix menu items nested three or more levels deep not following the order set in WordPress (#948). `flatToHierarchical` now sorts every level by menu order, not just the first two.
