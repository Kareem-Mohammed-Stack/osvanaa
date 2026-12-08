#!/bin/bash
# go.sh <handle> : build -> wait for sync -> QA. Prints concise result.
cd /Users/kareem/Desktop/Orca/Projects/osvanaa
K=~/.claude/shopify-landing-kit/scripts
H="$1"
S=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.landing-builder/progress.json')).products['$H'].suffix)")
LOG=$(ls .shopify/dev/*.jsonl | head -1)
python3 -c "
import json;p='.landing-builder/specs/$H.json';s=json.load(open(p))
if len(s['benefits'])>4:
    s['benefits']=s['benefits'][:4];json.dump(s,open(p,'w'),indent=2,ensure_ascii=False)
print('benefits:',[b[1] for b in s['benefits']])
"
BEFORE=$(grep -c "templates/product.$S.json" "$LOG")
node $K/build-template.js . .landing-builder/specs/$H.json || exit 1
node $K/progress.js . set "$H" built >/dev/null
for i in $(seq 1 60); do
  N=$(grep -c "templates/product.$S.json" "$LOG"); [ "$N" -gt "$BEFORE" ] && break; sleep 3
  [ $i = 20 ] && touch templates/product.$S.json
done
sleep 2
node $K/qa.js . "$H" "$S" 2>&1 | tail -25 > .landing-builder/last-qa.txt; cat .landing-builder/last-qa.txt
if grep -q '^PASS' .landing-builder/last-qa.txt; then
  NOTE=$(node -e "const j=require('./.landing-builder/qa/$H.json');console.log('desktop+mobile pass; variant switch '+(j.variantSwitch&&j.variantSwitch.changed)+'; ATC: '+String(j.atc).slice(0,80))")
  node $K/progress.js . set "$H" qa_passed "$NOTE" >/dev/null
  if [ "$2" = "--publish" ]; then node $K/publish.js . "$H" 2>&1 | grep -E "live theme|FAILED"; fi
fi
