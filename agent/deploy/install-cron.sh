#!/bin/sh
# Installs (or replaces) the Mon + Thu schedule in gainclaude's crontab.
#   deploy/install-cron.sh dry   -> dry run: reads the live API, writes nothing (default until Ivan says go)
#   deploy/install-cron.sh mock  -> dry run against the in-process mock API
#   deploy/install-cron.sh live  -> real run: publishes through the agent API (only after Ivan's OK)
#   deploy/install-cron.sh off   -> removes the schedule
set -eu
MODE="${1:-dry}"
AGENT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
case "$MODE" in
  dry)  ARGS="--dry-run" ;;
  mock) ARGS="--dry-run --mock" ;;
  live) ARGS="" ;;
  off)  ARGS="" ;;
  *) echo "usage: $0 dry|mock|live|off"; exit 2 ;;
esac
TAG="# openature-research-agent"
# 02:15 UTC = 09:15 in Bangkok, Monday and Thursday.
LINE="15 2 * * 1,4 $AGENT_DIR/deploy/run.sh $ARGS $TAG"
CURRENT="$(crontab -l 2>/dev/null | grep -v "$TAG" || true)"
if [ "$MODE" = off ]; then
  printf '%s\n' "$CURRENT" | sed '/^$/d' | crontab -
  echo "schedule removed"
else
  { printf '%s\n' "$CURRENT" | sed '/^$/d'; echo "$LINE"; } | crontab -
  echo "installed: $LINE"
fi
