# Milling advice for the actuator’s rear housing

**Increasing the motor-side planet width from 7.5 to 8.5 mm clears the deep rib cut in four search roots.** At `14475f9`, the [sixteen-point search](actuator-coverage.md) stopped after 7.5 and 8 mm. Its milling advice offered only the rear wall and flange, both fixed. The single fallback then ran out. The new advice lets the [existing repair queue](../app/actuator/goal.blood) reach 8.5 mm. The fallback and the 80-build limit remain unchanged.

## Which cut moves

The [rear housing](../app/actuator/housing.blood) has ribs around the encoder cap screws. Each full-height corner next to a rib runs from the rear end of the shell to the underside of the motor-side flange. For the [current layout](../app/actuator/layout.blood), the depth in millimetres is

```text
depth = span − first_width − mount − rear_flange
```

The span is 93.1 mm for the NEMA 17 and 64.1 mm for the 5010. Add the shaft reach, motor length, rear shaft length and 13.6 mm encoder stack. Subtract 2.5 mm because the first sun ends at `first_width + 2.5 mm` above the parting plane. This relation holds while the layout can be drawn. A longer stock pin changes the carrier position, but the motor face follows the end of the first sun, which tracks the planet width directly.

Each extra millimetre of first width moves the rear end forward by one millimetre. Each extra millimetre of mount thickness or rear flange thickness moves the other end of the cut back by one millimetre. Rear wall thickness changes the radius. On the 7.5 mm four-screw design with 6807 bearings, the milling check found the same 78.6 mm depth at both ends of the 1.5–6 mm rear wall range.

The 5 mm endmill setting is the minimum tool size. The 6.5 mm fillet admits a 13 mm cutter. The [milling check](../pkg/dfm/cnc.blood) uses six diameters of reach here, or 78 mm.

The [advice](../app/actuator/making.blood) applies to a `DeepPocket` finding on the milled rear housing. It checks the actual depth and midpoint against both ends of the cut. The measured point must lie on the axial cylindrical fillet that determines the cutter limit. That fillet must touch the shell and a cap screw rib named in the finding. No diagnostic text is parsed. Other pockets, holes, processes and uncertain matches retain their previous advice.

The suggestions give directions. For example, starting at a depth of 78.6 mm, increasing the first width and mount by 0.5 mm each works even when neither can grow by the whole 0.6 mm required. The search still enforces the requested ranges and checks the revised layout. With a 4 mm mount, the shaft limits the first width to 15.5 mm for the NEMA 17 or 11.5 mm for the 5010. Tests cover both limits, the jump from a 14 to a 16 mm pin, the 78 mm depth boundary and an unrelated pocket with the same depth and cutter limit.

## What changed in the search

The NEMA 17 task fixes the reduction at 64×, output torque at 15 N·m and radial load at 200 N. It uses 6061-T6 housings, a 4 mm mount, 3 mm rear flange and 8 mm output planets. Nine points combine 6807 bearings with four, six or eight screws and first widths 8, 8.5 or 9 mm. Sixteen points combine 6807 or 6808 bearings with four or six screws and first widths 7.5, 8, 8.5 or 9 mm.

| Grid | Initial formula trials | Additional repair trials | Fallbacks queued | Quick candidates in order by width |
| --- | ---: | ---: | ---: | --- |
| 9 at `14475f9` | 6 | 0 | 3 | Three at 8, three at 8.5 |
| 9 with new advice | 6 | 6 | 0 | Three at 8, three at 8.5 |
| 16 at `14475f9` | 8 | 0 | 4 | Four at 7.5, four at 8 |
| 16 with new advice | 8 | 16 | 0 | Four each at 7.5, 8 and 8.5 |

The [tests](../app/actuator/milling_tests.blood) run the formula search, check the modeled rear housing for milling and submit its findings to the repair queue. The [three-root check](../app/actuator/coverage_tests.blood) also retains the earlier advice as a separate fallback fixture. `by_formula` counts the initial search. `repair_trials` counts later evaluations, which can revisit an earlier setting. The report omits `alternatives_queued` when zero.

