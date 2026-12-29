# Recheck six saved Cartesian cascade runs

Use `bw cascade --replay` to apply the [same 43 checks](cascade.md#when-to-trust-the-numerics) as a live contour or sharp-wall study. It reads six JSON field reports in order. The simulations can run one at a time. A failed check returns 1. Incompatible or incomplete reports return 4. Neither outcome is a validated fan prediction.

## Small example

Run these commands from the workspace root. This short study should **fail**. Two passages leave too little time for warm-up.

```sh
mkdir -p target/row
blood build bw.main --release -o ./target/bw
save_row() {
  name=$1
  shift
  ./target/bw cascade --field --json --set pitches=2 --set probes=16 "$@" > "target/row/$name.json"
}
save_row coarse  --set grid=16
save_row mid     --set grid=32
save_row fine    --set grid=64
save_row half    --set grid=64 --set cfl=0.175
save_row shift   --set grid=64 --set phase=0.5
save_row spacing --set grid=64 --set spacing=1
./target/bw cascade --replay target/row/coarse.json target/row/mid.json target/row/fine.json \
    target/row/half.json target/row/shift.json target/row/spacing.json --json
```

The JSON includes the cases and checks in the usual study format. Without `--json` the command prints failed checks and their limits. The [reader test](../app/bw/cascade_replay_tests.blood) compares all 43 values and verdicts with a fresh 64-cell study.

## Longer runs

For the [768-cell test](cascade-fine.md) use 192, 384 and 768 cells per pitch. Set 16 passages and 256 probes, except on the 192-cell grid where 192 is the maximum. Pass `--fine` only on the four individual 768-cell calculations. For the 512-cell test use 128, 256 and 512 cells, including 128 probes on the first grid.

- The solver, section, flow, duration and wall inputs come from the reports. Start with zero phase. For the final three runs on the finest grid change only the indicated setting. Halve the requested CFL, shift by half a cell, then change the marker spacing by a factor of 0.8 (or 1.25 if originally below 1.25). Each run starts from the baseline.
- Use either the default probe count on every grid or the same specified count capped at each grid size. The checks use forces and numerical diagnostics. [Field comparisons](cascade-field.md) require the same physical probes and time window. Discard the capped coarse field from that comparison.
- Use the same solver revision and build for the whole set. The [reader](../app/bw/fitted/cartesian.blood) checks coordinates, measured forces, mesh, time windows, wall counts and energy and momentum identities. It rejects duplicate keys at any depth and requires the inlet-relative momentum and work records. Each input must be a regular file of at most 1 MiB. Old reports without the diagnostics need a fresh run.
- The checks cannot authenticate a file or prove how a solver was compiled. Keep the command lines, revision and hashes with the inputs. A failed refinement test remains a failure even if a different mesh agrees with a measurement.
