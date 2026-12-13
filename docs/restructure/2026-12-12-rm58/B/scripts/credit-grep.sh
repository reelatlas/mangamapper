#!/bin/sh
# Searches the site's source (src/) for any shown credit to a source. Run: sh credit-grep.sh > ../data/credit-grep.txt
cd /Users/sean/Projects/mangamapper || exit 1
for w in mangaupdates "manga updates" animefillerlist animefillerguide "anime filler" wikipedia "anilist.co" mangadex; do
  n=$(grep -rli "$w" src | grep -v '/integrations/supabase/types.ts' | wc -l | tr -d ' ')
  files=$(grep -rli "$w" src | tr '\n' ' ')
  echo "term=$w files_matching_excl_types=$n files=[$files]"
done
