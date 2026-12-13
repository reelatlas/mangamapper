# counts each saved column's values and nulls, from the --all query outputs in data/
import json, sys, os, collections
D = '/private/tmp/claude-501/s/538199409266/scratchpad/rm58/A/data/'
skip_values = {'id','note','continue_chapter','start_chapter','chapters_adapted','volume','manga_anilist_id',
  'afl_slug','continue_from_chapter','max_adapted_chapter','latest_known_chapters','franchise_id','watch_position',
  'resolved_hash','resolved_at','base_series_id','deleted_at','source_page'}
tables = ['series','series_external_ids','related_work_external_ids','source_map','chapter_anchors','episode_annotations',
  'episodes','watch_order_entries','series_arcs','episode_correspondence','ingest_fractionals','volume_boundaries',
  'ingest_flags','ingest_runs','series_components','ingest_anilist_media','series_scopes','franchises','series_relations','series_ledger']
for t in tables:
    rows = [json.loads(l) for l in open(D + t + '.jsonl')]
    print(f'{t} rows={len(rows)}')
    for col in rows[0].keys():
        vals = [r[col] for r in rows]
        nulls = sum(v is None for v in vals)
        if col in skip_values:
            print(f'  {t}.{col} null={nulls} nonnull={len(vals)-nulls}')
        else:
            c = collections.Counter(str(v) for v in vals if v is not None)
            print(f'  {t}.{col} null={nulls} ' + ' '.join(f'{k}={v}' for k, v in c.most_common()))
