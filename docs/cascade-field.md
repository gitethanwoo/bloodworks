# Compare pressure and wake profiles over a matched window

Run one [transient cascade](cascade.md) with `--field --json`. This short case checks the output format. Its window is too early for a physical comparison.

```sh
./target/bw cascade --set grid=32 --set pitches=2 --field --json
```

The extra data appear in `result.field`. In Blood, set `CascadeStudy.field = true` and read `CascadeResult.field`. The default calculation omits the field, as do the numerical studies. The inviscid `--panels --field --json` still reports signed surface speeds separately.

## Hold the physical probes fixed

Let N be the solver cells per pitch and M the samples per station. By default M = N. A finer grid then moves the pressure probes closer to the skin and changes the traverse positions. Set `--set probes=256` to keep the sampling locations of the 256-cell grid. A 384-cell grid then has 1½ cells per sample and a 512-cell grid has two. Interpolation uses each solver's own fields before time averaging.

```sh
blood build bw.main --release -o ./target/bw
for n in 256 384 512
do
    ./target/bw cascade --field --json --set grid="$n" --set pitches=16 --set probes=256 > "target/cart-$n-p256.json"
done
./target/bw fitted --compare target/cart-256-p256.json target/cart-384-p256.json --json
./target/bw fitted --compare target/cart-384-p256.json target/cart-512-p256.json --json
./target/bw fitted --compare target/cart-256-p256.json target/cart-512-p256.json --json
```

