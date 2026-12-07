#!/bin/sh
# Cron wrapper for the Openature research agent (runs as gainclaude on the VPS).
#   deploy/run.sh [agent args...]     e.g. deploy/run.sh --dry-run --mock
set -eu
AGENT_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"  # real path, not the ~/claude-code symlink
export PATH="$HOME/.bun/bin:/usr/local/bin:/usr/bin:/bin"
mkdir -p "$AGENT_DIR/logs"
cd "$AGENT_DIR"
# Keep 60 days of logs and outbox files.
find "$AGENT_DIR/logs" "$AGENT_DIR/outbox" -type f -mtime +60 -delete 2>/dev/null || true
exec bun src/main.ts run --quiet "$@" >>"$AGENT_DIR/logs/cron.log" 2>&1
