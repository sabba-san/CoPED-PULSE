#!/usr/bin/env bash
# Start the CoPED PULSE Laravel website against a throwaway SQLite DB (migrated + seeded),
# with a Vite dev server for current frontend code, plus an isolated headless Chrome.
# Writes .verify-run/state (SURFACE=web). The user's database/database.sqlite and public/build are never touched.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
RUN="$ROOT/.verify-run"
if [[ -f "$RUN/state" ]]; then echo "A run is already recorded in $RUN/state. Run cleanup.sh first." >&2; exit 1; fi
if [[ -f "$ROOT/public/hot" ]]; then
  echo "public/hot exists: another Vite dev server (yours?) is serving this site. Stop it first; two would fight over that file." >&2; exit 1
fi
mkdir -p "$RUN"
free_port() { node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'; }
WEB_PORT="$(free_port)"; VITE_PORT="$(free_port)"; CDP_PORT="$(free_port)"
DATA_DIR="$(mktemp -d "${TMPDIR:-/tmp}/coped-verify-web.XXXXXX")"
PROFILE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/coped-verify-chrome.XXXXXX")"
EVIDENCE_DIR="$ROOT/.verify-evidence/web-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$EVIDENCE_DIR"

# Real env vars beat .env (Laravel's dotenv is immutable), so these isolate the run.
export APP_ENV=local APP_DEBUG=true APP_URL="http://127.0.0.1:$WEB_PORT"
export DB_CONNECTION=sqlite DB_DATABASE="$DATA_DIR/verify.sqlite"
export SESSION_DRIVER=database CACHE_STORE=database QUEUE_CONNECTION=sync MAIL_MAILER=log
touch "$DB_DATABASE"
cd "$ROOT"
php artisan config:clear >/dev/null
php artisan migrate --seed --force >"$RUN/migrate.log" 2>&1 || { echo "migrate --seed failed; see $RUN/migrate.log" >&2; exit 1; }

# Wrapper config: same project config, but Vite's dep cache goes to the run's temp dir
# (node_modules/.vite/deps may be root-owned from an earlier sudo install).
cat >"$RUN/vite.verify.config.mjs" <<VCFG
import { mergeConfig } from 'vite';
import base from '$ROOT/vite.config.js';
export default mergeConfig(base, { root: '$ROOT', cacheDir: '$DATA_DIR/vite-cache' });
VCFG
setsid npx vite --config "$RUN/vite.verify.config.mjs" --port "$VITE_PORT" --strictPort --host 127.0.0.1 >"$RUN/vite.log" 2>&1 &
VITE_PID=$!
# php -S directly: `artisan serve` filters env vars and would drop DB_DATABASE.
# server.php resolves index.php from the working directory, so start it inside public/.
cd "$ROOT/public"
PHP_CLI_SERVER_WORKERS=4 setsid php -S "127.0.0.1:$WEB_PORT" -t . \
  "$ROOT/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php" >"$RUN/php.log" 2>&1 &
PHP_PID=$!
cd "$ROOT"
# Password manager + breach check off: seed accounts use "password", and Chrome's tab-modal
# "found in a data breach" dialog then swallows all mouse input in that tab, even after reloads.
mkdir -p "$PROFILE_DIR/Default"
echo '{"credentials_enable_service":false,"profile":{"password_manager_enabled":false,"password_manager_leak_detection":false}}' >"$PROFILE_DIR/Default/Preferences"
CHROME="${CHROME_BIN:-$(command -v google-chrome || command -v chromium)}"
setsid "$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --disable-features=PasswordManagerOnboarding,PasswordLeakDetection --password-store=basic \
  --user-data-dir="$PROFILE_DIR" --remote-debugging-port="$CDP_PORT" --window-size=1280,800 \
  about:blank >"$RUN/chrome.log" 2>&1 &
CHROME_PID=$!

cat >"$RUN/state" <<STATE
SURFACE=web
VIEWPORT=1280x800
PHP_PID=$PHP_PID
VITE_PID=$VITE_PID
CHROME_PID=$CHROME_PID
WEB_PORT=$WEB_PORT
VITE_PORT=$VITE_PORT
CDP_PORT=$CDP_PORT
DATA_DIR=$DATA_DIR
DB_DATABASE=$DB_DATABASE
PROFILE_DIR=$PROFILE_DIR
EVIDENCE_DIR=$EVIDENCE_DIR
APP_URL=http://127.0.0.1:$WEB_PORT/
STATE

ready_hot=no; ready_site=no; ready_cdp=no
for _ in $(seq 1 180); do
  grep -q ":$VITE_PORT" "$ROOT/public/hot" 2>/dev/null && ready_hot=yes
  # Capture first: `curl | grep -q` under pipefail fails at random (grep exits early, curl gets SIGPIPE).
  page="$(curl -fsS --max-time 10 "http://127.0.0.1:$WEB_PORT/login" 2>/dev/null || true)"
  [[ "$page" == *":$VITE_PORT/"* ]] && ready_site=yes
  curl -fsS --max-time 3 "http://127.0.0.1:$CDP_PORT/json/version" >/dev/null 2>&1 && ready_cdp=yes
  if [[ $ready_hot$ready_site$ready_cdp == yesyesyes ]]; then
    echo "READY site=http://127.0.0.1:$WEB_PORT/ vite=$VITE_PORT cdp=$CDP_PORT db=$DB_DATABASE evidence=$EVIDENCE_DIR"; exit 0
  fi
  sleep 0.5
done
echo "hot=$ready_hot site=$ready_site cdp=$ready_cdp" >&2
echo "Not ready after 90s; see $RUN/{php,vite,chrome,migrate}.log" >&2; exit 1
