#!/bin/bash
# usage: get.sh <name> <url>  -- curl default UA, 2.5s sleep after, logs status
D=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20
out="$D/pages/$1"
code=$(curl -s -L --max-time 25 -o "$out" -w '%{http_code} %{content_type} %{size_download}' "$2")
echo "$(date -u +%FT%TZ)	$2	$code	pages/$1" >> $D/scripts/fetchlog.tsv
echo "$1: $code"
sleep 2.5
