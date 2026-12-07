#!/bin/sh
# Nightly backup of the Openature D1 database to the VPS.
#
#   db/backup/backup.sh            export now
#   db/backup/backup.sh install    add the nightly cron entry (03:00 Bangkok = 20:00 UTC)
#   db/backup/backup.sh off        remove the cron entry
#
# D1 can't export a database that has FTS5 tables, so this exports the data only, table by table, and
# leaves out the search indexes. Restore = apply the schema (which recreates search and its triggers),
# then the data; search fills itself. See db/backup/README.md.
#
# Keeps 14 daily files plus the first backup of each month for 12 months.
set -eu
REPO="$(cd "$(dirname "$0")/../.." && pwd -P)"
OUT="${OPENATURE_BACKUP_DIR:-$(cd "$REPO/.." && pwd -P)/backups/d1}"
DB=openature
TAG="# openature-d1-backup"
export PATH="$HOME/.local/node/bin:/usr/local/bin:/usr/bin:/bin"

case "${1:-run}" in
  install)
    LINE="0 20 * * * $REPO/db/backup/backup.sh >>$OUT/backup.log 2>&1 $TAG"
    mkdir -p "$OUT"
    { crontab -l 2>/dev/null | grep -v "$TAG" | sed '/^$/d' || true; echo "$LINE"; } | crontab -
    echo "installed: $LINE"; exit 0 ;;
  off)
    { crontab -l 2>/dev/null | grep -v "$TAG" | sed '/^$/d' || true; } | crontab -
    echo "backup schedule removed"; exit 0 ;;
  run) ;;
  *) echo "usage: $0 [run|install|off]"; exit 2 ;;
esac

mkdir -p "$OUT/daily" "$OUT/monthly"
cd "$REPO/workers/api"
STAMP="$(date -u +%Y-%m-%d)"
TMP="$OUT/.partial-$STAMP.sql"
trap 'rm -f "$TMP"' EXIT

# Every real table, without the search index tables (they are rebuilt on restore) and D1's own tables.
TABLES="$(npx wrangler d1 execute "$DB" --remote --json --command \
  "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE '%_fts%' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations' ORDER BY name" \
  2>/dev/null | python3 -I -c 'import json,sys; print(" ".join(r["name"] for r in json.load(sys.stdin)[0]["results"]))')"
[ -n "$TABLES" ] || { echo "$(date -u +%FT%TZ) backup FAILED: could not list tables"; exit 1; }

ARGS=""
for t in $TABLES; do ARGS="$ARGS --table $t"; done
# shellcheck disable=SC2086
npx wrangler d1 export "$DB" --remote --no-schema $ARGS --output "$TMP" >/dev/null 2>&1 \
  || { echo "$(date -u +%FT%TZ) backup FAILED: wrangler d1 export"; exit 1; }
[ -s "$TMP" ] || { echo "$(date -u +%FT%TZ) backup FAILED: empty export"; exit 1; }

gzip -c "$TMP" > "$OUT/daily/$DB-$STAMP.sql.gz"
MONTH="$(date -u +%Y-%m)"
ls "$OUT/monthly/$DB-$MONTH"-* >/dev/null 2>&1 || cp "$OUT/daily/$DB-$STAMP.sql.gz" "$OUT/monthly/"

# Retention.
ls -1t "$OUT/daily/"*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
ls -1t "$OUT/monthly/"*.sql.gz 2>/dev/null | tail -n +13 | xargs -r rm -f

echo "$(date -u +%FT%TZ) backup ok: daily/$DB-$STAMP.sql.gz ($(wc -c < "$OUT/daily/$DB-$STAMP.sql.gz") bytes, $(echo $TABLES | wc -w) tables)"
