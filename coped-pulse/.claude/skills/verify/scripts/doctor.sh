#!/usr/bin/env bash
# Read-only: is the recorded run worth driving? Works for both surfaces.
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
STATE="$ROOT/.verify-run/state"
[[ -f "$STATE" ]] || { echo "FAIL no run recorded ($STATE); run launch.sh or launch-web.sh"; exit 1; }
# shellcheck disable=SC1090
source "$STATE"
ok=0
check() { if eval "$2" >/dev/null 2>&1; then echo "ok   $1"; else echo "FAIL $1"; ok=1; fi; }
echo "surface: $SURFACE"
check "chrome pid $CHROME_PID alive" "kill -0 $CHROME_PID"
check "vite pid $VITE_PID alive" "kill -0 $VITE_PID"
check "CDP answers on :$CDP_PORT" "curl -fsS http://127.0.0.1:$CDP_PORT/json/version"
check "evidence dir exists" "test -d '$EVIDENCE_DIR'"
if [[ "$SURFACE" == app ]]; then
  check "app on :$VITE_PORT is CoPED PULSE" "curl -fsS $APP_URL | grep -q 'CoPED PULSE'"
  check "demo mode on (VITE_DEMO_MODE=true)" "tr '\0' '\n' </proc/$VITE_PID/environ | grep -qx VITE_DEMO_MODE=true"
else
  check "php pid $PHP_PID alive" "kill -0 $PHP_PID"
  check "site answers /login on :$WEB_PORT" "curl -fsS ${APP_URL}login"
  check "public/hot points at our vite :$VITE_PORT" "grep -q :$VITE_PORT '$ROOT/public/hot'"
  check "php serves the throwaway DB" "tr '\0' '\n' </proc/$PHP_PID/environ | grep -qx 'DB_DATABASE=$DB_DATABASE'"
  check "seeded users exist" "$(dirname "$0")/db.sh 'select count(*) n from users' | grep -qv '\"n\": 0'"
fi
exit $ok
