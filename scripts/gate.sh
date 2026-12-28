#!/bin/bash
# The full gate for one checkout: limits, types, lint, every test, and the work limits. At most two run at once on one machine,
# because tests hit their time limit when the cores are oversubscribed. The others wait their turn.
# Usage: scripts/gate.sh   Exits 0 only when everything passes.
cd "$(dirname "$0")/.." || exit 2
if [ "$GATE_SLOT" = "" ]; then
  while :; do
    for slot in 1 2; do
      GATE_SLOT=$slot /usr/bin/lockf -s -t 0 "/tmp/bloodworks-gate-$slot" "$PWD/scripts/gate.sh"
      code=$?
      [ $code -ne 75 ] && exit $code    # 75: the slot is taken
    done
    sleep 1
  done
fi
blood=~/.blood/bin/blood
unset BLOOD_DB
git config core.hooksPath scripts/hooks
scripts/guard.sh || { echo "gate: guard FAILED"; exit 1; }
log=$(mktemp)
fail() { echo "gate: $1 FAILED"; grep -A8 "rejected\|error\|warning\|fail cases\|timeout cases" "$log" | head -60; tail -1 "$log"; rm -f "$log"; exit 1; }
for step in check lint; do $blood $step > "$log" 2>&1 || fail $step; done
# Optimized, as people run it: seven times as fast, and overflow and bounds still trap. No test may take 10 s; most take 0.1 s.
$blood test --release --timeout 10 > "$log" 2>&1 || fail test
all=$(tail -1 "$log")
# A limit on steps counts only the thread that it is on, so these run once more on one thread.
BLOOD_THREADS=1 $blood test --release -k "work limit" > "$log" 2>&1 || fail "work limits"
grep -q "passed=0 " "$log" && fail "work limits: none found, "
echo "gate: ok: $all; work limits: $(tail -1 "$log")"; rm -f "$log"
