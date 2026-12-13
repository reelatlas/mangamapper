"""fam-G: of the AFL pages older than 8 days, how many are registered to a series (series_external_ids source afl)."""
import json, sys
old = set(open(sys.argv[1]).read().split('\n')[1].split(','))
reg = set()
for line in open(sys.argv[2]):
    if line.startswith('{'):
        reg.add(json.loads(line)['external_id'])
print('registered afl ids', len(reg))
print('old pages', len(old), 'old pages registered', len(old & reg))
print('registered:', ','.join(sorted(old & reg)))
