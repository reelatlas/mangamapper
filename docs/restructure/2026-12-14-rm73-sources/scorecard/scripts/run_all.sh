#!/bin/bash
# Rebuilds rows.jsonl from data/ in order. No database read here (scripts/pull.sh did that).
D=/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D
rm -f $D/rows.jsonl
python3 -I $D/scripts/list_db.py $D > $D/data/log_list.txt
python3 -I $D/scripts/verdicts.py $D > $D/data/log_verdicts.txt
python3 -I $D/scripts/compare.py $D > $D/data/log_compare.txt
python3 -I $D/scripts/compare2.py $D > $D/data/log_compare2.txt
python3 -I $D/scripts/compare_fandom.py $D > $D/data/log_fandom.txt
python3 -I $D/scripts/extras.py $D > $D/data/log_extras.txt
wc -l $D/rows.jsonl
