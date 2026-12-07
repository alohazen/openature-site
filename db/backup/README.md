# D1 backups

`backup.sh` runs every night on the VPS (03:00 Bangkok) and saves the `openature` D1 database's data to
`/home/OS-GAIN/workspaces/openature/backups/d1/`:

- `daily/openature-YYYY-MM-DD.sql.gz`: the last 14 days.
- `monthly/`: the first backup of each month, for 12 months.
- `backup.log`: one line per run (`backup ok` or `backup FAILED: …`).

Cloudflare also keeps its own point-in-time history of D1 (Time Travel), so these files are the second copy, one we
control.

## Why data only

D1 refuses to export a database that has full-text search (FTS5) tables. The script exports every normal table
(data only, no schema) and skips the search index tables. They are rebuilt automatically on restore by the triggers
in the schema.

## Restore

To a new, empty D1 database (never over the live one without Ivan's OK):

```bash
cd site/workers/api
npx wrangler d1 create openature-restore
npx wrangler d1 execute openature-restore --remote --file migrations/0001_init.sql
gunzip -k /home/OS-GAIN/workspaces/openature/backups/d1/daily/openature-YYYY-MM-DD.sql.gz
npx wrangler d1 execute openature-restore --remote --file /home/OS-GAIN/workspaces/openature/backups/d1/daily/openature-YYYY-MM-DD.sql
```

Then point `database_id` in `wrangler.jsonc` at the restored database. Test it locally first with
`--local` instead of `--remote`.

The restore was tested on 7 Dec 2026: schema + data loaded into a fresh SQLite database brought back all rows, and
full-text search worked.

## Commands

```bash
db/backup/backup.sh            # back up now
db/backup/backup.sh install    # nightly cron entry
db/backup/backup.sh off        # remove it
```
