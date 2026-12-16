import json, os, copy

HERE = os.path.dirname(os.path.abspath(__file__))
P, S, R = (os.path.join(HERE, d) for d in ('packets', 'second', 'readings'))


def row(ch, read_from, extent='partially_adapted', pf=None, pt=None, note=None, reshown=False):
    return {"chapter": ch, "extent": extent, "pages_from": pf, "pages_to": pt, "reshown": reshown,
            "first_episode": None, "work": None, "volume": None, "note": note, "read_from": read_from}


def pre(from_ep, words, old):
    return 'neighbor note: ep %s, %s. Before: %s' % (from_ep, words, old or '(none)')


def set_rows(lst, ch, new_rows):
    """Replace every row of chapter ch with new_rows, at the first one's place."""
    out, done = [], False
    for r in lst['rows']:
        if r['chapter'] == ch:
            if not done:
                for n in new_rows:
                    if n['read_from'] is None:
                        n['read_from'] = r['read_from']
                out.extend(new_rows)
                done = True
        else:
            out.append(r)
    assert done, (lst['episode'], ch)
    lst['rows'] = out


def research(lst, question, remark):
    lst['outcome'] = 'needs_research'
    lst['rows'] = []
    lst['left_out'] = []
    lst['question'] = question
    lst['remark'] = remark


