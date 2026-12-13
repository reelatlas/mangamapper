#!/bin/sh
# Saves the columns the labels page counts into <data dir>, read-only (RM58's q.mjs: GET only).
# Usage: sh pull.sh <data dir>      then: python3 -I ../build.py <data dir>
set -e
D="$1"; [ -n "$D" ] || { echo "usage: pull.sh <data dir>"; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../../.." && pwd)"
Q="$REPO/docs/restructure/2026-12-12-rm58/tools/q.mjs"
mkdir -p "$D"
q() { node --env-file="$REPO/.env.ingest" "$Q" "$@"; }
q "episodes?select=series_id,number,title,type,format,minted_by" --all --out "$D/episodes.jsonl"
q "episode_annotations?select=series_id,episode,kind,basis,origin" --all --out "$D/annotations.jsonl"
q "chapter_anchors?select=series_id,episode,source,continue_kind,continue_source" --all --out "$D/anchors.jsonl"
q "series?select=id,status,source_type,source_relation,mapping_mode,manga_status,visibility,permanence" --all --out "$D/series.jsonl"
q "series_components?select=series_id,kind" --all --out "$D/components.jsonl"
q "watch_order_entries?select=series_id,kind,standing,relation,origin" --all --out "$D/works.jsonl"
q "series_relations?select=kind" --all --out "$D/relations.jsonl"
q "episode_correspondence?select=alignment" --all --out "$D/correspondence.jsonl"
q "series_arcs?select=kind" --all --out "$D/arcs.jsonl"
q "volume_boundaries?select=source" --all --out "$D/boundaries.jsonl"
