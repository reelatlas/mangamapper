#!/bin/bash
# usage: fetch.sh <outname> <url> ; logs each request to scripts/requests.log
D=/private/tmp/claude-501/s/538199409266/scratchpad/rm58/O
sleep 2
code=$(curl -s -L -A "rm58-reader" -o "$D/downloads/$1" -w "%{http_code}" "$2")
echo "$(date -u +%FT%TZ) $code $1 $2" >> "$D/scripts/requests.log"
echo "$code $1"
