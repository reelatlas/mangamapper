#!/bin/bash
F=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/scripts/f.sh
L="ninekon:app.ninekon.com mangapill:mangapill.com kawaii:www.mangakawaii.fr oriyami:oriyami.com mgeko:www.mgeko.cc justmanga:justmanga.cc mscroll:mangascroll.app mbay:manga-bay.biz"
for p in $L; do $F robots_${p%%:*} https://${p#*:}/robots.txt; done
sleep 2
for p in $L; do $F home_${p%%:*} https://${p#*:}/; done
