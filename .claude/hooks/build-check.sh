#!/usr/bin/env bash
# Stop hook: block ending a turn while `npm run build` is broken.
# Exit 2 + stderr feeds the build errors back to Claude, which must fix them.
set -uo pipefail

input=$(cat)
# Already continuing because of this hook: let the turn end (prevents loops).
if [ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

if output=$(npm run build 2>&1); then
  exit 0
fi

{
  echo "npm run build failed. Fix the build before ending the turn."
  echo "--- last 60 lines of build output ---"
  printf '%s\n' "$output" | tail -n 60
} >&2
exit 2
