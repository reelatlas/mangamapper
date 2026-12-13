#!/bin/bash
# usage: get.sh name url [name url ...]  -- fetches each with the run's reader into PAD/downloads
P=/private/tmp/claude-501/s/012847902297/scratchpad/model/field; T=/Users/sean/Projects/mangamapper/docs/restructure/2026-12-12-rm58/tools
while [ $# -gt 1 ]; do n=$1; u=$2; shift 2
  r=$(node --env-file=/Users/sean/Projects/mangamapper/.env.ingest $T/fetch.mjs "$u" --out $P/downloads/$n 2>&1); echo "$n | $u | exit $? | $r" | tee -a $P/fetchlog.txt
done
