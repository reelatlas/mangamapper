"""save-report.py <transcript.jsonl> <out.md>: an agent's final message, written as its report (the verifier writes no
file of its own: the session keeps its words, word for word, without passing them through its own context)."""
import json, sys
last = None
for line in open(sys.argv[1], encoding='utf-8'):
    try:
        e = json.loads(line)
    except ValueError:
        continue
    m = e.get('message') or {}
    if e.get('type') == 'assistant' and isinstance(m.get('content'), list):
        text = ''.join(c.get('text', '') for c in m['content'] if c.get('type') == 'text').strip()
        if text:
            last = text
if not last:
    sys.exit(f'no final message in {sys.argv[1]}')
open(sys.argv[2], 'w', encoding='utf-8').write(last + '\n')
print(f'{sys.argv[2]}: {len(last)} characters')
