# Ahmed body at 25° and 35°

The large change in drag with grid spacing came from a jet at a cut edge. At 25°, drag now varies by less than 1% across four combinations of surface and volume spacing. **Both grids still give the wrong order of drag.** Do not use this calculation to choose between the two shapes.

## Same geometry, different grids

The [body](../app/wind/ahmed.blood) measures 1044 × 389 × 288 mm, 50 mm above a stationary floor. The slant is 222 mm long. Air enters along +x at 40 m/s, with density 1.2 kg/m³ and kinematic viscosity 1.5 × 10⁻⁵ m²/s. This gives Re based on height of 768,000 and a dynamic pressure of 960 Pa. We use Spalart–Allmaras, mirror at y = 0, omit the four supports and use a large slip-sided tunnel. The experimental section was open on three sides. The two grids have 2.04 and 1.02 mm cubes at the surface before cutting.

| Slant | Detail | Cells | Old Cd | New Cd | Comparison band | Lift coefficient | Rounds |
|---|---|---:|---:|---:|---:|---:|---:|
| 25° | 7 | 651,874 | 0.3103* | 0.2890 | 0.285–0.300 | 0.3221 | 295 |
| 25° | 8 | 3,199,781 | 0.2295 | 0.2879 | 0.285–0.300 | 0.3219 | 720 |
| 35° | 7 | 659,321 | 0.2640 | 0.2984 | 0.257–0.279 | 0.2190 | 645 |
| 35° | 8 | 3,251,688 | 0.3041 | 0.2994 | 0.257–0.279 | 0.1555 | 1,590 |

\* The old coarse 25° run was still swinging at the limit of 1,000 rounds. The old numbers come from the solver at `0181e91` with observation code added. All four new runs passed the force check with feedback off. Two spacings show sensitivity to refinement. Estimating the order of convergence requires more grids. At 35° the coarse result has moved **out** of the comparison band, and the change in lift with refinement is still large.

The bands are the project's existing comparison ranges. They span different experiments. A useful single reference is [Meile et al., figure 4](https://akademiabaru.com/submit/index.php/cfdl/article/download/3333/2364#page=5). At 40 m/s and zero yaw they measured Cd of 0.299 and 0.279 and lift coefficients of 0.345 and 0.004, respectively. They subtracted the measured support forces. The supports still affected the flow. Against that pair our fine-grid drag misses by −3.7% and +7.3%. The drop in lift at 35° is much too small.

