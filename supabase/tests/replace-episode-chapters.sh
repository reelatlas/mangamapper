#!/bin/sh
# RM99: and the cases of empty_episode_chapters (20261219200000), in empty-episode-chapters.sql, run after the others.
# RM101 (2026-12-20): both functions as 20261220100000 makes them again, story_weight among the row's columns; its
# cases are the last block of replace-episode-chapters.sql but one. RM78 step 4 (2026-12-20): both made again by
# 20261220200000, placement among the row's columns; its cases are the last block of each .sql.
# RM78 step 3: the cases of replace_episode_chapters (migration 20261216100000, replaced by 20261217100300 to carry a
# list's sources, RM96), and of replace_episode_chapters_read_from (20261217100200) and the table it writes
# (20261217100100, its `tells` nullable since 20261217100400; RM96), run BY HAND against a throwaway local
# Postgres this script makes in a temporary folder and removes, on a socket of its own with no TCP port. It never
# reaches a remote database: it reads no env file and takes no URL. It is not in the gate (the gate has no Postgres);
# run it after any change to the function, and before the migration is applied:
#   sh supabase/tests/replace-episode-chapters.sh
# It needs initdb, pg_ctl and psql on PATH, or PG_BIN set to their folder (Homebrew: /opt/homebrew/opt/postgresql@18/bin).
# It prints one line a case, "held: <case>" or "MISS: <case>", then the count, and exits nonzero on any MISS.
# PG_PORT sets the socket's port number (55439 by default), so two runs at once do not meet.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
bin=${PG_BIN:+$PG_BIN/}
# a short folder name: a Unix socket path is cut at about 100 characters
dir=$(mktemp -d "${TMPDIR:-/tmp}/rec.XXXXXX")
stop() { "${bin}pg_ctl" -D "$dir/data" stop -m fast >/dev/null 2>&1 || true; rm -rf "$dir"; }
trap stop EXIT
"${bin}initdb" -D "$dir/data" -U postgres --auth=trust >"$dir/initdb.txt" 2>&1
port=${PG_PORT:-55439}
"${bin}pg_ctl" -D "$dir/data" -o "-p $port -k $dir -c listen_addresses=''" -l "$dir/log.txt" -w start >/dev/null
psql_() { "${bin}psql" -h "$dir" -p "$port" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
# what Supabase gives a project before its migrations: the three roles, and execute on every new function granted to
# them by default (the migration has to take it back); the series table the episode_chapters key points at
psql_ -c "create role anon; create role authenticated; create role service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  create table public.series (id text primary key); insert into public.series values ('s'), ('t'), ('u');"
# every migration of the two tables and their functions, in order: the cases run against the newest function
psql_ -f "$root/supabase/migrations/20261215100000_episode_chapters.sql" -f "$root/supabase/migrations/20261216100000_replace_episode_chapters.sql" \
  -f "$root/supabase/migrations/20261217100000_episode_chapters_source_kind_thirteen.sql" -f "$root/supabase/migrations/20261217100100_episode_chapters_read_from.sql" \
  -f "$root/supabase/migrations/20261217100200_replace_episode_chapters_read_from.sql" -f "$root/supabase/migrations/20261217100300_replace_episode_chapters_with_read_from.sql" \
  -f "$root/supabase/migrations/20261217100400_episode_chapters_read_from_tells_nullable.sql" -f "$root/supabase/migrations/20261219200000_empty_episode_chapters.sql" \
  -f "$root/supabase/migrations/20261220100000_episode_chapters_story_weight.sql" -f "$root/supabase/migrations/20261220200000_episode_chapters_placement.sql"
psql_ -f "$here/replace-episode-chapters.sql" >"$dir/out.txt" 2>&1 || { cat "$dir/out.txt"; exit 1; }
psql_ -f "$here/empty-episode-chapters.sql" >>"$dir/out.txt" 2>&1 || { cat "$dir/out.txt"; exit 1; }
grep -oE '(held|MISS): .*' "$dir/out.txt"
held=$(grep -c 'held: ' "$dir/out.txt" || true)
miss=$(grep -c 'MISS: ' "$dir/out.txt" || true)
echo "$held cases held of $((held + miss)) run"
[ "$miss" -eq 0 ] && [ "$held" -gt 0 ]
