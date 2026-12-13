# Six verify notes beside sampled verdicts: which steps each shows (by its own words).
import re, sys
R = "/Users/sean/Projects/mangamapper/scripts/ingest/research/"
notes = ["batch22/verify/w3-rok.md", "batch22/verify/w2-dbs-6.md", "batch23/verify/w1-sailor-moon.md",
         "batch23/verify/w1-eyeshield.md", "batch24/verify/w1-ace.md", "batch24/verify/w2-rezero-s2.md"]
tests = {"different_model_named": r"Fable 5\.1", "recap_baseline_section": r"(?i)recap baseline",
         "grepped_quotes": r"(?i)grepped", "ran_validate": r"validate\.ts", "ran_scan": r"scan\.ts|R25",
         "read_db": r"(?i)\bDB\b|stored", "overall_sound_word": r"SOUND", "fix_or_correction": r"(?i)\bFIX\b|correction"}
tot = {k: 0 for k in tests}
for n in notes:
    t = open(R + n).read()
    hit = [k for k, rx in tests.items() if re.search(rx, t)]
    for k in hit: tot[k] += 1
    print(n, "|", ", ".join(hit))
for k, c in tot.items(): print(f"{k}: {c} of {len(notes)}")
