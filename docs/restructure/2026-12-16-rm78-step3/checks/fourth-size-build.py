"""Apply the owner's size rule to the current readings and write readings/."""
import json
import os
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
CUR = os.path.join(BASE, 'current')
OUT = os.path.join(BASE, 'readings')

PA = 'partially_adapted'

# file -> episode -> list of (chapter, pages_from or 'any', new extent), and the size remark
CHANGES = {
    'attack-on-titan': {87: ([(123, 'any', PA)],
        "123 moved_scene -> partially_adapted, the entry's 'first half' (note: 'ch 123's relocated first half')")},
    'bleach-thousand-year-blood-war': {39: ([(647, 7, PA)],
        "647 moved_scene -> partially_adapted, pp.7-14 = 8 pages")},
    'bleach': {365: ([(470, 'any', PA)],
        "470 moved_scene -> partially_adapted, the note's 'the Ginjo-backstory bulk (p.6-16)' (bulk; 11 pages, the note's, not written as pages)")},
    'd-gray-man': {104: ([(169, 8, PA)],
        "169 moved_scene -> partially_adapted, p8-18 = 11 pages (the entry also says 'cold open'; the pages give the size; ep 105 holds 169 p1-7)")},
    'dragon-quest-the-adventure-of-dai.part-1': {39: ([(134, 'any', PA)],
        "134 moved_scene -> partially_adapted, the entry's 'remainder'")},
    'dragon-quest-the-adventure-of-dai.part-2': {
        85: ([(299, 'any', PA)],
             "299 moved_scene -> partially_adapted, the entry's 'the White Garden half'; 300 stays moved_scene ('partial' with no named half, 'Him's arrival' a scene; note: 'the opening of ch 300')"),
        87: ([(299, 'any', PA)],
             "299 moved_scene -> partially_adapted, the entry's 'remainder'"),
    },
    'golden-kamuy': {
        18: ([(75, 'any', PA), (76, 'any', PA)],
             "75 and 76 moved_scene -> partially_adapted, the entry's 'flashback bulk'"),
        19: ([(101, 10, PA), (103, 5, PA)],
             "101 moved_scene -> partially_adapted, p.10-18 = 9 pages; 103 moved_scene -> partially_adapted, p.5-15 = 11 pages; 108 (p.11-12, 2 pages) stays moved_scene"),
    },
    'hajime-no-ippo-the-fighting': {103: ([(504, 2, PA)],
        "504 moved_scene -> partially_adapted, p.2-16 = 15 pages; 418 (2 pages), 419 (4), 503 (4) stay moved_scene")},
    'heavens-lost-property': {5: ([(17, 'any', PA)],
        "17 moved_scene -> partially_adapted, the entry's 'island-survival half' (half the episode, a real size; whole or part of ch 17 not told, so partially_adapted; 'possibly' a hedge, in note)")},
    'hunter-x-hunter': {45: ([(83, 4, PA), (83, 16, PA)],
        "83 (both rows) moved_scene -> partially_adapted, p.4-11 + 16-18 = 11 pages")},
    'kenichi-the-mightiest-disciple': {61: ([(196, 'any', PA)],
        "196 moved_scene -> partially_adapted, the entry's 'first half'")},
    'kingdom.part-1': {1: ([(5, 13, PA)],
        "5 moved_scene -> partially_adapted, p.13-19 = 7 pages")},
    'komi-cant-communicate': {7: ([(47.5, 'any', PA)],
        "47.5 moved_scene -> partially_adapted, the entry's 'pool omake half'")},
    'my-hero-academia.part-1': {35: ([(66, 3, PA)],
        "66 moved_scene -> partially_adapted, p.3-10 = 8 pages; 61 (3 pages) and 67 (4) stay moved_scene")},
    'my-hero-academia.part-2': {126: ([(220, 1, PA)],
        "220 moved_scene -> partially_adapted, p.1-11 = 11 pages")},
    'oshi-no-ko': {33: ([(108, 1, PA)],
        "108 moved_scene -> partially_adapted, p.1-9 = 9 pages; 107 (p.15-18, 4 pages) stays moved_scene")},
    'rave-master': {
        1: ([(1, 6, PA), (1, 40, PA)],
            "1 (both rows) moved_scene -> partially_adapted, p6 + 40-44 = 6 pages"),
        2: ([(1, 66, PA)],
            "1 moved_scene -> partially_adapted, p66-73 = 8 pages; 8 (p20 sliver, 1 page) stays moved_scene"),
        4: ([(1, 25, PA), (1, 36, PA), (1, 44, PA)],
            "1 (three rows) moved_scene -> partially_adapted, p25 + 36 + 44-65 = 24 pages and the entry's 'bulk of ch 1'"),
    },
    'record-of-ragnarok': {
        13: ([(24, 1, PA)],
             "24 moved_scene -> partially_adapted, pp.1-26 = 26 pages of a chapter the note splits 'pp.1-26 (ep13) / pp.27-54 (ep14)', so not whole"),
        17: ([(32, 6, PA), (32, 30, PA), (33, 27, PA)],
             "32 (both rows) moved_scene -> partially_adapted, pp.6-8 + 30-32 = 6 pages; 33 moved_scene -> partially_adapted, pp.27-60 = 34 pages (note: 'the rest of both chapters is played in ep 19')"),
    },
    'rent-a-girlfriend': {49: ([(212, 11, PA)],
        "212 moved_scene -> partially_adapted, p.11-18 = 8 pages; 210 (p.15-18, 4 pages) stays moved_scene")},
}


def main():
    os.makedirs(OUT, exist_ok=True)
    changed_lists = 0
    changed_rows = 0
    for name in sorted(os.listdir(CUR)):
        if not name.endswith('.json'):
            continue
        key = name[:-5]
        data = json.load(open(os.path.join(CUR, name), encoding='utf-8'))
        plan = CHANGES.get(key, {})
        for lst in data['lists']:
            if lst['episode'] not in plan:
                continue
            targets, why = plan[lst['episode']]
            hit = 0
            for chap, pf, ext in targets:
                found = [r for r in lst['rows'] if r['chapter'] == chap and r['extent'] == 'moved_scene'
                         and (pf == 'any' or r['pages_from'] == pf)]
                if len(found) != 1:
                    sys.exit(f'{key} ep {lst["episode"]}: target {chap}/{pf} matched {len(found)}')
                found[0]['extent'] = ext
                hit += 1
            before = lst.get('remark')
            lst['remark'] = f'size: {why}. Before: {before if before else "(no remark)"}'
            changed_lists += 1
            changed_rows += hit
        with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write('\n')
    print(f'lists changed {changed_lists}, rows changed {changed_rows}')


if __name__ == '__main__':
    main()
