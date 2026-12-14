"""Per-series break counts from the CSVs. usage: python3 -I summary.py naruto.csv kenichi.csv cobra.csv"""
import csv, sys, collections
for f in sys.argv[1:]:
    r = list(csv.DictReader(open(f)))
    c = collections.Counter()
    for x in r:
        fl = x['flags']
        for key, word in [('short extra', 'short extra (<=4 pp, unnumbered)'), ('side story', 'side story (700+N / gaiden)'),
                          ('special or side chapter', 'special or side chapter (title)'), ('record typo', 'printed-number typo'),
                          ('two chapters in one issue', 'two chapters in one issue'), ('printed ', 'printed number jumps (chapter missing from record)'),
                          ('title variant', 'title variant of the work name'), ('no chapter title', 'no chapter title'),
                          ('cover date runs backward', 'cover date out of order'), ('missing issue?', 'issue number skipped, >8 days (issue absent?)'),
                          ('combined issue?', 'issue number skipped, <=8 days (combined issue?)'), ('week off', 'week off (issue with contents, no entry)'),
                          ('issue in MADB with no contents', 'issue present with no contents')]:
            if key == 'printed ':
                if 'but count from previous printed gives' in fl:
                    c[word] += 1
            elif key in fl:
                c[word] += 1
    counted = sum(1 for x in r if x['ordinal'])
    print(f, 'entries', len(r), 'titled', sum(1 for x in r if x['chapter_title']), 'printed no.', sum(1 for x in r if x['printed_in_record']),
          'counted', counted, 'first', r[0]['magazine_issue'], r[0]['cover_date'], 'last', r[-1]['magazine_issue'], r[-1]['cover_date'],
          'BREAK rows', sum(1 for x in r if x['flag']))
    for k, v in c.most_common():
        print('   ', v, k)
