# prints changed_at and fetched_at of the named staged AFG pages (the file behind data/pages_changed.txt)
import json, sys
names=set(sys.argv[2:])
for l in open(sys.argv[1]):
    if l.startswith('{'):
        p=json.loads(l)
        if p['slug'] in names: print('page', p['slug'], 'changed_at', p['changed_at'], 'fetched_at', p['fetched_at'])
