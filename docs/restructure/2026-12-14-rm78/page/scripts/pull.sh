#!/bin/sh
# Saves what RM78's preview page reads into <data dir>, read-only (RM58's q.mjs: GET only), then today's reader's
# take on each entry (s2b/B's reader-touch.ts). Untested as of 2026-12-14: the page was built from s2b/B's pull.
# Usage: sh pull.sh <data dir>      then: npx tsx build.ts <data dir>
set -e
D="$1"; [ -n "$D" ] || { echo "usage: pull.sh <data dir>"; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../../.." && pwd)"
Q="$REPO/docs/restructure/2026-12-12-rm58/tools/q.mjs"
mkdir -p "$D"
q() { node --env-file="$REPO/.env.ingest" "$Q" "$@"; }
q "chapter_anchors?select=series_id,episode,volume,chapter,source,note,start_chapter,continue_chapter,chapters_adapted,continue_kind,continue_note,continue_source&order=series_id,episode" --all --out "$D/anchors.jsonl"
q "series?select=id,title,manga_start_chapter,total_chapters,latest_known_chapters,continue_from_chapter,max_adapted_chapter" --all --out "$D/series.jsonl"
q "episodes?select=series_id,number,type,title" --all --out "$D/episodes.jsonl"
q "episode_annotations?select=series_id,episode,kind,chapters,note,basis,origin" --all --out "$D/ann.jsonl"
(cd "$REPO" && npx tsx docs/restructure/2026-12-12-rm58/s2b/B/scripts/reader-touch.ts "$D/anchors.jsonl" "$D/entry-touch.jsonl" > /dev/null)