Fourteen independent direct quick builds covered all candidates in the two new rows. Every 7.5 and 8 mm build failed only the rib cut at 78.6 or 78.1 mm respectively. All five distinct 8.5 mm candidates passed at 77.6 mm. For four screws and 6807 bearings, the STEP and parts files at all three widths and both passing report files matched the versions from `e4b0c2a` byte for byte. Only the advice changed in the two failing reports.

Those quick builds omit strength, play and turn. Among the five quick passes, the lightest uses 6808 bearings and four screws. It failed [mesh convergence](actuator-coverage.md) on the model at `7184573`. A quick pass cannot establish a winner or clear the design for fabrication.

## Full recheck

All three release searches at `cd283fa` chose the same model and returned identical reports, parts lists and STEP files. The 12-choice case includes both bearings, four or six screws and widths from 8 to 9 mm. The 16-choice search reached all four candidates with 8.5 mm planets.

| Grid | Initial trials | Repair trials | Quick builds | Full analyses | Winner |
| --- | ---: | ---: | ---: | ---: | ---: |
| 9 | 6 | 6 | 6 | 1 | 2,018.75 g |
| 12 | 8 | 8 | 8 | 2 | 2,018.75 g |
| 16 | 8 | 16 | 12 | 2 | 2,018.75 g |

Of the four 8.5 mm candidates on the widest grid, two reached the full analysis. The 2,007.71 g design with 6808 bearings and four housing screws failed front housing mesh agreement at 1.161 against a limit of 1.150. A direct build reproduced that failure. The same family at 9 mm also failed at 1.161. The search had skipped that 2,008.15 g alternative. Both mesh failures remain in force.

The next candidate, with 6807 bearings, four screws and 8.5 mm planets, **met the modeled goal at 2,018.75 g**. All 464 checks passed. The complete report and STEP file matched the [previous nine-choice winner](actuator-coverage.md) byte for byte after adding the [three fixing checks](fixing-reactions.md). The search recorded 12 quick builds, 16 repair trials and two full evaluations. It did not certify a global minimum. The assumed motor rating, local restraint, material and assembly evidence still require review.

The [19 distinct direct builds](actuator-milling.csv) cover the union of the grids. Nine failed the cutter depth limit. Ten cleared the quick checks. Three of those received full checks, covering the winner and every potentially lighter option. The seven quick passes without a full check weighed at least 0.44 g more by summed parts rows. Rounding each of the 34 rows to the nearest 0.01 g could change a pairwise comparison by at most 0.34 g. This bounds the ranking on these grids. The CSV uses those row sums, so the winner shows 2,018.74 g there and 2,018.75 g in the search report.

To rerun, use the [16-point goal](actuator-coverage.md#repeat-the-test) without `--quick`. For the independent checks, use the four-screw, 6808 settings below with `w=8.5` and `w=9` and omit `--quick`. The quick loops below cover all 19 direct builds.

## Reproduce without full analyses

```sh
export BLOOD_THREADS=2
blood test --release -k 'actuator milling'
blood test --release -k 'actuator shortlist'
blood build actuator.main --release -o target/actuator
for b in 6807 6808; do
  for s in 4 6 8; do
    if [ "$b" = 6808 ] && [ "$s" = 8 ]; then continue; fi
    for w in 7.5 8 8.5 9; do
      if [ "$s" = 8 ] && [ "$w" = 7.5 ]; then continue; fi
      d=target/mill-$b-$s-$w
      code=0
      nice -n 15 target/actuator "$d" --quick --set housing=al6061_t6 \
        --set mount=4 --set rear_flange=3 --set second_width=8 \
        --set output_bearing="$b" --set housing_screws="$s" --set first_width="$w" \
        > "$d.log" 2>&1 || code=$?
      echo "$d exit $code"
      grep -E 'to mend it|findings,' "$d.log"
    done
  done
done
```
