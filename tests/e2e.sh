#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54918
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test-publishable
if [[ "${REUSE_TEST_BUILD:-0}" != 1 ]]; then npm run build; fi
# Reuse the disposable cluster setup so the host database is never touched.
source tests/database.sh
export PGDATABASE=postgres
export PGRST_DB_URI="postgresql://rest_test@/postgres?host=$PGHOST&port=$PGPORT"
export PGRST_DB_SCHEMAS=public PGRST_DB_ANON_ROLE=anon
export PGRST_SERVER_HOST=127.0.0.1 PGRST_SERVER_PORT=54917
export PGRST_JWT_SECRET="$(openssl rand -hex 32)"
export CRM_TEST_PASSWORD="$(openssl rand -hex 16)" CRM_TEST_EMAIL=demo@example.test
children=()
cleanup(){
  for child in "${children[@]}"; do kill "$child" 2>/dev/null || true; done
  for child in "${children[@]}"; do wait "$child" 2>/dev/null || true; done
  pg_ctl -D "$tmp/pg" -m fast -w stop >/dev/null || true
  rm -rf -- "$tmp"
}
trap cleanup EXIT
postgrest & children+=("$!")
node tests/local-api.mjs & children+=("$!")
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 54919 & children+=("$!")
for port in 54917 54918 54919; do
  for i in {1..60}; do
    if curl --silent -o /dev/null "http://127.0.0.1:$port/"; then break; fi
    sleep 0.5
  done
  for child in "${children[@]}"; do kill -0 "$child"; done
done
npm run test:backend
node tests/browser.mjs
node tests/prototypes.mjs
