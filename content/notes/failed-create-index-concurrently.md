---
title: "A failed CREATE INDEX CONCURRENTLY leaves an invalid index"
date: "2026-12-10"
---

If `CREATE INDEX CONCURRENTLY` fails partway, Postgres keeps the index, marked invalid. It isn't used for reads, but it still exists, so a migration that does `CREATE INDEX CONCURRENTLY IF NOT EXISTS` on retry sees the name and skips it. You end up with a migration marked done and no working index.

Check before skipping:

```sql
SELECT indisvalid
FROM pg_index
WHERE indexrelid = 'my_index_name'::regclass;
```

If it's `false`, drop it (concurrently) and build it again. Our index migrations do this now. It came up in [Three Months of Database Fixes](/blog/three-months-of-database-fixes).
