#!/bin/bash
# Checks the limits in app/guard on this checkout, in well under a second. Builds the checker first if its source is newer.
# Usage: scripts/guard.sh   Exits 1 with what is wrong on the error output.
cd "$(dirname "$0")/.." || exit 2
blood=~/.blood/bin/blood
if [ ! -x target/guard ] || [ -n "$(find app/guard -name '*.blood' ! -name '*_tests.blood' -newer target/guard)" ]; then
  mkdir -p target
  if ! $blood build guard.main --release -o target/guard.new > target/guard.log 2>&1; then
    cat target/guard.log >&2; exit 2
  fi
  mv target/guard.new target/guard
fi
exec target/guard .
