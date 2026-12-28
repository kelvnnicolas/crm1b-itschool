#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$(pg_config --bindir):$PATH"
tmp=$(mktemp -d)
export PGHOST="$tmp" PGDATABASE=postgres PGPORT=54916 PGUSER="$(id -un)"
trap 'pg_ctl -D "$tmp/pg" -m fast -w stop >/dev/null 2>&1 || true; rm -rf -- "$tmp"' EXIT
initdb -D "$tmp/pg" --locale=C -E UTF8 --auth-local=trust --auth-host=reject --no-sync >/dev/null
pg_ctl -D "$tmp/pg" -l "$tmp/log" -o "-c listen_addresses='' -k $tmp -p $PGPORT" -w start
run_sql() { psql -X -q -v ON_ERROR_STOP=1 -f "$1"; }
run_sql tests/bootstrap.sql
for migration in supabase/migrations/*.sql; do run_sql "$migration"; done
run_sql tests/verify.sql
createdb fresh
export PGDATABASE=fresh
psql -X -q -v ON_ERROR_STOP=1 -c 'create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;'
for migration in supabase/migrations/*.sql; do run_sql "$migration"; done
run_sql supabase/seed.sql
psql -X -q -v ON_ERROR_STOP=1 -c 'do $$ begin assert (select count(*) from leads)=8; assert (select count(*) from notes)=8; assert (select count(*) from tasks)=8; end $$;'
echo 'OK: clean install, upgrade, repeated seed, CRUD, isolation and totals.'
