#!/bin/sh
# Every reader of series.permanence / the LOCKED map, by search (no repo script run).
R=/Users/sean/Projects/mangamapper
cd $R || exit 1
echo "== whole-word permanence|LOCKED|isLocked in supabase/functions (edge bundles and _src)"
echo "count $(grep -rn -w -E 'permanence|LOCKED|isLocked' supabase/functions | wc -l | tr -d ' ')"
echo "== whole-word permanence|isLocked in src outside the generated types"
echo "count $(grep -rn -w -E 'permanence|isLocked' src | grep -v integrations/supabase/types.ts | wc -l | tr -d ' ')"
echo "== files naming isLocked under scripts src supabase"
grep -rln -w isLocked scripts src supabase
echo "== files importing lib/rulings/permanence or ./permanence"
grep -rln -E "rulings/permanence'|from './permanence'" scripts src supabase | grep -v /research/
echo "== permanence|locked in docs/rulings.md"
echo "count $(grep -c -i -E 'permanen|\blocked\b' docs/rulings.md)"
echo "== OPEN_CLASSES entries in audit-ui-truth.ts"
echo "count $(grep -E 'const OPEN_CLASSES' scripts/ingest/audit-ui-truth.ts | grep -o "'[a-z_]*'" | wc -l | tr -d ' ')"
