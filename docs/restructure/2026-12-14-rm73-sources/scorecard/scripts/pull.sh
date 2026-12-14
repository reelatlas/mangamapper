#!/bin/bash
cd /Users/sean/Projects/mangamapper
D=/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data
q() { node --env-file=.env.ingest docs/restructure/2026-12-12-rm58/tools/q.mjs "$1" --all --out "$D/$2"; }
q "chapter_anchors?select=*" chapter_anchors.jsonl
q "episodes?select=series_id,number,type,minted_by,title,air_date" episodes.jsonl
q "episode_annotations?select=*" episode_annotations.jsonl
q "volume_boundaries?select=*" volume_boundaries.jsonl
q "watch_order_entries?select=*" watch_order_entries.jsonl
q "series_arcs?select=*" series_arcs.jsonl
q "episode_correspondence?select=*" episode_correspondence.jsonl
q "ingest_fractionals?select=*" ingest_fractionals.jsonl
q "series_external_ids?select=*" series_external_ids.jsonl
q "related_work_external_ids?select=*" related_work_external_ids.jsonl
q "source_map?select=*" source_map.jsonl
q "ingest_flags?select=id,source,kind,status,series_key" ingest_flags.jsonl
q "ingest_runs?select=id,source,status,started_at" ingest_runs.jsonl
q "series?select=id,anilist_id,afl_slug,source_type,manga_status,manga_anilist_id,mapping_mode,source_relation,latest_known_chapters,total_chapters,visibility,permanence" series.jsonl
q "series_components?select=*" series_components.jsonl
