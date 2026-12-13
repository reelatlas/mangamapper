# Record the command checks behind the fam-P rows (each line: what was counted, then the figure).
cd /Users/sean/Projects/mangamapper
echo "CLAUDE.md lines naming 'How steps 3': $(grep -c 'How steps 3' CLAUDE.md)"
echo "supabase/functions/_src files naming lib-hash or libHash: $(grep -lE 'lib-hash|libHash' supabase/functions/_src/*.ts | wc -l | tr -d ' ')"
echo "_src runner files: $(ls supabase/functions/_src/*.ts | wc -l | tr -d ' ')"
echo "system-census.ts lines naming 'enforcement' or 'deep': $(grep -cE 'enforcement|deep' scripts/restructure/system-census.ts)"
echo "system-census.ts lines naming 'idempot' or 'dry': $(grep -cE 'idempot|dry' scripts/restructure/system-census.ts)"
echo "CLAUDE.md gate line names system:census: $(grep -c 'system:census' CLAUDE.md)"
echo "CLAUDE.md gate line names unpaged-selects: $(grep -c 'unpaged' CLAUDE.md)"
echo "git hooks other than samples: $(ls .git/hooks | grep -vc sample)"
echo "census-2026-12-12.tsv rows naming verify: $(grep -c 'verify' docs/restructure/2026-12-12-rm58/checks/census-2026-12-12.tsv)"
echo "census-2026-12-12.tsv classes: $(tail -n +2 docs/restructure/2026-12-12-rm58/checks/census-2026-12-12.tsv | wc -l | tr -d ' ')"
echo "permanence.ts LOCKED entries (lines with a quoted slug key): $(grep -cE "^\s+'[a-z0-9-]+':" scripts/ingest/lib/rulings/permanence.ts)"
