#!/usr/bin/env bash
# Read-only SQL against the run's throwaway website DB (SURFACE=web). Prints JSON rows.
#   db.sh "select email, role from users"
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
# shellcheck disable=SC1091
source "$ROOT/.verify-run/state"
[[ "${SURFACE:-}" == web ]] || { echo "db.sh needs a website run (launch-web.sh)" >&2; exit 1; }
php -r '$db = new PDO("sqlite:" . $argv[1], null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$db->exec("PRAGMA query_only = ON");
echo json_encode($db->query($argv[2])->fetchAll(PDO::FETCH_ASSOC), JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES), "\n";' "$DB_DATABASE" "$1"