For the component split, [Kapadia et al., tables 1 and 2](https://faculty.eng.ufl.edu/aprg/wp-content/uploads/sites/729/2022/11/ahmed-dles.pdf#page=6) report 0.298 and 0.257 for [Ahmed et al.](https://doi.org/10.4271/840300). [Gant, chapter 7](https://www.gant.org.uk/research/THESIS/ahmed.pdf#page=11) discusses the interpolated 25° data and the differences between experiments. Breaking the force down by surface reveals errors that cancel in the total.

| Slant, detail or reference | Front pressure | Slant pressure | Vertical rear pressure | All skin friction | Cd |
|---|---:|---:|---:|---:|---:|
| 25°, 7 | 0.0037 | 0.1346 | 0.0980 | 0.0526 | 0.2890 |
| 25°, 8 | 0.0025 | 0.1329 | 0.0970 | 0.0554 | 0.2879 |
| 25°, Ahmed in Kapadia | 0.019 | 0.145 | 0.077 | 0.057 | 0.298 |
| 35°, 7 | 0.0046 | 0.1510 | 0.0923 | 0.0506 | 0.2984 |
| 35°, 8 | 0.0038 | 0.1429 | 0.0999 | 0.0528 | 0.2994 |
| 35°, Ahmed in Kapadia | 0.015 | 0.097 | 0.090 | 0.055 | 0.257 |

The vertical rear has no streamwise shear. All other faces with a streamwise normal, apart from the slant, are at the front. Front pressure can therefore be recovered by subtraction. A pressure datum shift redistributes these terms but cancels on a closed body. At 25° the low front and high rear partly cancel. At 35° the slant alone produces much more drag than in the force reference. The slant shear contribution is included in total skin friction.

## What the instruments see

We used [ERCOFTAC case 82](http://cfd.mace.manchester.ac.uk/ercoftac/doku.php?id=cases:case082) from Becker, Lienhart and Stoots. See also [Lienhart and Becker](https://doi.org/10.4271/2003-01-0656). This is a different experiment from the force reference. No pressure offset or fit was applied. Match each pressure tap once to the nearest facet of the same surface, using x relative to the rear, z above the floor and |y| on the simulated half. The mesh name `car base` denotes a side panel. The vertical rear is `car tail`.

Each tap has equal weight within its surface in the following mean absolute Cp errors.

| Slant, detail | Taps | Side | Belly | Rear | Slant | Roof | Largest gap to facet |
|---|---:|---:|---:|---:|---:|---:|---:|
| 25°, 7 | 433 | 0.055 | 0.041 | 0.031 | 0.118 | 0.148 | 1.50 mm |
| 25°, 8 | 433 | 0.050 | 0.035 | 0.029 | 0.118 | 0.178 | 0.72 mm |
| 35°, 7 | 457 | 0.093 | 0.047 | 0.044 | 0.208 | 0.514 | 1.43 mm |
| 35°, 8 | 457 | 0.067 | 0.034 | 0.033 | 0.111 | 0.400 | 0.71 mm |

The old fine 25° run gave −1.951 at the side tap 7 mm ahead of the rear and 133 mm above the floor. The new one gives −0.132, against −0.160 measured. The roof error still grows with refinement at 25°.

At 25° the mean shear points downstream at every one of the 143 slant taps on each grid. On the centreline at x = −181.01 mm, the fine grid gives Cp = −0.752 against −0.891 measured and predicts a downstream skin friction coefficient of +0.00385. At 35° the shear points upstream at 69 of 139 taps on the coarse grid and 84 on the fine grid. At the first centreline tap after the corner (−177.38 mm), Cp changes from −0.882 to −0.511 against −0.279 measured. At the same x, just 7 mm inboard of the side, the fine solution gives −1.097 against −0.267 measured. Watching only the centreline would miss most of the suction error near that corner.

A second check cancels any constant pressure offset. Subtract the mean slant Cp from the mean rear Cp. Use identical sample positions and weights for measurement and calculation. Integrate each row along x on the slant or z on the rear, then integrate across the half-width. Use straight lines between taps and hold the nearest value out to each edge. Divide by the corresponding area. This gives an estimate from sparse taps. The last column shows how much the result changes if we use every simulated facet instead.

| Slant | Measured taps | Coarse at taps | Fine at taps | Fine over all facets |
|---|---:|---:|---:|---:|
| 25° | 0.337 | 0.249 | 0.252 | 0.264 |
| 35° | 0.069 | 0.159 | 0.128 | 0.144 |

The calculation underestimates this difference at 25° and overestimates it at 35°. Changing the pressure reference cannot fix either discrepancy.

## Where the air reverses

Case 82 supplies velocities. It has no direct measurement of wall shear. [Tran et al.](https://doi.org/10.1115/1.4052418) measured it on a half-scale 25° body at a different Reynolds number. Their results would require a separate run.

Compare the sign of the measured velocity along the wall to the sign in the final field. On the slant this is U cos(angle) − W sin(angle). Each profile sample uses the nearest cell centre among cells touching the mirror plane. The CSV gives its coordinates and 3D distance. The lowest reported heights can be up to 0.31 mm inside the nominal surface. There is no extrapolation to the wall. Retain three pairs of repeated positions in the 25° data.

| Slant, detail | Velocity readings | RMS error U, W in m/s | Reversed stations, measured / computed¹ | Slant area with reversed mean shear² |
|---|---:|---:|---:|---:|
| 25°, 7 | 328 | 13.00, 5.46 | 5 / 0 | 0% |
| 25°, 8 | 328 | 14.46, 6.01 | 5 / 0 | 0% |
| 35°, 7 | 247 | 8.93, 4.18 | 6 / 8 | 65.2% |
| 35°, 8 | 247 | 7.78, 3.63 | 6 / 8 | 76.5% |

1. Count the closest reading to the wall at each of 13 centreline stations. At 25° the measured flow runs upstream from x = −183 through −103 mm and downstream again by −83 mm. At −183 mm the measured speed along the slant is −10.70 m/s and the fine calculation gives +25.43 m/s. The x = −103 mm reading is slightly inside the nominal wall. Even after dropping every point at or below the surface, 15 reverse readings remain at four stations, ten of them more than a millimetre off the wall. The simulation misses the separation bubble.
2. Integrate the actual areas of facets with negative mean tangential shear over the full slant. This is a prediction. Neither the irregular pressure taps nor the count of centreline stations can give this area.

Across all readings strictly above the nominal wall, both grids miss all 15 measured reversals at 25°. At 35° the coarse grid captures 87 of 116 and predicts 16 extra. The fine grid captures 93 and predicts 17 extra. The maximum distance from a reverse reading to its sample cell centre on the fine grid is 1.50 mm at 25° and 1.67 mm at 35°. The value in a cell represents a finite volume, so individual comparisons very near the wall have limited precision.

## What reaches the roof edge

As an upstream check, sample the longer 25° run at A (x = −500 mm) and A1 (−400 mm). These are the hot-wire profiles of Lienhart and Pashtrapanska in the same archive, `ahmed-cenbl-top-a.dat` and `ahmed-cenbl-top-a1.dat`. Their vertical coordinate is metres above the roof. Normalize each velocity profile by its own mean at 25, 27.5, 30, 32.5 and 35 mm above the roof. Use the nearest symmetry-plane cell at quarter-millimetre intervals to locate the distinct cells. Interpolate the measured ratios linearly to each cell height.

Between 1 and 15 mm above the roof we get four heights on the coarse grid and six on the fine grid per station. The largest absolute errors in the speed ratio are 0.039 and 0.030 at A and A1 on the coarse grid, falling to 0.016 and 0.011 on the fine grid. This checks the shape of the incoming profile at two locations. It says little about the absolute speed, the stresses or the last 200 mm of roof before separation. A better profile here has not recovered the reversal on the slant.

## Why the old grid failed

1. On the fine grid one L-shaped piece of air near the rear edge occupied about 23% of its cube. It survived the 20% small-volume rule. Yet one arm was only about seven millionths of a cell thick. Its centroid lay behind a wall face. Representing that whole volume with one velocity created a jet and extreme suction. Refining just 13 mm around the rear reproduced the drag collapse. A tiny shift of the grid changed the answer.
2. The same effect on an isolated backward-facing step moved reattachment from about 5.4 to 1.5 step heights, despite small residuals. [The regression](../pkg/fluid/edge_tests.blood) checks geometry, speed, pressure and reattachment after moving the grid. [The mesher](../pkg/fluid/carve.blood) finds walls facing away from their cell centre and joins a neighbouring uncut volume across an open face when this moves the centre across an offending wall and reduces the relative volume of backwards pyramids. Two fine cells can share a coarse neighbour.
3. After pressure correction, a work array held the slope of the correction. Wall loads had used it to extrapolate the full pressure. We now reconstruct the slope of the current pressure for loads and refresh slopes before transferring the solution to a finer grid. Total force, named faces, pressure and signed wall friction use the same averaging window.
4. Removing the jet exposed a swinging wake. A check on means alone accepted a transient Cd of 0.297. Running longer took it to 0.390 with large swings. [Selective frequency damping](https://doi.org/10.1063/1.2211705) helps find a steady solution. The restoring rate is inlet speed divided by the longest dimension of the solid bounds. The running mean takes 10% of the current velocity each iteration. The raw residual is measured before feedback. Once the force test passes, feedback is removed. We require at least 50 further iterations and a passing force check with feedback off. Raising this minimum to 500 iterations gave 0.2890 and 0.2878 at 25° and 0.2984 and 0.2991 at 35°. The largest change in Cd was 0.00030. Steady iterations have no physical duration.

## Quick regression

The [short test](../app/wind/ahmed_tests.blood) uses `25 6 skin=-1` to keep the wake resolution within the ten-second test budget. On this grid the original solver gives Cd 0.1869. Disabling only the new corner joins in the corrected solver gives Cd 0.1806 and lift −0.1635. With the joins, Cd is 0.2859, lift is +0.3117 and the rear pressure contribution rises from 0.0281 to 0.0994. The normal detail 6 grid gives 0.2846. Use the two larger grids for the measurement comparison.

## Reproduce the comparison

From the repository root with Blood 0.0.25 on PATH, download the measurement archive and check it before extracting the four text files. It is not included in the repository.

```sh
set -e
ref=$(mktemp -d)
curl -fsSL 'http://cfd.mace.manchester.ac.uk/ercoftac/lib/exe/fetch.php?media=cdata:case082:ahby-allfiles.zip' -o "$ref/ref.zip"
echo "5b2b2c4380eb1d823e444aacfc5e3d9c4353c911fd0953040fb0b15e1f96615f  $ref/ref.zip" | shasum -a 256 -c -
unzip -q "$ref/ref.zip" 'ahmed-??-press.dat' 'ahmed-??-yp000-bl.dat' -d "$ref"
mkdir -p target output/ahmed
blood build wind.main --release -o ./target/wind
for a in 25 35; do
  for d in 7 8; do
    ./target/wind "$a" "$d" rounds=2000 taps="$ref/ahmed-$a-press.dat" layer="$ref/ahmed-$a-yp000-bl.dat" \
      > "output/ahmed/$a-$d-taps.csv" 2> "output/ahmed/$a-$d.log"
  done
done
```

For the longer stability check in a scratch build, change `check = trail.len()+LOOKS` to `check = trail.len()+10*LOOKS` in [the tunnel](../pkg/fluid/tunnel.blood) and use `rounds=2400`. This increases the minimum wait after feedback ends while keeping the force tolerance and averaging window the same. The actual wait may exceed either minimum. In the fine 25° run feedback ended after 660 iterations. The force criterion first passed again at 720 with the normal minimum and at 1,160 with the longer one.

Use `layer=FILE` alone to write every velocity comparison to standard output. With `taps=FILE` or `sample`, the log still includes the closest readings, missed and extra reversals, and the error over all velocities. It also counts how many reverse readings strictly above the nominal wall have the correct sign in the calculation. `sample` writes every simulated solid facet instead of comparing taps. The log goes to standard error. Check `settled` before using any numbers. The default limit of 1,000 iterations can be too short for 35° at detail 8.

In the facet CSV, positions are in metres from the nose, area vectors in m² point out of the air, and Cp and the three components of skin friction are scaled by dynamic pressure. To recover Cd for this half-model, sum `2 × (ax × cp + |area| × cfx)` and divide by the full frontal area in m². The tap CSV instead gives positions in experimental mm, calculated minus measured Cp, and signed skin friction along the slant toward the tail, along +z on the vertical rear and along +x elsewhere. Distances in the comparisons are in mm.

See [open problems and rejected approaches](fluid-open.md) before changing the model.
