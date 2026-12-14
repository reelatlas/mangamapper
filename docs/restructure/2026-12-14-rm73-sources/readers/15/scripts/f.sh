#!/bin/bash
# usage: f.sh name url  -> saves pages/name, logs to sources.md
cd /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/pages
r=$(curl -sL -m 25 -o "$1" -w "%{http_code} %{size_download} %{url_effective}" "$2")
echo "$2 | $r | pages/$1" >> ../sources.md
echo "$1: $r"
