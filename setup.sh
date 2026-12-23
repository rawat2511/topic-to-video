#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Node.js is missing. Install the LTS version from https://nodejs.org (or: brew install node) and run this again."; exit 1; }
exec node setup.mjs "$@"