The explicit count appears as `params.probes`. When absent, use `params.grid`. In Blood, set `CascadeStudy.probes = .Some(256)` along with `field = true`. This option applies only to a single transient `--field --json` run. The range is 16 through N so the traverse never samples more densely than the mesh and the pressure offset stays at least two grid cells. The [comparison reader](cascade-reference.md#reproduce-the-comparison) checks the actual coordinates, averaging window, gauge and integrated deficits. A [fitted run](cascade-reference.md) can use the same M independently of its wall resolution.

For either solver, `bw fitted --compare` checks each saved report before computing differences. The mean force must equal the average of the early and late forces in both directions. Each window uses its own [mixed-out velocity](cascade.md#what-the-benchmark-isolates) to recover CL and CD from the reported force. The coefficients themselves need not average linearly. These checks catch inconsistent saved data. A consistent report alone cannot establish convergence or identify how the data were generated.

## Coordinates and time

The blade is stationary. Positive x runs along pitch, opposite to the CAD arc. Positive z runs downstream. The section and probe coordinates are in mm, and the pitch and axial velocities (u, w) are in m/s. Use the same section, pitch P, incidence, fluid and inlet speeds in the reference calculation.

`start_s` and `end_s` bracket the same second half of the run used for the mean loads. `samples` counts accepted time steps in this window. Velocity diagnostics use the end of each step weighted by its duration, including partial steps at window boundaries. Pressure impulses from each stage use the same weights as the forces. Warm-up contributes to neither average.

## Pressure probes and gauge

`pressure` follows the input section from one trailing edge around the nose to the other. Each entry gives the input vertex (`x_mm`, `z_mm`) and the actual sample (`probe_x_mm`, `probe_z_mm`). Move outward by `offset_mm`, two sample spacings (2P/M), normal to the line through the two neighboring vertices. At each trailing corner use its one-sided skin tangent. There is no extra sample on the blunt base. For the sheet model the probes still follow the input profile, even though the constraint lies on its mean line.

The solver bilinearly interpolates cell pressure and both staggered velocity components at their own locations. For each stage, the two periodic pressure projections give the time integral of pressure as `rho h (phi1 + phi2)`, with grid spacing h in metres. Sum the stage-weighted impulses and divide by elapsed time. For Heun, each stage has weight ½. For Euler the one stage has weight 1.

The mean over the M upstream samples sets zero pressure. `pressure_pa` includes the uniform axial pressure gradient represented by the discharge drive. To recover the periodic contribution alone, subtract `gradient_pa_m × (z − z_upstream)` using metres. The sign follows the pressure derivative. A positive downstream driving force gives a negative gradient. For this domain of area 2P², the gradient is minus the mean drive work per unit span divided by the bulk axial velocity and area.

```text
dynamic_pa = ½ ρ (u_in² + w_in²)
cp         = pressure_pa / dynamic_pa
```

Use the same gauge, dynamic pressure and physical probe locations in a body-fitted calculation. A smeared immersed boundary and the fictitious fluid inside the section can affect these values. These probes cannot establish wall pressure or skin friction.

## Velocity and momentum

For a [force balance between the two stations](cascade-stations.md), retain the storage and viscous terms as well as pressure and momentum flux. The saved profiles alone cannot recover the two time-stage fields.

`upstream` is at the minimum section z minus P/4. `wake` is at the maximum section z plus P/4. Both give `z_mm` and a `profile` of M samples across one pitch. Their x positions are the midpoint of the section's x range plus P × ((j + ½) / M − ½), starting at j = 0. The half-cell shift moves the grid while keeping these positions fixed. Probes wrap across the pitch seam. A station requiring interpolation in the reset region is refused.

At each position read `pitch_m_s`, `axial_m_s`, `pressure_pa` and the two signed convective momentum deficits. Angle brackets denote the physical-time average.

```text
pitch_deficit_pa = ρ ⟨w (u_in − u)⟩
axial_deficit_pa = ρ ⟨w (w_in − w)⟩
```

Multiplying the velocities before averaging retains fluctuation transport. `pitch_deficit_n_m` and `axial_deficit_n_m` sum each profile times P/M in metres to obtain force per metre of span. Both stations use the prescribed inlet velocities. A negative deficit is possible. Compare both traverses to account for any nonuniform inlet. These integrals omit pressure, shear, storage and forcing. Sampling a subset of a finer grid can leave a quadrature error in discharge even with discrete continuity. These diagnostics cannot replace the integrated blade loads or the [mesh, time and conservation checks](cascade.md#when-to-trust-the-numerics).

## Matched 16-passage results

All cases use the [design-speed inlet](cascade-reference.md#same-physical-inputs), the section at 189 mm radius and M = 256. The Cartesian cases use `wall=contour`, `cf=0`, `transport=upwind`, CFL 0.35, zero phase and the default wall spacing. The window is 0.035890534 to 0.071781068 s. The 65 pressure probes lie 1.030835 mm from the CAD vertices, or 2, 3 and 4 solver cells respectively.

| Grid | CL | CD | Axial convective flux change (N/m) | Axial pressure force (N/m) |
| --- | ---: | ---: | ---: | ---: |
| 256 | 1.12636 | 0.03371 | 1.038 | 28.638 |
| 384 | 1.19737 | 0.02168 | 0.534 | 30.888 |
| 512 | 1.24425 | 0.01648 | 0.286 | 32.199 |

The last two columns use wake minus upstream, following the [station force balance](cascade-reference.md#how-much-force-do-the-two-traverses-account-for). They omit storage and viscous transport. Both finer runs reproduce the original mean, early and late loads, step counts and energy terms exactly. The earlier reports used a different length weighting for the separate quarter-point leakage diagnostic. On the same solver revision a [short regression](../app/bw/cascade_tests.blood) checks equality of every result outside the field.

At N = 512, each M = 256 traverse point lies halfway between adjacent cell centers along x. On both stations the pressure and axial velocity match the averages of the corresponding pairs from the default M = 512 profiles within 3 × 10⁻¹² Pa and 3 × 10⁻¹³ m/s. The pitch velocity uses a different staggering. Momentum deficits contain products, so the solver recomputes them from the interpolated velocities at every step.

### Differences across Cartesian grids

Each row uses both solutions at the same physical coordinates. Speed pairs give RMS differences in (u, w). The Cp peak is the absolute difference at the indicated zero-based CAD index.

| Pair | Cp RMS | Cp peak at index | Upstream (m/s) | Wake (m/s) | Wake pressure RMS (Pa) |
| --- | ---: | --- | ---: | ---: | ---: |
| 256 to 384 | 0.06894 | 0.27180 at 3 | 0.0346, 0.0358 | 1.5011, 0.6012 | 19.316 |
| 384 to 512 | 0.04236 | 0.16004 at 2 | 0.0179, 0.0190 | 0.9201, 0.4128 | 10.781 |
| 256 to 512 | 0.10890 | 0.42070 at 3 | 0.0522, 0.0547 | 2.2284, 0.9320 | 29.918 |

The successive pressure and velocity differences shrink. The grid ratios also change, from 1.5 to 1.33. **Lift and drag still fail the mesh screen.** The 384 to 512 changes relative to the 512 result are 3.77% in CL and 31.61% in CD. The [limits](cascade.md#when-to-trust-the-numerics) are 2% and 5% respectively.

See the [fine-grid comparison](cascade-fine.md#matched-results) for additional grids at these stations. The 512 to 768 pressure RMS difference is 0.04765, slightly larger than the 0.04236 from 384 to 512. At the same 1.5 ratio, the earlier 256 to 384 difference was 0.06894. Changes between successive grids depend on the refinement ratio.

### Differences from the fitted calculations

Each entry gives three RMS differences in order, Cp, wake u (m/s) and wake w (m/s). H is the number of panels on each skin. Fitted runs use the same inlet, 256 samples, CFL 0.5, trace transport and full upwinding.

| Fitted case | Cartesian 256 | Cartesian 384 | Cartesian 512 |
| --- | ---: | ---: | ---: |
| H64 no-slip | 0.2974, 3.021, 1.255 | 0.3075, 2.299, 1.013 | 0.3188, 2.098, 0.931 |
| H128 no-slip | 0.1757, 2.969, 1.255 | 0.1551, 2.237, 0.986 | 0.1534, 2.066, 0.879 |
| H64 [Laplacian slip](cascade-slip.md) | 0.1743, 2.746, 1.143 | 0.1155, 1.807, 0.800 | 0.0806, 1.486, 0.664 |
| H128 Laplacian slip | 0.1894, 3.134, 1.277 | 0.1280, 2.150, 0.913 | 0.0884, 1.723, 0.728 |

Close agreement in one quantity can hide a large drag difference. H128 no-slip gives 0.15% higher lift and 55.47% higher drag than Cartesian 256. H64 slip has the smallest profile differences against Cartesian 512 and gives 56.35% higher drag. The slip control leaves the tangential component free in a vector-Laplacian discretization. The fitted grid excludes the interior fluid carried by the Cartesian scheme. These are sensitivity comparisons. Neither wall treatment has been validated for the physical section here.

To reproduce the fitted rows after the Cartesian loop above, run

```sh
for h in 64 128
do
    ./target/bw fitted --set panels="$h" --set probes=256 --json > "target/fitted-$h.json"
done
for h in 64 128
do
    ./target/bw fitted --set panels=$h --set probes=256 --set wall=laplacian-slip --json > target/slip-$h.json
done
for n in 256 384 512
do
    for f in fitted-64 fitted-128 slip-64 slip-128
    do
        ./target/bw fitted --compare "target/$f.json" "target/cart-$n-p256.json" --json
    done
done
```
