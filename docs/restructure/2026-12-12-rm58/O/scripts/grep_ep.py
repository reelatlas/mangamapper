# usage: python3 -I grep_ep.py <wiki>... ; prints lines of each saved episode page that mention chapter/manga/filler/canon/original/adapt
import json, re, sys
D='/private/tmp/claude-501/s/538199409266/scratchpad/rm58/O/downloads/'
for w in sys.argv[1:]:
    t = json.load(open(D + w + '-ep.json'))['parse']['wikitext']['*']
    print('=====', w)
    for n, l in enumerate(t.split('\n'), 1):
        if re.search(r'chapter|manga|filler|canon|anime[- ]original|original|adapt|Category', l, re.I):
            print(n, l[:300])
