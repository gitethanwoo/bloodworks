# Check the actuator search against five builds

**11 mm is the lightest passing output planet width on this five-point grid.** The task fixes the reduction at 64×, the radial load at 200 N and output torque at 15 N·m. Both gear stages have a 12-tooth sun, 36-tooth planets and the same 84-tooth ring. All five widths share one search root.

## Direct builds and search result

Tests at `24b74ea` include the [corrected reaction moments and loaded pin spans](actuator-equilibrium.md). The earlier `1571040` analysis distributed pin pressure over the whole bore. Both select the same geometry. The [new fixing checks](fixing-reactions.md#rechecking-the-complete-assemblies) bring the full count to 521 at 11, 11.5 and 12 mm. At each width choose the parameters directly, independent of the search. The builds share the same geometry and analysis code. The front housing ratio compares the peak stress across printed layers on fine and coarse meshes. The acceptance interval is 0.850–1.150.

| Width | Direct parts list sum | Search mass | Output pins | Direct checks passed | Housing ratio |
| --- | ---: | ---: | ---: | --- | ---: |
| 11 mm | 1,870.57 g | 1,870.57 g | 20 mm | 518 full | 0.989 |
| 11.5 mm | 1,879.59 g | 1,879.59 g | 20 mm | 518 full | 0.989 |
| 12 mm | 1,888.61 g | 1,888.61 g | 20 mm | 518 full | 0.991 |
| 12.5 mm | 1,897.61 g | 1,897.63 g | 20 mm | 465 quick | Unmeasured |
| 13 mm | 1,939.56 g | 1,939.57 g | 24 mm | 465 quick | Unmeasured |

The [parts list](../app/actuator/files.blood) rounds 39 group masses to 0.01 g each. The search rounds only the final [model total](../app/actuator/mass.blood). The difference from summing the rounded rows can reach 39 × 0.005 = 0.195 g. The smallest separation between adjacent sums is 9 g, well above the combined 0.39 g allowance. The jump at 13 mm includes the next stocked pin and a heavier carrier.

The three-width and five-width searches each checked every point by formula and ran every quick build. Each full analysis stopped at its first passing design. The selected report, parts list and assembly STEP matched the direct 11 mm build byte for byte. The final two direct builds omitted strength, play and turn. Neither can beat 11 mm by mass. The [excluded edge stresses](actuator-search.md), motor and bearing data still require review.

| Search | Quick builds | Full checks | Wall time | Peak resident memory |
| --- | ---: | ---: | ---: | ---: |
| 11–12 mm | 3 | 1 | 253.59 s | 6.32 GiB |
| 11–13 mm | 5 | 1 | 261.48 s | 6.46 GiB |

These two-thread release runs include output time and exclude compilation. Other studies shared the host. The figures are indicative.

## Historical regression before the load correction

The following timings and rejections belong to the earlier support model. At 11 mm, 513 of 514 findings passed and the housing ratio reached 1.157. At 11.5 mm all 514 passed with a ratio of 1.139. The change to [bearing reactions](actuator-equilibrium.md) removed this specific rejection. The earlier case explains why retaining alternatives matters.

At `1c41a32` the five widths were just above the four-design cutoff. The search considered two designs by formula, retained only 11 mm and returned exit code 1 after its full check. The mesh failure offered no direction for a repair, and the other candidates had already been discarded. The direct 11 mm run reproduced the rejected report byte for byte.

The [grid check](../app/actuator/search.blood) now covers at most two batches of four designs. The bound counts all roots and all axes together. One batch suffices when at most four points pass the calculation. If a fifth survives, [the search](../app/actuator/goal.blood) finishes the second batch before relying on built masses. The 0.2% margin on formula estimates is empirical and cannot certify that an unbuilt design is heavier. Full checks stop at the first success in built mass order.

The revised search built all five widths, rejected 11 mm and selected 11.5 mm. Both full reports matched their respective direct runs byte for byte. The selected parts list also matched. The search returned exit code 0 with `met=true`, `all_by_formula=true`, `built=5` and `fully_checked=2`.

Moving the five-point range up by 0.5 mm put the winner first. The search still built five designs to compare masses but stopped after one full check. It returned the identical 11.5 mm report and parts list. These release runs used two threads, one run at a time. Wall time includes file output and excludes compilation.

| Search | Width range | Quick builds | Full checks | Wall time | Peak resident memory |
| --- | --- | ---: | ---: | ---: | ---: |
| Before | 11–13 mm | 1 | 1 | 227.51 s | 6.31 GiB |
| Revised | 11–13 mm | 5 | 2 | 523.76 s | 7.12 GiB |
| Revised, winner first | 11.5–13.5 mm | 5 | 1 | 277.34 s | 6.39 GiB |

At nine or more points the [larger search](actuator-search.md) can still miss an alternative. Its 80-build limit includes repairs. As a control, the nine combinations of `second_width=11..12` and `rear_wall=3.9..4.1` with `torque=60` produced identical `search.json` and `search.txt` files before and after the change. Both runs rejected the overload by formula.

## Reproduce the comparison

Run from the repository root with fresh output directories. The following commands use the same NEMA 17 motor, printed PETG-CF housing, 64× reduction and other source defaults. Only the output planet width varies.

```sh
export BLOOD_THREADS=2
blood build actuator.main --release -o target/actuator
goal='ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6808, housing_screws=6, first_width=8, second_width=11..13, first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=6, mount=6, cap=4, flange=8'
target/actuator target/width-search --goal "$goal"
```

For the winner-first run, change `second_width=11..13` to `second_width=11.5..13.5` and use a new output folder.

Choose the five widths by hand for the independent run. These commands bypass search, its estimates and the choice of candidates. The three full runs below currently return zero.

```sh
for width in 11 11.5 12
do
  target/actuator "target/width-$width" --set "second_width=$width"
done
for width in 12.5 13
do
  target/actuator "target/width-$width" --set "second_width=$width" --quick
done
```

Each directory contains its own `report.json` and `parts.json`. Check the parameters and failed findings, then total the masses of the part groups. Each line's `mass` includes the quantity.

```sh
for width in 11 11.5 12 12.5 13
do
  awk -v w="$width" '/"mass":/ { g += $2; n++ } END { printf "%.1f mm, %d rows, %.2f g\n", w, n, g }' "target/width-$width/parts.json"
done
```

[Shortlist tests](../app/actuator/enumeration_tests.blood) repeat the five builds and check the eight- and nine-point boundaries without running the slow analyses. Run them with `blood test --release -k 'actuator shortlist'`.
