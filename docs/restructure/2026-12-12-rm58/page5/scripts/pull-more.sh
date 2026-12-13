#!/bin/sh
# Saves what round 2 of this page counts beyond ../../page3/scripts/pull.sh, read-only (GET only).
# Usage: sh pull-more.sh <data dir>     (the same folder pull.sh filled)
set -e
D="$1"; [ -n "$D" ] || { echo "usage: pull-more.sh <data dir>"; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../../.." && pwd)"
Q="$REPO/docs/restructure/2026-12-12-rm58/tools/q.mjs"
q() { node --env-file="$REPO/.env.ingest" "$Q" "$@"; }
q "chapter_anchors?select=series_id,episode,start_chapter,chapter,continue_chapter,continue_kind,continue_source,continue_note,chapters_adapted,source" --all --out "$D/anchors-full.jsonl"
q "series?select=id,title,source_type,source_relation,mapping_mode,manga_status,status,total_chapters" --all --out "$D/series-full.jsonl"
q "episode_annotations?select=*&kind=in.(partial,graft,divergence,unverified)" --all --out "$D/notes-full.jsonl"
q "watch_order_entries?select=*" --all --out "$D/works-full.jsonl"
