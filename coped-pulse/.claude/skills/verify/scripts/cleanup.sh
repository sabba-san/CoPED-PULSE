#!/usr/bin/env bash
# Stop only what launch.sh / launch-web.sh started. Keeps .verify-evidence/.
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
STATE="$ROOT/.verify-run/state"
[[ -f "$STATE" ]] || { echo "nothing recorded"; exit 0; }
# shellcheck disable=SC1090
source "$STATE"
PIDS=("$CHROME_PID" "$VITE_PID" "${PHP_PID:-}")
for pid in "${PIDS[@]}"; do
  [[ -n "$pid" ]] || continue
  # setsid made each a process-group leader: stop the whole group (esbuild, php workers, chrome helpers).
  kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
done
sleep 1
for pid in "${PIDS[@]}"; do [[ -n "$pid" ]] && kill -KILL -- "-$pid" 2>/dev/null; done
# Vite removes public/hot on a clean exit; remove it only if it is still ours.
[[ "$SURFACE" == web ]] && grep -q ":$VITE_PORT" "$ROOT/public/hot" 2>/dev/null && rm -f "$ROOT/public/hot"
[[ "$PROFILE_DIR" == */coped-verify-chrome.* ]] && rm -rf "$PROFILE_DIR"
[[ "${DATA_DIR:-}" == */coped-verify-web.* ]] && rm -rf "$DATA_DIR"
# Server logs are evidence too (why a launch failed, PHP errors): keep them.
cp "$ROOT"/.verify-run/*.log "$EVIDENCE_DIR"/ 2>/dev/null || true
rm -rf "$ROOT/.verify-run"
echo "cleaned; evidence kept in $EVIDENCE_DIR"
