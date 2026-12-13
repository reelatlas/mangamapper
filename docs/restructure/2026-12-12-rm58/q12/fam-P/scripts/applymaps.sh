# Count the research-batch apply scripts and which of P10/P16's named maps each declares.
cd /Users/sean/Projects/mangamapper
n=$(ls scripts/ingest/research/*/apply-*.ts | wc -l | tr -d ' ')
echo "apply scripts under research/: $n"
for m in HELD_FILES REPAIRS_APPROVED DELETIONS_APPROVED BOUNDARY_SEEDS CURATED_ZONE_ACK CURATED_ANNOTATIONS CURATED_CONTINUES dry-run; do
  c=$(grep -l -- "$m" scripts/ingest/research/*/apply-*.ts | wc -l | tr -d ' ')
  echo "scripts naming $m: $c"
done
echo "maps imported from lib/rulings in research apply scripts: $(grep -l "lib/rulings" scripts/ingest/research/*/apply-*.ts | wc -l | tr -d ' ')"
