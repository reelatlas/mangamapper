#!/bin/sh
# usage: scan.sh <ext dir relative to src root>
R=/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/pages/src_tar/extensions-source-b33ebd8cff0d5440163423af8fc7cec31258e18d
cd "$R" || exit 1
for f in $(find "$1" -name '*.kt' | sort); do
  echo "### $f ($(wc -l < $f) lines)"
  grep -n -E 'override (suspend )?fun (chapterList|pageList|getPageList|getChapterList|getMangaUpdate|imageRequest|imageUrl|fetchChapterList|fetchPageList|getMangaDetails)|GET\(|POST\(|client\.(get|post)|"/api|api\.|Referer|referer|[Tt]oken|[Ww]eb[Vv]iew|[Ss]ignature|decrypt|[Cc]ipher|[Hh]mac|sha256|md5|[Ii]nterceptor|baseUrl *=|apiUrl|cloudflare|[Cc]aptcha|turnstile|cookie' "$f" | head -${2:-60}
done
