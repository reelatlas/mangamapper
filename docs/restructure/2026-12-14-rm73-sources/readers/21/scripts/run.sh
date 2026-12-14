#!/bin/sh
# usage: run.sh queries/name  (reads name.rq, writes name.json); sleeps 3s after
q="$1"
curl -s -m 90 -X POST https://mediag.bunka.go.jp/sparql -H 'Accept: application/sparql-results+json' --data-urlencode query@"$q.rq" -o "$q.json" -w "%{http_code} %{time_total}s $q\n"
sleep 3
