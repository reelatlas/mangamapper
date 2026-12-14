#!/bin/bash
# usage: f.sh name url  -> saves pages/name, logs to sources.md
B=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/12
out=$B/pages/$1
r=$(curl -sL -m 25 -o "$out" -w '%{http_code} %{size_download} %{url_effective}' "$2")
echo "$2 | $r | pages/$1" >> $B/sources.md
echo "$1: $r"
sleep 2
