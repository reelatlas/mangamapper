#!/bin/sh
# usage: get.sh URL OUTNAME ; plain curl default UA, 1s pause, logs status
sleep 1.1
D=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19
code=$(curl -sS -L --max-time 40 -o "$D/pages/$2" -w '%{http_code} %{size_download} %{url_effective}' "$1")
echo "$(date -u +%FT%TZ) $code $1 -> pages/$2" | tee -a "$D/pages/_fetchlog.txt"
