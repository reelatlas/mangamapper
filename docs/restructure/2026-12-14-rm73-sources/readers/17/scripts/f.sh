#!/bin/bash
# usage: f.sh host name url
B=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/17
out=$B/pages/$1__$2
r=$(curl -s -L -m 25 -o "$out" -w "%{http_code} %{size_download} %{url_effective}" "$3")
echo "$3 | $r | pages/$1__$2" >> $B/sources.md
echo "$1 $2 $r"
