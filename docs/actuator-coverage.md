# Recover a milled actuator after the first build fails

**The 9, 12 and 16 point grids now all recover a 2,018.75 g design.** The [current comparison](actuator-milling.md#full-recheck) includes 19 direct builds, both lighter alternatives and [464 findings](fixing-reactions.md#rechecking-the-complete-assemblies) on the winner.

This page records the earlier fallback and its limits. At `7184573` the [search](actuator-search.md) had already checked this design by formula. It dropped every root after the 8 mm motor-side planets led to a milling failure. Retaining one 8.5 mm alternative per root solved the nine-point case. The wider grid still missed the same design using the fallback alone.

## Independent picks

The task uses a NEMA 17, a 64× reduction, 15 N·m at the output and 200 N radial load. Both stages share an 84-tooth ring, module 0.8. The output planets are 8 mm wide. The housings are milled from 6061-T6 aluminium. The motor mount is 4 mm thick and the rear flange is 3 mm.

The nine-point grid uses 6807 bearings and four, six or eight screws. The twelve-point grid uses 6807 or 6808 bearings and four or six screws. Each root gets three motor-side planet widths. Six direct builds are common to both grids.

Choosing these dimensions by hand gives 15 passing calculations. Only the five 8 mm builds fail quick checks. The other ten pass all 408 findings with four screws, 420 with six or 428 with eight. Each table entry sums 34 rounded parts-list rows in grams.

| Bearing | Screws | 8 mm | 8.5 mm | 9 mm |
| --- | ---: | ---: | ---: | ---: |
| 6807 | 4 | 2018.30 failed | **2018.74** | 2019.18 |
| 6807 | 6 | 2036.47 failed | 2036.87 | 2037.26 |
| 6807 | 8 | 2047.04 failed | 2047.44 | 2047.85 |
| 6808 | 4 | 2007.27 failed | **2007.71** | 2008.15 |
| 6808 | 6 | 2025.43 failed | 2025.83 | 2026.22 |

In either grid the lightest two quick passes are 0.44 g apart. Rounding each group to 0.01 g can account for at most 2 × 34 × 0.005 g = 0.34 g of that difference. Direct picks bypass the search but use the same CAD and check implementations.

## What the search missed

The pocket beside a rib in the [rear housing](../app/actuator/housing.blood) extends from the rear end to the underside of the rear flange. Its depth is `−mount − rear_flange − rear_end`. The [layout](../app/actuator/layout.blood) moves the motor and rear end forward by each increase in the first width. Pocket depths are 78.1, 77.6 and 77.1 mm respectively. The widest cutter that fits the corners is 13 mm. The [milling rules](../app/actuator/making.blood) allow six diameters of depth, or 78 mm. The manufacturing finding suggests increasing the rear wall or flange. The task fixes both.

At `7184573` each root contributed one initial build. The nine-point grid tried six designs by formula and rejected three quick builds in 17 seconds. The twelve-point grid tried eight by formula and rejected four quick builds in 21 seconds. Both searches returned 1 with zero full checks. Each fresh output directory contained only the search reports.

The [formula search](../app/actuator/search.blood) now saves the lightest passing one-step neighbour it would otherwise discard from each initial nominee. It stores the axis and estimated mass. The [build queue](../app/actuator/goal.blood) tries a new suggested repair first. If a build cannot be made, or a quick or full failure yields no new repair, the neighbour can enter the same queue once. It must pass the same checks.

- At most 40 initial nominees can each contribute one fallback. Repaired and fallback candidates carry no further fallback. The existing limit of 80 quick attempts includes all of them.
- `by_formula` counts initial search trials. `alternatives_queued` counts reused trials only when queued. These use no additional formula calls. `repair_trials` and `repairs_cut_short` count extra repair work separately when present.
- `built` counts quick attempts and `fully_checked` counts completed full runs. `not_built` counts candidates waiting in the queue at exit. Only a complete, passing full run can set `met`. Look for it before relying on any output files.
- `all_by_formula` remains false on both grids. No extra alternatives are queued for a successful nominee or for a grid of at most eight points.

### Measured results

Both studies use two threads and the loads, restraints and acceptance limits at `7184573`. They compare search behaviour on this model. Recheck the [restraints and peak stresses](actuator-peaks.md) before applying the findings to a different model.

On the nine-point grid, the revised search reused three of its six formula trials. All three 8.5 mm candidates passed the quick checks. The first full check succeeded. The search returned 0 with `met=true`, `alternatives_queued=3`, `built=6` and `fully_checked=1`. It took 244 seconds with sampled peak resident memory of 4.74 GiB.

The separate `comparison` calculation covered all nine designs and passed all nine. It agreed with the initial search on a minimum estimate of 2,019.25 g. Neither formula result detects the milling failure.

The winner uses 6807 bearings and four screws. The search rounds the final model mass to 2,018.75 g. The rounded rows total 2,018.74 g. The STEP and parts list matched the direct build byte for byte. Fine-to-coarse stress ratios were 1.038 for the output carrier and 1.000 for the front housing. Including excluded nodes raises peak housing stress from 8.13 to 18.94 MPa and reduces the safety factor from 33.95 to 14.57. The [motor](actuator-motor.md), [fits](actuator-fit.md), material strengths and purchased masses still need confirmation.

This run exposed a reporting error. The formula predicted a 0.4 g saving at 8 mm, below the 0.5 g threshold for pursuing a lighter neighbour. The explanation treated the saving as zero and offered to remove that statement as a limit. A [regression](../app/actuator/coverage_tests.blood) repeats the calculation and milling check. The corrected report matches the exact rejected settings and identifies the quick-check failure. Only actual calculation failures enter the list of limits to relax.

On the twelve-point grid, the revised search made eight initial formula trials and four fallback nominations, with eight quick builds total. It tested the 6808, four-screw, 8.5 mm design in full. **460 of 461 findings passed.** The [front housing](../app/actuator/strength.blood) fine-to-coarse stress ratio was 1.161, outside 0.850–1.150. The reported safety factor was 32.86, or 14.08 including excluded nodes. Neither settles mesh convergence.

The first full report marked `complete=true`, `passed=false`. The STEP and parts list matched the direct build byte for byte. A resource guard stopped this run when the next candidate reached calculation, before a second full analysis. The two-thread run took 247 seconds with sampled peak resident memory of 4.54 GiB. That interrupted run has no final search verdict. The [subsequent full run](actuator-milling.md#full-recheck) finished both candidates. Its next candidate is the separately verified winner of the nine-point search.

### Limit of the original fallback

Start the twelve-point grid at 7.5 mm instead. All four 7.5 mm pockets measure 78.6 mm, so their builds fail. The four retained 8 mm alternatives also fail. In 41–42 seconds the sixteen-point search returned 1 with `by_formula=8`, `alternatives_queued=4`, `built=8`, `fully_checked=0`, `met=false` and no designs. **The verified 6807 four-screw design is two steps away.** The report warns that the search did not establish complete coverage. This failure left feasible designs untested. The [cutter-depth repair](actuator-milling.md#full-recheck) now recovers the 8.5 mm candidates.

As a separate control, specifying 60 N·m on the twelve-point grid yielded byte-identical search JSON and text before and after the change. No builds were needed.

## Repeat the test

Run in fresh output directories. Direct quick runs skip strength, play and turn. Exit code 1 is expected for each direct width of 8 mm.

```sh
export BLOOD_THREADS=2
mkdir -p target
blood build actuator.main --release -o target/actuator
for b in 6807 6808; do
  for s in 4 6 8; do
    if [ "$b" = 6808 ] && [ "$s" = 8 ]; then continue; fi
    for w in 8 8.5 9; do
      d=target/cover-$b-$s-$w
      code=0
      nice -n 15 target/actuator "$d" --quick --set housing=al6061_t6 \
        --set mount=4 --set rear_flange=3 --set second_width=8 \
        --set output_bearing="$b" --set housing_screws="$s" --set first_width="$w" \
        >"$d.log" 2>&1 || code=$?
      awk -v d="$d" -v c="$code" '/"mass":/ { g += $2 } END { printf "%s %.2f g exit %d\n", d, g, c }' "$d/parts.json"
    done
  done
done
goal='housing=al6061_t6, ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6807, housing_screws=4..8, first_width=8..9, second_width=8, first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=3, mount=4, cap=4, flange=8'
nice -n 15 target/actuator target/cover-search --goal "$goal"
cmp target/cover-search/parts.json target/cover-6807-4-8.5/parts.json
cmp target/cover-search/actuator.step target/cover-6807-4-8.5/actuator.step
```

For twelve points use `output_bearing=6807..6808, housing_screws=4..6`. For sixteen also change `first_width=8..9` to `first_width=7.5..9`. Use a fresh folder each time. A normal run can continue to other full checks after a failed candidate. To reproduce just the rejected full check, repeat the direct 6808 / 4 / 8.5 command without `--quick`.

The [shortlist tests](../app/actuator/coverage_tests.blood) exercise the milled solids, invalid neighbours, repair priority, duplicate suppression and final budget slot without running a full solve. Run `blood test --release -k 'actuator shortlist'`.
