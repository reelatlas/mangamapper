# summary.json from columns.jsonl: columns by kind; null provenance/state/confidence among value kinds;
# tables with no provenance column
import json, collections
A = '/private/tmp/claude-501/s/538199409266/scratchpad/rm58/A/'
cols = [json.loads(l) for l in open(A + 'columns.jsonl')]
by_kind = collections.Counter(c['kind'] for c in cols)
value_kinds = ['copied', 'derived', 'researched', 'ruled', 'mixed']
nulls = {}
for k in value_kinds:
    sub = [c for c in cols if c['kind'] == k]
    nulls[k] = {'columns': len(sub),
                'source_in_null': sum(c['source_in'] is None for c in sub),
                'state_in_null': sum(c['state_in'] is None for c in sub),
                'confidence_in_null': sum(c['confidence_in'] is None for c in sub)}
allv = [c for c in cols if c['kind'] in value_kinds]
nulls['all_value_kinds'] = {'columns': len(allv), 'source_in_null': sum(c['source_in'] is None for c in allv),
    'state_in_null': sum(c['state_in'] is None for c in allv), 'confidence_in_null': sum(c['confidence_in'] is None for c in allv)}
mixed_untold = [f"{c['table']}.{c['column']}" for c in cols if c['kind'] == 'mixed' and c['told_apart_by'] is None]
tables = sorted({c['table'] for c in cols})
with_prov = {c['table'] for c in cols if c['kind'] == 'provenance'}
summary = {'columns': len(cols), 'tables': len(tables), 'by_kind': dict(by_kind.most_common()),
           'value_columns_with_null': nulls, 'mixed_with_no_told_apart_by': mixed_untold,
           'tables_without_provenance_column': [t for t in tables if t not in with_prov],
           'rows': ['a-1']}
json.dump(summary, open(A + 'summary.json', 'w'), ensure_ascii=False)
print(json.dumps(summary, ensure_ascii=False))
