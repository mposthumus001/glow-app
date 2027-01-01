#!/usr/bin/env bash
# PostgreSQL 17 with pgcrypto. No Supabase credentials or pre-existing database.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
root=$(mktemp -d)
export PGDATA="$root/data" PGHOST=127.0.0.1 PGPORT=56383 PGDATABASE=glow_rehearsal PGUSER=glow_fixture
unset PGSERVICE PGHOSTADDR PGPASSWORD PGOPTIONS
cleanup() {
  if [[ -f "$PGDATA/postmaster.pid" ]]; then
    pg_ctl -D "$PGDATA" stop -m fast >/dev/null || return
  fi
  rm -rf -- "$root"
}
trap cleanup EXIT
# Use a fresh password because some isolated runners lack Unix sockets.
openssl rand -hex 32 > "$root/password"
export PGPASSFILE="$root/pgpass"
printf '%s:%s:*:%s:%s\n' "$PGHOST" "$PGPORT" "$PGUSER" "$(cat "$root/password")" > "$PGPASSFILE"
initdb -D "$PGDATA" -U "$PGUSER" -A scram-sha-256 --pwfile="$root/password" --no-locale -E UTF8 >/dev/null
pg_ctl -D "$PGDATA" -o "-k '' -p $PGPORT -h $PGHOST -c wal_level=logical -c jit=off" -l "$root/db.log" start
export PGOPTIONS='-c client_min_messages=warning -c search_path=public,extensions'
sql() { psql -X -w -v ON_ERROR_STOP=1 -q "$@"; }
sql -d postgres -c 'create database glow_rehearsal'
sql <<'SQL'
create role anon;
create role authenticated;
create role service_role;
create role supabase_auth_admin;
create schema auth;
create schema extensions;
create extension pgcrypto schema extensions;
create schema storage;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create function auth.role() returns text language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.role',true),''),current_user) $$;
grant usage on schema auth,storage,extensions to authenticated,anon,service_role,supabase_auth_admin;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid primary key,bucket_id text, name text, owner uuid,owner_id text,metadata jsonb);
alter table storage.objects enable row level security;
create publication supabase_realtime;
SQL
for file in supabase/migrations/*.sql; do
  if [[ "$file" == *"/0023_"* ]]; then break; fi
  echo "Applying $file"
  sql -1 -f "$file" >/dev/null
done
for file in supabase/ops/{moments-verify-0018*,moments-verify-0020*,shared-family-verify-0021*,shared-family-verify-0022*}.sql; do
  sql -At -f "$file" > "$root/checks"
  if ! grep -E '^__SUMMARY__.*ALL PASS' "$root/checks"; then
    cat "$root/checks"
    exit 1
  fi
done
for file in supabase/migrations/*.sql; do
  if [[ ${file##*/} > 0022_zzzz ]]; then sql -1 -f "$file"; fi
done
sql -f supabase/tests/family-lifecycle.sql
