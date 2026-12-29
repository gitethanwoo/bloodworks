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

## Six runs per resolution

**Keep the 3D wall change on hold.** These are 16-passage calculations of
the 189 mm cascade. Use the same compiled solver at `4083fc5` for all
six inputs of a study. The exact [commands and hashes](cascade-replay-inputs.csv)
identify the input bytes. The [cases](cascade-replay-studies.csv) and
[individual checks](cascade-replay-checks.csv) include failures. Repeating
the unshifted 256, 384 and 512 calculations with that build reproduced
the earlier fixed-probe JSON files byte for byte.

| Finest | Passed | CL | CD | Grid ΔCL | Grid ΔCD | Half CFL ΔCD | Shift ΔCD | Marker ΔCL |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 512 | 40/43 | 1.244247 | 0.016477 | 9.475% | 104.581% | 0.043% | 1.417% | 4.315% |

- N512 failed mesh lift (9.475% against 2.0%), mesh drag (104.581% against 5.0%), marker spacing lift (4.315% against 2.0%).

Grid changes compare N/2 with N. Each sensitivity uses the unshifted
fine-grid force as denominator. The marker trial changes spacing from
1.25 cells to one cell at the same grid. The phase trial moves the wall
by half a cell. A stable time-step comparison alone leaves both of
these spatial sensitivities untested.

For a replay of the 512-cell set, save the six output files named in
the manifest under `target/row`. Each command there starts with the
subcommand that follows `./target/bw`.

```sh
./target/bw cascade --replay target/row/n128.json target/row/n256.json \
    target/row/n512.json target/row/n512-half.json target/row/n512-phase.json \
    target/row/n512-spacing.json --json
```

Expect exit 1 with a study and failed checks. Input rejection is a separate
outcome. Use [the station comparison](cascade-fine.md#matched-results)
to inspect the pressure field and wake at the same physical points.
