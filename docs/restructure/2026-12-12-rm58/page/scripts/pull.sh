#!/bin/sh
# Saves the rows the page is built from into <data dir>, read-only (RM58's q.mjs: GET only).
# Usage: sh pull.sh <data dir>      run from anywhere; then: python3 -I ../build.py <data dir>
set -e
D="$1"; [ -n "$D" ] || { echo "usage: pull.sh <data dir>"; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../../.." && pwd)"
Q="$REPO/docs/restructure/2026-12-12-rm58/tools/q.mjs"
IDS='naruto-shippuden,beelzebub,dr-stone'
mkdir -p "$D"
q() { node --env-file="$REPO/.env.ingest" "$Q" "$@"; }
q "series?select=id,title,status,manga_status,total_episodes,permanence&id=in.($IDS)" --out "$D/series.jsonl"
q "episodes?select=series_id,number,title,type&series_id=in.($IDS)&order=series_id,number" --all --out "$D/episodes.jsonl"
q "chapter_anchors?select=*&series_id=in.($IDS)&order=series_id,episode" --all --out "$D/anchors.jsonl"
q "ingest_afg_pages?select=slug,fetched_at,raw&slug=in.($IDS)" --out "$D/afg.jsonl"
(cd "$REPO" && npx tsx "$HERE/rulings.ts") > "$D/rulings.jsonl"
