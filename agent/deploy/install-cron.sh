#!/bin/sh
# Installs (or replaces) the Mon + Thu schedule in gainclaude's crontab.
#   deploy/install-cron.sh dry   -> dry run: reads the live API, writes nothing (default until Ivan says go)
#   deploy/install-cron.sh mock  -> dry run against the in-process mock API
#   deploy/install-cron.sh live  -> real run: publishes through the agent API (only after Ivan's OK)
#   deploy/install-cron.sh off   -> removes the schedule
set -eu
MODE="${1:-dry}"
AGENT_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"  # real path, not the ~/claude-code symlink
case "$MODE" in
  dry)  ARGS="--dry-run" ;;
  mock) ARGS="--dry-run --mock" ;;
  live) ARGS="" ;;
  off)  ARGS="" ;;
  *) echo "usage: $0 dry|mock|live|off"; exit 2 ;;
esac
TAG="# openature-research-agent"
# Night in Bangkok: 02:00 Monday and Thursday Bangkok time (UTC+7) = 19:00 UTC on Sunday and Wednesday.
# The VPS clock is UTC.
LINE="0 19 * * 0,3 $AGENT_DIR/deploy/run.sh $ARGS $TAG"
CURRENT="$(crontab -l 2>/dev/null | grep -v "$TAG" || true)"
if [ "$MODE" = off ]; then
  printf '%s\n' "$CURRENT" | sed '/^$/d' | crontab -
  echo "schedule removed"
else
  { printf '%s\n' "$CURRENT" | sed '/^$/d'; echo "$LINE"; } | crontab -
  echo "installed: $LINE"
fi
