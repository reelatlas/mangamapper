#!/bin/bash
# usage: f.sh name url  -> saves pages/name, logs to sources.md
B=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/18
out=$(curl -sL -m 25 -o "$B/pages/$1" -w "%{http_code} %{size_download} %{url_effective}" "$2")
echo "- $2 -> $out (pages/$1)" >> $B/sources.md
echo "$1 $out"
