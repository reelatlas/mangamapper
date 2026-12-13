"""SOURCE_NUMBERING_SHIFTS read from the frozen lib/rulings/numbering-shifts.ts, and translateEpisodeNumber (resolve.ts:141-148) in Python."""
import json, re

SRC = '/private/tmp/claude-501/s/222588466362/scratchpad/classify/frozen/scripts/ingest/lib/rulings/numbering-shifts.ts'
SH = {}
_cur = None
for _l in open(SRC, encoding='utf-8').read().split('\n'):
    _m = re.search(r"seriesId: '([^']+)'", _l)
    if _m: _cur = _m.group(1)
    _m = re.match(r"\s+value: (\{.*\}),\s*$", _l)
    if _m and _cur:
        SH[_cur] = json.loads(re.sub(r"(\w+):", r'"\1":', _m.group(1)).replace("'", '"')); _cur = None


def tr(sid, n, space):
    t = SH.get(sid)
    if not t or (t.get('spaces') and space not in t['spaces']): return n
    if n in t['drop']: return None
    r = t.get('resort')
    if r and r['from'] <= n <= r['to']: return None
    return n + sum(x['offset'] for x in t['shifts'] if n >= x['from'])
