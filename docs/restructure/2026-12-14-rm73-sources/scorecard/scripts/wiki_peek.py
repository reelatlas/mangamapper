import sys, re
p = sys.argv[1]; n = 0; title = None; buf = []
with open(p, encoding='utf-8') as f:
    for line in f:
        if '<title>' in line: title = re.sub(r'.*<title>(.*)</title>.*', r'\1', line.strip()); start = True; buf = []
        buf.append(line)
        if re.match(r'^\|\s*chapters\s*=', line):
            n += 1
            if n in (1, 300, 450):
                print('==', title); print(''.join(buf[-40:])[:1800])
