---
title: "CREATE STATISTICS for columns that move together"
date: "2026-12-06"
---

The Postgres planner assumes filters on different columns are independent. When two columns are strongly correlated, it multiplies their selectivities, decides the combined filter matches almost nothing, and can pick a plan that's badly wrong. We had a lookup that skipped a perfectly good index and scanned a whole channel by timestamp for exactly this reason.

Extended statistics tell the planner about the dependency:

```sql
CREATE STATISTICS my_table_a_b_deps (dependencies) ON a, b FROM my_table;
ANALYZE my_table;
```

After that the same query went back to using the index. No query change, no new index. A teammate found it; I didn't know `CREATE STATISTICS` existed before that PR. The rest is in [Three Months of Database Fixes](/blog/three-months-of-database-fixes).
