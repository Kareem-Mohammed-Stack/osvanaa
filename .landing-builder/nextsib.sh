#!/bin/bash
cd /Users/kareem/Desktop/Orca/Projects/osvanaa
node -e "
const fs=require('fs');const R='/Users/kareem/Desktop/Orca/Projects/';
const pr=JSON.parse(fs.readFileSync('.landing-builder/progress.json')).products;
const todo=Object.entries(pr).filter(([h,v])=>v.status==='pending').map(([h])=>h);
const sib=h=>['kidoora','petovaa'].some(d=>fs.existsSync(R+d+'/.landing-builder/specs/'+h+'.json'));
fs.writeFileSync('.landing-builder/batch.txt',todo.filter(sib).slice(0,+process.argv[1]).join('\n'))" $1
for h in $(cat .landing-builder/batch.txt); do echo "=== $h"; node .landing-builder/prep.js $h | grep -vE "^(options|variants|vendor|metafields|SPEC|EXACT|FLAG risky words: none| - pl-| - default)" ; done
