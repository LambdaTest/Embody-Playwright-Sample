#!/usr/bin/env bash
# Run the tests and keep the results in results/<date-time>-<local|embody|cdp>/.
#   ./run.sh                          all tests, both projects
#   ./run.sh --project=desktop-chromium tests/02-tasks-add.spec.ts
#   EMBODY=1 ./run.sh                 on TestMu Embody cloud Chrome (needs LT_USERNAME, LT_ACCESS_KEY)
# Settings can also come from .env (see .env.example).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
[ -f .env ] && set -a && . ./.env && set +a
unset DEBUG # Playwright debug logs print request headers, access key included

LABEL=local
[ -n "${CDP_ENDPOINT:-}" ] && LABEL=cdp
[ "${EMBODY:-}" = "1" ] && LABEL=embody
export RESULTS_DIR="results/$(date +%Y-%m-%d-%H%M)-$LABEL"
mkdir -p "$RESULTS_DIR"

# Values to keep out of the output and the saved files.
export MASK_1="${CDP_ENDPOINT:-}" MASK_2="${LT_ACCESS_KEY:-}" MASK_3=""
if [ -n "${LT_USERNAME:-}" ] && [ -n "${LT_ACCESS_KEY:-}" ]; then
  MASK_3="$(printf '%s:%s' "$LT_USERNAME" "$LT_ACCESS_KEY" | base64 | tr -d '\n')"
fi
MASK='for my $k (qw(MASK_1 MASK_2 MASK_3)) { my $v = $ENV{$k} // ""; s/\Q$v\E/<hidden>/g if length $v }'

set +e
npx playwright test "$@" 2>&1 | perl -pe "$MASK" | tee "$RESULTS_DIR/run.log"
status=${PIPESTATUS[0]}
set -e

find "$RESULTS_DIR" -type f \( -name '*.json' -o -name '*.md' -o -name '*.log' -o -name '*.txt' \) -print0 \
  | xargs -0 perl -pi -e "$MASK"

node scripts/summarize.mjs "$RESULTS_DIR/report.json" > "$RESULTS_DIR/summary.md"
echo "Summary: $RESULTS_DIR/summary.md   HTML report: npx playwright show-report $RESULTS_DIR/html"
exit "$status"
