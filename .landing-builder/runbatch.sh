#!/bin/bash
cd /Users/kareem/Desktop/Orca/Projects/osvanaa
for h in $(cat .landing-builder/batch.txt); do .landing-builder/go.sh $h --publish 2>&1 | grep -E "^(PASS|FAIL|ERROR|live theme|  )|issue" | cut -c1-200; done
echo BATCHDONE
