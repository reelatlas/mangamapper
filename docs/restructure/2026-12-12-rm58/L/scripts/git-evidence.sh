# The commands that wrote data/env-history.txt and data/lovable-legacy.txt (run from the repo root; names and dates only).
git log --all --format='%h%x09%an%x09%ad%x09%s' --date=short -- .env
git show 0ee5051b:.env | cut -d= -f1
git show --name-status --format= 7ad7cc55 -- .env
git log --all --format='%H%x09%an%x09%ad' --date=short | awk -F'\t' '$2=="gpt-engineer-app[bot]" && $3>"2026-03-07"{print $1}' > data/bot-late.txt
git branch -a --contains "$(head -1 data/bot-late.txt)"
git log -1 --format='%h%x09%an%x09%ad%x09%s' --date=short origin/lovable-legacy
