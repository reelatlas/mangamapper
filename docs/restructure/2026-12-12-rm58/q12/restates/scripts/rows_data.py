# RM58 q12 restates: writes the data rows into rows.jsonl from the saved outputs (quotes are substrings of the saved lines).
import json,sys
P=sys.argv[1]; S=f'{P}/scripts/pairs.py'; T='data/pairs.txt'
lines=open(f'{P}/{T}').read().splitlines()
def find(pre):
    for l in lines:
        if l.startswith(pre): return l
    raise SystemExit('missing '+pre)
def q(line,*parts):
    for p in parts: assert p in line,(p,line)
    return ' ... '.join(parts)
R=[]
def row(i,claim,line,parts,src=S,saved=T,level='measured',check=None):
    R.append(dict(id=f'r-{i}',q=12,claim=claim,kind='data',source=src,line=None,quote=q(line,*parts),saved=saved,read_by=None,date='2026-12-12',level=level,check=check or 'Rerun python3 -I scripts/pairs.py on the saved data and read the line.'))
l=find('info type_rulings'); row(1,'The episode-type rulings (EPISODE_TYPE_OVERRIDES, 154 entries) parse to 902 ruled episodes on 84 series; one entry (tokyo-mew-mew) has a value form the parser did not read.',l,['entries=154 series=84 episodes=902',"unparsed=['tokyo-mew-mew']"])
l=find('info parse_check'); row(2,'Every one of the 902 parsed ruled episodes has a stored episode whose type equals the ruling (anime-only-canon stored as canon), so the parse matches what the writer applied.',l,['ruled_episodes_with_stored_row=902 stored_equals_ruling=902'])
l=find('pair type afl~afg coarse,afg_claims_only compared'); row(3,'Episode type, AFL against AFG on ruled episodes where AFG makes a claim (non-canon, or canon with chapters), 19 series, 15 numbering-shifted series left out: of 340 rows they agree on 56; 26 are shared mistakes (both say the same and the ruling differs), 161 only AFL wrong, 112 only AFG wrong, 30 both right.',l,['compared=340 series=19 agree=56 both_differ_from_settled=37 shared_mistakes=26 only_afl_wrong=161 only_afg_wrong=112 both_right=30'])
row(4,'Half of the 26 shared type mistakes are on one series (One Piece, 13), and 16 of 26 are both sites saying canon where the ruling says mixed.',l,['shared_by_series=one-piece:13','shared_kinds=canon->mixed:16'])
l=find('compared_by_series'); row(5,'Boruto supplies 193 of the 340 compared type rows, so the pooled figure leans on one series.',l,['compared_by_series boruto-naruto-next-generations:193'])
l=find('pair type afl~afg coarse,afg_claims_only,without_boruto'); row(6,'Without Boruto, 147 rows: 22 shared mistakes against 51 only-AFL and 40 only-AFG; 22 of AFL\'s 82 mistakes and 22 of AFG\'s 71 (about 27% and 31%) are shared.',l,['compared=147 agree=47 both_differ_from_settled=31 shared_mistakes=22 only_afl_wrong=51 only_afg_wrong=40 both_right=25'])
l=find('pair type afl~afg coarse(anime-only-canon=canon)'); row(7,"Counting every AFG row (its default canon included), 400 rows on 21 series: 59 shared mistakes against 161 only-AFL and 113 only-AFG.",l,['compared=400 series=21 agree=107 both_differ_from_settled=78 shared_mistakes=59 only_afl_wrong=161 only_afg_wrong=113'])
l=find('pair type afl~afg exact'); row(8,"Kept apart, AFL's anime-only-canon label never matches AFG (which has no such label), and the shared mistakes fall to 32 of 400.",l,['exact compared=400','shared_mistakes=32'])
l=find('pair chapter afg_chart~mu_pin'); row(9,'Chapter an episode ends on, AFG chart against the MU pin: 0 episodes where both stand beside a research anchor (2 where both stand with none).',l,['compared=0','(both present without a settled anchor=2)'])
l=find('pair chapter afg_chart~afg_continua'); row(10,'AFG chart against AFG continua (one site, two tables): 0 episodes with a research anchor beside both, 52 with both and no research anchor.',l,['compared=0','(both present without a settled anchor=52)'])
l=find('single chapter afg_chart~research'); row(11,'The AFG chart alone differs from the research anchor on 116 of 807 episodes where both exist (single-page, unshifted series).',l,['compared=807 wrong=116'])
l=find('notes research_anchors'); row(12,'Of the 4,819 research anchors (source manual), the notes name Fandom or a wiki on 4,186, Wikipedia on 2,291, AFG on 478, MAL 143, MU 62, listfist 57, AFL 27 (word match, an upper bound: "wiki" matches both).',l,['research_anchors=4819 with_note=4819 naming fandom:4186;wikipedia:2291;afg:478;mal:143;mu:62;listfist:57;afl:27'])
l=find('notes afg_chart_vs_research'); row(13,'Where the AFG chart and a research anchor meet, research that names AFG agrees with it 377 of 436 times (86%) and research that does not name AFG 314 of 371 (85%): naming AFG does not raise agreement.',l,['afg/agree:377;afg/differ:59;no-afg/agree:314;no-afg/differ:57'])
l=find('single type afl~ruling'); row(14,'Against the type rulings alone, staged AFL differs on 447 of 659 ruled episodes it covers.',l,['compared=659 wrong=447'])
l=find('single type afg~ruling'); row(15,'Staged AFG differs on 199 of 520 ruled episodes it covers.',l,['compared=520 wrong=199'])
rl=open(f'{P}/data/reasons.txt').read().strip()
row(16,'Of the 154 type ruling entries, 67 reasons name AFL, 53 name AFG, 33 name both, 29 use a word of disagreement (disagree, split, differ, conflict): the rulings were made where a source was in doubt, often where the two sites split, which under-samples rows where they agree and are both wrong.',rl,['entries=154 names_afl=67 names_afg=53 names_both=33 disagree_word=29'],src=f'{P}/scripts/reasons.py',saved='data/reasons.txt',level='reasoned',check='Rerun reasons.py; read a sample of the 29 reasons for whether the ruling was prompted by the split.')
with open(f'{P}/rows.jsonl','w') as f:
    for r in R: f.write(json.dumps(r)+'\n')
print(len(R),'rows')
