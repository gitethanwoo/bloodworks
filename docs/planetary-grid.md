# Full engineering checks for the planetary stage

All 20 combinations in the [live preview](planetary-view.md) passed all ten check groups at **2.50 N·m input, 360° carrier travel and 0.020 mm surface error**. With other inputs at their defaults, `planetary.main` at `1c41a32` produced 4,808 findings and zero failures. Check a printed bearing seat first. The 0.020 mm error assumed for the gears exceeds the nominal radial interference at the seat.

## Results by sun tooth count and gear width

Each cell gives the **lowest tooth safety factor** and the number of passing findings in parentheses. The required factor is 2.50. In each case the largest tooth stress occurred with the load at the tip of a planet tooth. The input shaft was closer to its limit, with a factor of 2.89 throughout.

| Sun teeth | 12 mm | 14 mm | 16 mm | 18 mm | 20 mm |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 21 | 5.16 (226) | 6.02 (226) | 6.88 (256) | 7.74 (247) | 8.60 (250) |
| 24 | 5.90 (229) | 6.88 (226) | 7.86 (253) | 8.85 (247) | 9.83 (247) |
| 27 | 6.63 (226) | 7.74 (229) | 8.85 (253) | 9.95 (247) | 11.06 (247) |
| 30 | 7.37 (226) | 8.60 (226) | 9.83 (253) | 11.06 (247) | 12.29 (247) |

A 608 bearing is 7 mm wide. Allowing at least 1 mm of rim at either end gives one bearing per planet at 12 and 14 mm and two at larger widths. Including two main and two sun bearings gives 7 bearings in 43 parts or 10 in 46 parts. Finding counts vary with part count and the pairs that come within 2 mm during motion.

### Backlash and stress

The [motion checks](../app/planetary/turning.blood) use facet gaps to bound the minimum play over a full turn. The stop-to-stop test samples each of the six gear meshes over one tooth cycle and bounds the maximum for that cycle. The target is 0.080–0.200 mm. The last column gives the range of fine-to-coarse stress ratios over both gears and both load positions, against 0.950–1.050. These results were the same across all five widths at report precision.

| Sun teeth | Full-turn lower bound (mm) | Sampled stop-to-stop (mm) | Cycle upper bound (mm) | Fine / coarse |
| ---: | ---: | ---: | ---: | ---: |
| 21 | 0.148 | 0.150–0.169 | 0.188 | 1.000–1.007 |
| 24 | 0.149 | 0.151–0.168 | 0.189 | 0.999–1.003 |
| 27 | 0.149 | 0.151–0.171 | 0.195 | 0.999–1.001 |
| 30 | 0.150 | 0.152–0.170 | 0.196 | 1.000–1.001 |

## Independent predictions

Each planet has 18 teeth, so the ring has 36 more teeth than the sun. With module 2 mm and `Z` sun teeth the sun pitch radius is `Z` mm, the planet radius is 18 mm and the centre distance is `d = Z + 18` mm. A planet rolls against the fixed ring. Its outside contact point is stationary, so the planet turns backwards `d / 18` turns per carrier turn. Its inside point travels twice as fast as its centre, so the sun turns `2d / Z` turns. The ideal output torque is `2.5 × 2d / Z` N·m. Using 1.3 times average load and a 20° pressure angle predicts `3250 / (3 Z cos 20°)` N on the most loaded tooth. Turns below are relative to the housing per carrier revolution.

| Sun | Ring | Radius d (mm) | Sun turns | Planet turns | Output (N·m) | Tooth load (N) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 21 | 57 | 39 | 26/7 | −13/6 | 9.29 | 54.9 |
| 24 | 60 | 42 | 7/2 | −7/3 | 8.75 | 48.0 |
| 27 | 63 | 45 | 10/3 | −5/2 | 8.33 | 42.7 |
| 30 | 66 | 48 | 16/5 | −8/3 | 8.00 | 38.4 |

