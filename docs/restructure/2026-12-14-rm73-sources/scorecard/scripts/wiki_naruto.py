# The Naruto wiki's episode infobox (|chapters=) from the held dump (.sources/fandom/naruto, current pages, 2026-12-13),
# extracted to dl/; read as text only. Writes data/fandom_naruto.json: "series#episode" -> {chapters_raw, title, timestamp}
import sys, re, json
p, outp = sys.argv[1], sys.argv[2]
res = {}; title = ts = None; inbox = False; fields = {}
def flush():
    if fields.get('episode') and 'chapters' in fields:
        sh = fields.get('shippuden', '').strip().lower() == 'yes'; bo = fields.get('boruto anime', '').strip().lower() == 'yes'
        sid = 'boruto-naruto-next-generations' if bo else 'naruto-shippuden' if sh else 'naruto'
        try: ep = int(fields['episode'].strip())
        except ValueError: return
        k = f'{sid}#{ep}'
        res[k] = {'chapters_raw': fields['chapters'].strip(), 'title': title, 'revision_timestamp': ts, 'dupe': k in res}
with open(p, encoding='utf-8') as f:
    for line in f:
        if '<title>' in line:
            if inbox: flush()
            title = re.sub(r'.*<title>(.*)</title>.*', r'\1', line.strip()); inbox = False; fields = {}
        elif '<timestamp>' in line: ts = re.sub(r'.*<timestamp>(.*)</timestamp>.*', r'\1', line.strip())
        if '{{Infobox/Naruto/Episode' in line: inbox = True; fields = {}; continue
        if inbox:
            m = re.match(r'^\|\s*([^=|]+?)\s*=(.*)$', line.rstrip('\n'))
            if m: fields[m.group(1).lower()] = m.group(2)
            elif line.startswith('}}'): flush(); inbox = False
json.dump(res, open(outp, 'w'))
import collections
print(len(res), collections.Counter(k.split('#')[0] for k in res), 'dupes', sum(v['dupe'] for v in res.values()))
