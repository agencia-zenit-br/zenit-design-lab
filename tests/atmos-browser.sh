#!/usr/bin/env bash
set -euo pipefail
npm run dev -- --port 4174 --strictPort >/tmp/atmos-vite.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..30}; do
  if curl -fsS http://127.0.0.1:4174/tests/atmos-browser.html >/dev/null; then break; fi
  sleep 1
done
chrome="$(command -v google-chrome || command -v chromium || command -v chromium-browser)"
"$chrome" --headless --disable-gpu --no-sandbox --disable-dev-shm-usage --virtual-time-budget=12000 --dump-dom http://127.0.0.1:4174/tests/atmos-browser.html >/tmp/atmos-browser-result.html
cat /tmp/atmos-browser-result.html
grep -q '<pre id="result">ATMOS_BROWSER_PASS</pre>' /tmp/atmos-browser-result.html