The [grid tests](../app/planetary/grid_tests.blood) solve the stage linkage every 45° from 0° through 360°. At carrier angle `θ` the centres are `(d cos α, d sin α)` for `α = θ, θ + 120°, θ + 240°`. Over 180 poses, planet and bearing centre errors stayed below 10⁻⁸ mm. The sines and cosines of the signed rotations matched to within 10⁻⁹. The reduction ratios matched to within 10⁻¹². Torque and tooth load matched at report precision.

The [STEP reader](../pkg/step/read.blood) reloaded all 896 part instances across the 20 assemblies, including 176 bearings. The checks covered the three seat axes, planet and bearing heights, common shaft and housing axes and lid height. Planet faces span `z = 18.5` to `18.5 + width` mm, with each bearing stack centred in that interval. The lid top is at `38.15 + width` mm. All checked coordinates matched within 10⁻⁸ mm. That is a numerical check on nominal geometry within Bloodworks. The reader used a 0.01 mm facet tolerance.

## What to check first

1. **Bearing seats.** The default STEP gives a 21.9825 mm planet bore for a nominal 22 mm bearing. The radial press of 0.00875 mm falls inside the modeled N7 range of 0.0035–0.0140 mm. A uniform ±0.020 mm bore radius error can give 0.01125 mm clearance or 0.02875 mm interference. The grid tests rebuild both extremes. Measure a printed seat and the intended bearing before adjusting the fit.
2. **Printer calibration.** A surface error `e` can thicken two teeth by `4e` together. Two axis errors plus 0.05 mm of radial pin freedom can shift the centres by `2e + 0.05`. At `e = 0.020` mm the linear estimate `0.16 − 4e − 2 tan(20°) (2e + 0.05)` leaves 0.0145 mm play. The [involute tolerance checks](../app/planetary/tolerances.blood) give 0.015 mm at the sun and 0.014 mm at the ring. Binding begins near 0.023 and 0.022 mm in the worst cases. Measure printed teeth and centre locations.
3. **Shaft strength.** The [shaft estimate](../app/planetary/strength.blood) uses the inscribed circle under the flat and assumes half the PETG-CF yield strength across layers. Verify that assumption before relying on the shaft factor.
4. **Load distribution and life.** The [tooth model](../pkg/teeth/teeth.blood) applies the fraction of the load carried by a 2 mm slice and leaves the planet rim unsupported. Real load sharing, bearing life, cyclic bending, heat and wear remain unverified. This run included no physical build or external CAD check.

## Reproduce

With Blood 0.0.25 and two threads per process, each release run took 8.6–11.4 minutes. We ran at most two at once. The loop below runs them sequentially from the repository root. Allow about 1 GiB for the 20 output folders. Each contained the assembly STEP, 16 part types in STEP, STL and 3MF, nine images, `report.txt` and `report.json`. Exit 0 requires all checks to pass.

```sh
export BLOOD_THREADS=2
unset BLOOD_DB
mkdir -p target
root=$(mktemp -d target/planetary-grid.XXXXXX)
nice -n 12 blood test --release -k 'planetary grid'
nice -n 12 blood build planetary.main --release -o "$root/planetary"
for z in 21 24 27 30; do
  for w in 12 14 16 18 20; do
    out="$root/$z-$w"
    code=0
    nice -n 12 "$root/planetary" "$out" --set "sun_teeth=$z" --set "width=$w" \
      --turn 360 --torque 2.5 --error 0.02 >"$out.log" 2>&1 || code=$?
    printf '%s exit %s\n' "$out" "$code"
    if test -s "$out/report.txt"; then
      grep '^FAIL' "$out/report.txt" || true
      tail -1 "$out/report.txt"
    else
      tail "$out.log"
    fi
  done
done
```

In the same shell, inspect the `seat wall` of planet 1 and all six planet bearings in the default assembly. The first planet’s axis should be at x = 42, y = 0 mm. The two bearings on that axis span 19.5–26.5 and 26.5–33.5 mm.

```sh
nice -n 12 blood build bw.main -o "$root/bw"
step="$root/24-16/planetary-stage.step"
nice -n 12 "$root/bw" inspect "$step" --part 'planet 1' --faces --all --json >"$root/planet.json"
nice -n 12 "$root/bw" inspect "$step" --part 'planet * bearing *' --faces --all --json >"$root/bearings.json"
```
