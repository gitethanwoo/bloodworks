# Compare the actuator search on 16 and 24 designs

**The heuristic selected the lightest direct build in each grid.** Allowing narrower output planets saved 18.04 g in modeled mass. Both searches used revision `24b74ea` with [loaded pin spans](actuator-equilibrium.md), the printed housing, NEMA 17 motor, 64× reduction, 15 N·m torque and 200 N radial load. Each grid varies two widths in 0.5 mm steps within one [search root](actuator-search.md), beyond the eight-design cutoff for keeping every alternative.

| Search | Motor-side / output width | Model mass | Housing ratio | Carrier ratio | Findings | Wall time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 16-design control | 6 / 12 mm | 1,847.77 g | 0.990 | 1.018 | 518 passed | 250 s |
| 24 designs | 6 / 11 mm | 1,829.73 g | 0.991 | 1.006 | 518 passed | 254 s |

The ratios compare fine and coarse peak stress under [pressure loads](../app/actuator/strength.blood). The allowed range is 0.850–1.150. **Sharp-edge stress remains unresolved.** At 6 / 11 mm the front housing check uses 6.36 MPa across layers, a safety factor of 4.09. Including nodes near the held threads and pin grooves gives a fine-mesh peak of 12.33 MPa. Its safety factor is 2.11, below the 2.50 target. The 6 / 12 mm control also misses that target at 12.68 MPa and a factor of 2.05. Those peaks depend on the mesh. The design checks those regions by formula. Validate the local stresses before fabrication.

## 16-design control

The next two tables show the sum of each direct build's parts list in grams. Both axes are in mm.

| Motor-side width ↓ / Output width → | 12 | 12.5 | 13 | 13.5 |
| --- | ---: | ---: | ---: | ---: |
| 6 | **1847.78** | 1856.79 | 1900.59 | 1909.60 |
| 6.5 | 1848.82 | 1857.83 | 1901.63 | 1910.64 |
| 7 | 1849.88 | 1858.89 | 1902.69 | 1911.70 |
| 7.5 | 1887.57 | 1896.57 | 1938.52 | 1947.55 |

The [stock pin lengths](../app/actuator/layout.blood) explain the steps. Motor-side planet pins change from 14 to 16 mm at 7.5 mm width. Output pins change from 20 to 24 mm at 13 mm width. Either step also lets the [ring pins](../app/actuator/pieces.blood) grow from 24 to 28 mm. Widening the output from 12.5 to 13 mm adds 43.80 g in the first row and 41.95 g in the last, where the longer ring pins are already present.

## 24-design search

The second grid adds these eight designs to the 16 above. All 24 passed the 465 findings in a direct `--quick` run. These checks omit strength, play and turn.

| Motor-side width ↓ / Output width → | 11 | 11.5 |
| --- | ---: | ---: |
| 6 | **1829.74** | 1838.76 |
| 6.5 | 1830.77 | 1839.80 |
| 7 | 1831.83 | 1840.85 |
| 7.5 | 1869.53 | 1878.55 |

The smallest gap in mass order was 1.04 g in the control and 1.03 g in the larger grid. Each [parts list](../app/actuator/files.blood) rounds 39 groups to 0.01 g apiece. Even rounding both totals in opposite directions can change a gap by at most 0.39 g. The search rounds the [model mass](../app/actuator/mass.blood) once.

## What the heuristic checked

Each search evaluated three points by formula and sent one through quick and full checks. Its separate local comparison covered nine points by formula only. The direct quick builds on one thread took 236 seconds for the control plus 117 seconds for the eight additions. The two-thread release searches ran sequentially with peak resident memory of 6.17 GiB. Other studies shared the machine.

Each winner's parameters, parts list, assembly STEP and individual STEP, STL and 3MF files matched its direct build byte for byte. The change from the full bore to the loaded part of the bore preserved both sets of exports and the mass ranking. Each winner was lighter than every alternative in its grid, so only two full checks were needed. The [recheck with three additional fixing loads](fixing-reactions.md#rechecking-the-complete-assemblies) passed 521 findings for each winner. The remaining 22 designs received only quick results in this grid comparison. This comparison tests candidate selection using the same geometry, mass assumptions and engineering checks. Other grids can still yield a miss.

## Reproduce the comparison

From the repository root, use fresh output folders. The loop sets each width directly, with the other parameters at their defaults. It ranks the models by summing each parts list's group masses, which already include quantity. The optimizer runs separately.

```sh
export BLOOD_THREADS=2
mkdir -p target
blood build actuator.main --release -o target/actuator
(
  for a in 6 6.5 7 7.5
  do
    for b in 11 11.5 12 12.5 13 13.5
    do
      d="target/grid-$a-$b"
      nice -n 15 target/actuator "$d" --set first_width="$a" --set second_width="$b" --quick > "$d.log" || exit 1
      awk -v a="$a" -v b="$b" '/"mass":/ { g += $2 } END { printf "%.2f %.1f %.1f\n", g, a, b }' "$d/parts.json"
    done
  done
) > target/grid-masses.txt
awk '$3 >= 12' target/grid-masses.txt | sort -n
sort -n target/grid-masses.txt
base='ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6808, housing_screws=6, first_width=6..7.5'
fixed='first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=6, mount=6, cap=4, flange=8'
nice -n 15 target/actuator target/grid-search --goal "$base, second_width=12..13.5, $fixed"
nice -n 15 target/actuator target/grid-24-search --goal "$base, second_width=11..13.5, $fixed"
cmp target/grid-6-12/parts.json target/grid-search/parts.json
cmp target/grid-6-12/actuator.step target/grid-search/actuator.step
cmp target/grid-6-11/parts.json target/grid-24-search/parts.json
cmp target/grid-6-11/actuator.step target/grid-24-search/actuator.step
```
