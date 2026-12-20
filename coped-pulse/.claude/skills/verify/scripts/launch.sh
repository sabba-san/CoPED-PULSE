#!/usr/bin/env bash
# Start the CoPED PULSE app UI (android/web, demo mode) plus an isolated headless Chrome.
# Writes .verify-run/state at the repo root. Refuses to start if a run is already recorded.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
RUN="$ROOT/.verify-run"
if [[ -f "$RUN/state" ]]; then
  echo "A run is already recorded in $RUN/state. Run cleanup.sh first." >&2; exit 1
fi
mkdir -p "$RUN"
free_port() { node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'; }
VITE_PORT="$(free_port)"; CDP_PORT="$(free_port)"
PROFILE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/coped-verify-chrome.XXXXXX")"
EVIDENCE_DIR="$ROOT/.verify-evidence/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$EVIDENCE_DIR"

cd "$ROOT/android/web"
[[ -d node_modules ]] || npm install --no-audit --no-fund >/dev/null
VITE_DEMO_MODE=true setsid npx vite --port "$VITE_PORT" --strictPort --host 127.0.0.1 >"$RUN/vite.log" 2>&1 &
VITE_PID=$!

# Password manager + breach check off: seed accounts use "password", and Chrome's tab-modal
# "found in a data breach" dialog then swallows all mouse input in that tab, even after reloads.
mkdir -p "$PROFILE_DIR/Default"
echo '{"credentials_enable_service":false,"profile":{"password_manager_enabled":false,"password_manager_leak_detection":false}}' >"$PROFILE_DIR/Default/Preferences"
CHROME="${CHROME_BIN:-$(command -v google-chrome || command -v chromium)}"
setsid "$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --disable-features=PasswordManagerOnboarding,PasswordLeakDetection --password-store=basic \
  --user-data-dir="$PROFILE_DIR" --remote-debugging-port="$CDP_PORT" --window-size=412,915 \
  about:blank >"$RUN/chrome.log" 2>&1 &
CHROME_PID=$!

cat >"$RUN/state" <<STATE
SURFACE=app
VIEWPORT=412x915m
VITE_PID=$VITE_PID
VITE_PORT=$VITE_PORT
CHROME_PID=$CHROME_PID
CDP_PORT=$CDP_PORT
PROFILE_DIR=$PROFILE_DIR
EVIDENCE_DIR=$EVIDENCE_DIR
APP_URL=http://127.0.0.1:$VITE_PORT/
STATE

for _ in $(seq 1 60); do
  page="$(curl -fsS --max-time 10 "http://127.0.0.1:$VITE_PORT/" 2>/dev/null || true)" # not `curl | grep -q`: pipefail + SIGPIPE
  if [[ "$page" == *"CoPED PULSE"* ]] \
     && curl -fsS "http://127.0.0.1:$CDP_PORT/json/version" >/dev/null 2>&1; then
    echo "READY app=http://127.0.0.1:$VITE_PORT/ cdp=$CDP_PORT evidence=$EVIDENCE_DIR"; exit 0
  fi
  sleep 0.5
done
echo "Not ready after 30s; see $RUN/vite.log and $RUN/chrome.log" >&2; exit 1
