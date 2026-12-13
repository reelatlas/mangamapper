# Commits on main that changed each deployed bundle (supabase/functions/<name>/index.ts), by author name; run from the repo root.
for f in refresh-afg refresh-afl refresh-anilist refresh-discovery refresh-mu; do
  echo "bundle=$f commits_on_main=$(git log main --format=%h -- supabase/functions/$f/index.ts | wc -l | tr -d ' ') first=$(git log main --format=%ad --date=short -- supabase/functions/$f/index.ts | tail -1) authors=$(git log main --format=%an -- supabase/functions/$f/index.ts | sort -u | tr '\n' ',')"
done
