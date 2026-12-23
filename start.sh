#!/bin/sh
cd "$(dirname "$0")" || exit 1
[ -x .venv/bin/python ] || { echo "Run ./setup.sh first."; exit 1; }
# On a Mac, this keeps the computer awake while the studio is open.
if command -v caffeinate >/dev/null 2>&1; then exec caffeinate -i node server.mjs --open; fi
exec node server.mjs --open
