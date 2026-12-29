#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 22.5+ is required to run Offline Toolbox."
  exit 1
fi

echo "============================================================"
echo "  OFFLINE TOOLBOX  |  100% Local Survival Knowledge System"
echo "============================================================"
echo "  Starting local server on http://127.0.0.1:4173 ..."
echo "  Press Ctrl+C to shut down cleanly."
echo "============================================================"

export OFFLINE_TOOLBOX_OPEN=1
exec node server/index.mjs