def edit(series, ep, l):
    old = l['remark']
    if series == 'a-certain-scientific-railgun' and ep == 40:
        research(l,
                 "does ep 40 adapt chapters 18-39 (the sentence: '18-39 (Sisters arc complete)') or only chapters 38-39 "
                 "(ep 39's note: 'Chs 38-39 belong to ep 40', ANB S16: 'This episode adapts original manga chapters 38 & 39 from volume 7'), "
                 "with 25-37 in eps 32-39?",
                 pre(39, "\"the Sisters retell zone for eps 32-39 spans ch 25 (tail) through ch 37 ... Chs 38-39 belong to ep 40 (... ANB S16: "
                     "'This episode adapts original manga chapters 38 & 39 from volume 7')\"; it contradicts the entry '18-39 (Sisters arc complete)', "
                     "so both are quoted and the list goes to research", old))
    elif series == 'ajin-demi-human' and ep == 13:
        research(l,
                 "is ep 13's share a compression of the village arc 22-24 (ep 12's note: 'The village-arc 22-24 compression belongs to ep 13'; "
                 "this episode's note: 'village arc compressed into S1 end'), or 22, 22.5 and only ch 23's opening beat "
                 "(the sentence: '23 (opening beat: the second-wave video)'), with 23-24 in ep 14 ('23, 24')?",
                 pre(12, "\"The village-arc 22-24 compression belongs to ep 13\"; it contradicts the entry '23 (opening beat: the second-wave video)' "
                     "and ep 14's '23, 24', so both are quoted and the list goes to research", old))
    elif series == 'dragon-ball-z' and ep == 18:
        set_rows(l, 210, [row(210, '210', pf=5, pt=9, note='ep 17 note: reverse index p.1-4 / p.5-9 / p.10-End')])
        l['remark'] = pre(17, "\"Kanzenshuu's ch-210 reverse index is eps 17/18/19 with disjoint ranges p.1-4 / p.5-9 / p.10-End\": "
                          "ep 18 holds 210 p.5-9", old)
    elif series == 'dragon-ball-z' and ep == 19:
        set_rows(l, 210, [row(210, '210-211', pf=10, pt=None, note='ep 17 note: p.10-End')])
        l['remark'] = pre(17, "\"Kanzenshuu's ch-210 reverse index is eps 17/18/19 with disjoint ranges p.1-4 / p.5-9 / p.10-End\": "
                          "ep 19 holds 210 from p.10", old)
    elif series == 'dragon-ball-z' and ep == 107:
        set_rows(l, 329, [row(329, '329', pf=1, pt=10, note='ep 118 note: ch 329 p.1-10 (adapted in ep 107)')])
        l['remark'] = pre(118, "\"since ch 329 p.1-10 (adapted in ep 107)\" and \"ep 107's segments are p.1-4 and p.5-10\": "
                          "ep 107 holds 329 p.1-10; ep 118 takes p.11-14", old)
    elif series == 'dragon-quest-the-adventure-of-dai' and ep == 41:
        set_rows(l, 146, [row(146, '146', note="ep 42 note: split across eps 41 and 42, '(partial)' on ep 41")])
        l['remark'] = pre(42, "\"chs 147 (ダイの剣) and 150 (暗黒の怒り) are each split across eps 41 and 42 (the fandom marks both '(partial)' on ep 41 ...)\" "
                          "(list space; printed = list − 1 from 123, so printed 146 and 149): 146 is partially_adapted here", old)
    elif series == 'd-gray-man' and ep == 99:
        set_rows(l, 143, [row(143, '143', extent='whole', reshown=True, note="ep 98 note: re-adapted properly in ep 99")])
        l['remark'] = pre(98, "\"chs 143-144 are re-adapted properly in ep 99\": 143, which ep 98's list holds bare, is re-shown here; "
                          "144 is not, since ep 98 held only 'a 1-page glimpse of ch 144' (a chapter adapted here of which a part was shown earlier)", old)
    elif series == 'my-hero-academia' and ep == 31:
        set_rows(l, 57, [row(57, '56-57', pf=1, pt=3, note="ep 28 note: Ch 57's remainder (p.1-3, 5-19) is ep 31"),
                         row(57, '56-57', pf=5, pt=19, note="ep 28 note: Ch 57's remainder (p.1-3, 5-19) is ep 31")])
        l['remark'] = pre(28, "\"Ch 57's remainder (p.1-3, 5-19) is ep 31\": two page stretches here", old)
    elif series == 'naruto-shippuden' and ep == 56:
        set_rows(l, 317, [row(317, None,
                              note='ep 112 note: the Konoha halves are in ep 56')])
        l['remark'] = pre(112, "\"Chs 317-318 are thread-partitioned ... the KONOHA halves are in ep 56 (leaf training, Asuma's chakra-blade lesson, "
                          "Tsunade's D-rank assignment) ... the AKATSUKI half is here [ep 112], and nowhere else\": 317 is partially_adapted here", old)
    elif series == 'one-piece' and ep == 94:
        set_rows(l, 157, [row(157, '157-158', pf=12, pt=17, note='ep 93 note: ch 157 p.12-17')])
        set_rows(l, 158, [row(158, '157-158', pf=4, pt=13, note='ep 93 note: ep 94 takes the middle (p.4-13)')])
        l['remark'] = pre(93, "\"ep 94 takes the middle (p.4-13) together with ch 157 p.12-17\" and \"ep 94 plays p.4-13\"; "
                          "157 sits just before START 158, the episode's own boundary", old)
    elif series == 'one-piece' and ep == 207:
        set_rows(l, 303, [row(303, '303-305', pf=4, pt=9, note='ep 203 note: ep 207 (p.4-9, 13)'),
                          row(303, '303-305', pf=13, pt=13, note='ep 203 note: ep 207 (p.4-9, 13)')])
        l['remark'] = pre(203, "\"Ch 303 is split across four episodes out of page order: ep 195 (p.2-3, 10-11, 14), ep 203 (p.16-18), "
                          "ep 207 (p.4-9, 13), ep 225 (p.19)\" (ep 195's note agrees: 'p.4-9, 13 (Doflamingo punishing Bellamy) go to ep 207')", old)
    elif series == 'one-piece' and ep == 208:
        set_rows(l, 305, [row(305, '305-306', pf=6, pt=19, note="ep 209 note: Episode 208 = Kapitel 305 (S. 6-19)")])
        set_rows(l, 306, [row(306, '305-306', pf=1, pt=16, note="ep 209 note: ep 208 adapts ch 306 p.1-16, the bulk")])
        l['remark'] = pre(209, "\"ep 208 adapts ch 306 p.1-16, the bulk\" and \"OPwiki ... 'Episode 208 = Kapitel 305 (S. 6-19), Kapitel 306 (S. 1-16)'\"", old)
    elif series == 'one-piece' and ep == 417:
        set_rows(l, 522, [row(522, '522-523', pf=15, pt=19, note='ep 418 note: ep 417 covers 522 p.15-19')])
        set_rows(l, 523, [row(523, '522-523', pf=2, pt=13, note='ep 418 note: ep 417 covers 523 p.2-13')])
        l['remark'] = pre(418, "\"ep 417 covers 522 p.15-19 + 523 p.2-13\"", old)
    elif series == 'saint-seiya-knights-of-the-zodiac' and ep == 25:
        set_rows(l, 24, [row(24, '23-24', note="ep 29 note: back half first aired in eps 29-30")])
        l['remark'] = pre(29, "\"eps 29-30 play ch 24's BACK HALF ... whose pages air here for the FIRST time although ch 24's number was "
                          "already ep 25's END\": ep 25 does not hold 24's back half, so 24 is partially_adapted here", old)
    else:
        return False
    return True


changed = []
os.makedirs(R, exist_ok=True)
for f in sorted(os.listdir(P)):
    pk = json.load(open(os.path.join(P, f)))
    sec = json.load(open(os.path.join(S, f)))
    by = {l['episode']: l for l in sec['lists']}
    series = pk['series_id']
    out = {"series_id": sec['series_id'], "lists": []}
    for pl in pk['lists']:
        l = copy.deepcopy(by[pl['episode']])
        assert l['sentence'] == pl['sentence']
        if edit(series, pl['episode'], l):
            changed.append((series, pl['episode']))
        out['lists'].append(l)
    json.dump(out, open(os.path.join(R, f), 'w'), ensure_ascii=False, indent=2)
print(len(changed), changed)
