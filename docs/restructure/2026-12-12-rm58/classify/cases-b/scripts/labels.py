import json, re
G = [json.loads(l) for l in open('groups.jsonl')]
L = [  # (words as written, regex, what it measures)
 ("sliver / SLIVER", r"sliver", "a source fragment too small to count toward the type (a page, a beat, a hook)"),
 ("significant / SIGNIFICANT", r"significant", "a source share that counts toward the type"),
 ("weightless / no weight / counts for nothing", r"weightless|no weight|counts for nothing|weight: nil|weight: none", "a part that counts for nothing in the standing (a recap, a sliver)"),
 ("story-carrying / carries", r"story-carrying|carries the whole|carry the whole", "whether a part carries the episode's own story"),
 ("substantial", r"substantial", "the size of a source share, said as enough to count"),
 ("half / first half / second half / back half", r"\bhalf\b", "a share of the runtime by halves"),
 ("a third of the episode", r"a third of the episode", "a share of the runtime by thirds"),
 ("~N minutes / ~N s / NmNNs", r"~\d+(-\d+)? (minutes|s\b)|\d+m\d+s|~\d+ of ~\d+ minutes|\d+ seconds", "runtime in minutes or seconds"),
 ("% of the body", r"% of the body", "runtime as a percent of the episode body"),
 ("remainder / the rest", r"remainder|the rest\b", "what is left once the source segments are taken out"),
 ("N pages / one page / page counts", r"\b(\d+|one|two|ONE)[- ]pages?\b|\d+ wordless prologue pages|\d+ manga pages", "how many manga pages a part is"),
 ("past the sliver line", r"past the sliver line", "a page count measured against the sliver threshold"),
 ("in full / the whole chapter", r"in full|the whole of ch|carries the whole episode", "a whole chapter adapted"),
 ("zero chapters / no page / no act, beat or page", r"zero (manga )?(chapters|pages)|no manga page|no page of|no act, beat or page|no segment of|no source pages|adapt no act", "an absence of source material"),
 ("closing scene / closing hook / cold open / bookend / opening", r"closing scene|closing hook|cold open|bookend|closes on|the closing", "where in the episode a part sits"),
 ("premise and spine / the episode's JOB", r"premise and spine|JOB|the episode's job", "the role a part plays in the episode's plot"),
 ("padding / padded", r"padding|padded", "studio material that pads a source beat"),
 ("framing / frame", r"framing|\bframe\b", "studio material around a source part"),
 ("recap / clip-show / montage", r"recap|clip-show|montage", "a part that retells or reshows earlier material"),
 ("duplicate / already animated / adapted properly later", r"duplicat|already animated|already carried|adapted properly|adapts it properly|already adapted", "material another episode adapts too"),
 ("sole adaptation / only adaptation / first-time / NO other episode", r"sole adaptation|only adaptation|first-time|NO other episode|FIRST-TIME|cited to this episode alone", "material only this episode adapts"),
 ("echo / loose_parallel", r"echo|loose_parallel", "a loose thread of the source with no adapted page"),
 ("a real share, not a sliver", r"a real share", "a share large enough to count"),
 ("a significant share of each episode", r"a significant share", "a share of the episode, no unit"),
]
rows = []
for words, rx, what in L:
    hits = []
    for g in G:
        texts = [g['decided_by'], g['source_weight_quote'] or '', g['story_quote'] or '']
        for p in g['parts']: texts += [p['measure_words'], p['quote']]
        if any(re.search(rx, t or '', re.I) for t in texts): hits.append(g)
    rows.append(dict(words=words, measures=what, count=len(hits),
        examples=[f"{g['case']} ep {','.join(str(e) for e in g['episodes'][:3])}{'…' if len(g['episodes'])>3 else ''}" for g in hits[:3]]))
rows.sort(key=lambda r: -r['count'])
with open('labels.jsonl', 'w') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
for r in rows: print(r['count'], r['words'], r['examples'])
