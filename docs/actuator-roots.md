# Compare actuator searches across bearings and housing screws

**With 6807 bearings, four housing screws and 8 mm output planets, the modeled actuator weighs 1,747.18 g.** This saves 29.76 g over the lightest six-screw choice. The [search](actuator-search.md) picked the lightest passing design in each of two grids. Both use 8 mm motor-side planets, a NEMA 17, printed PETG-CF, a 64× reduction, 15 N·m output torque and a 200 N radial load.

| Grid | Bearing and screw choices | Output widths | Formula trials | Quick builds | Full checks | Time |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 8 designs | 6807 or 6808, six screws | 7.5–9 mm | 8 | 6 | 1 | 272 s |
| 12 designs | 6807 or 6808, four or six screws | 8–9 mm | 8 | 4 | 1 | 244 s |

The first grid has two roots. The complete scan rejected both 7.5 mm designs because the ring at a pin notch has a bending safety factor of 2.47 against 2.50. The second grid has four roots. Above eight designs the heuristic kept just the lightest candidate by formula from each root. Its separate formula comparison covered all twelve. A formula comparison cannot catch assembly faults.

## Direct builds

Each cell sums the masses in a direct build's parts list in grams. A dash marks a point outside both grids. Both grids use the same six-screw builds where they overlap.

| Bearing | Housing screws | 7.5 mm | 8 mm | 8.5 mm | 9 mm |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6807 | 6 | 1768.31 failed | **1776.94** | 1785.55 | 1812.21 |
| 6808 | 6 | 1772.67 failed | 1781.69 | 1790.69 | 1816.18 |
| 6807 | 4 | — | **1747.18** | 1755.80 | 1782.41 |
| 6808 | 4 | — | 1751.93 | 1760.93 | 1786.38 |

The [parts list](../app/actuator/files.blood) rounds 39 group masses to 0.01 g each. The smallest adjacent gap among passing designs is 0.72 g, larger than the combined rounding allowance of 0.39 g. The output pins grow from 16 to 18 mm at 9 mm width. Four screws also change the encoder cap from four inserts to three, reducing the assembly from 100 to 92 solids.

## Why the lighter design was rejected

At `5bd3810` the twelve-point search tried the same four quick builds. The [assembly check](../app/actuator/order.blood) stopped each of the three cap inserts 5.700 mm short on both four-screw designs. It fell back to six screws at 1,776.94 g. Each of the six direct four-screw builds showed the same three failures.

The [independent path check](../app/actuator/root_tests.blood) sweeps a filled cylinder through each insert's approach and seat. The insert radius is 2.30 mm and the hole radius is 2.00 mm. With 0.31 mm of the allowed 0.40 mm radial overlap, a cylinder of radius 1.99 mm clears the real housing mesh by 0.009 mm. Previous inserts stay over 41 mm away. At 0.29 mm allowance a cylinder of radius 2.01 mm interferes with the housing by over 0.009 mm. Shifting any insert sideways by 0.15 mm still blocks it at the original allowance.

The faceted insert wall measures 0.782 mm. Removing 0.40 mm from each side would erase it. Offsetting the housing instead moved the hole rim past a vertex on its flat face and folded a triangle back across the entrance. [Insertion](../pkg/solid/check/checks_insertion.blood) now first checks the entire path against the untouched housing using 49% of the thin wall, about 0.383 mm per side. If blocked, it still tries the original housing offset. [Tests](../pkg/solid/check/checks_insertion_tests.blood) cover a tighter bore, a deep stop and uncertainty when both walls are thin.

All six four-screw builds now pass 452 quick findings. Their parts lists and STEP, STL and 3MF files are byte-identical to the rejected builds. The unedited and 6 / 11 mm six-screw controls kept identical assembly-order reports before and after the correction.

## What passed

The two selected assemblies matched their direct parameters, parts lists and STEP exports byte for byte. The six-screw winner passed 518 findings and the four-screw winner passed 505 before adding [three fixing checks](fixing-reactions.md#rechecking-the-complete-assemblies). Their full rechecks passed 521 and 508 respectively. The six-screw full report was identical before and after the correction. Both use the [corrected reactions](actuator-equilibrium.md), with pressure limited to the pin lengths and restraints limited to the insert lengths. The other twelve direct designs received quick checks only. This comparison covers these grids and uses the same CAD engine for both routes.

**Resolve local stress before fabrication.** The housing safety factors across layers are 4.30 for six screws and 4.02 for four. The fine to coarse mesh ratios are 0.988 and 1.000. Including [excluded nodes](actuator-peaks.md) gives 12.48 and 13.34 MPa, respectively. The corresponding factors of 2.08 and 1.95 fall below the 2.50 target. The [bearing fits](actuator-fit.md), motor, insert dimensions and purchased masses still need confirmation.

Restricting the four-root grid to 6.5–7.5 mm gave exit code 1 and zero builds. All twelve independent calculations failed the ring check. The nearest torque on a 0.05 N·m grid was 14.75 N·m. At 7.5 mm with 6807 bearings and four screws the direct calculation passed at 14.75 and failed at 14.80. This lower-load alternative has no full result.

## Repeat the comparison

Use fresh output folders. Exit code 1 is expected for both 7.5 mm direct builds. The quick checks omit strength, play and turn. The search includes them for each finalist it tests in full. These release runs used two threads, one job at a time, with a peak resident set of 6.43 GiB.

```sh
export BLOOD_THREADS=2
mkdir -p target
blood build actuator.main --release -o target/actuator
for b in 6807 6808
do
  for s in 6 4
  do
    for w in 7.5 8 8.5 9
    do
      if [ "$s" = 4 ] && [ "$w" = 7.5 ]; then continue; fi
      d=target/direct-$b-$s-$w
      code=0
      nice -n 15 target/actuator "$d" --set output_bearing="$b" --set housing_screws="$s" --set second_width="$w" --quick > "$d.log" 2>&1 || code=$?
      awk -v d="$d" -v c="$code" '/"mass":/ { g += $2 } END { printf "%.2f %s exit %d\n", g, d, c }' "$d/parts.json"
    done
  done
done | sort -n
base='ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6807..6808'
fixed='first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=6, mount=6, cap=4, flange=8'
nice -n 15 target/actuator target/two --goal "$base, housing_screws=6, first_width=8, second_width=7.5..9, $fixed"
nice -n 15 target/actuator target/four --goal "$base, housing_screws=4..6, first_width=8, second_width=8..9, $fixed"
cmp target/two/actuator.step target/direct-6807-6-8/actuator.step
cmp target/four/actuator.step target/direct-6807-4-8/actuator.step
# Negative control, expected exit 1
nice -n 15 target/actuator target/too-narrow --goal "$base, housing_screws=4..6, first_width=8, second_width=6.5..7.5, $fixed"
```
