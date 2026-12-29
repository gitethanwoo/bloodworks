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

`upstream` is at the minimum section z minus P/4. `wake` is at the maximum section z plus P/4. Both give `z_mm` and a `profile` of M samples across one pitch. Their x positions are the midpoint of the section's x range plus P × ((j + ½) / M − ½), starting at j = 0. The half-cell shift moves the grid while keeping these positions fixed. Probes wrap across the pitch seam. A station requiring interpolation in the reset region is refused.

At each position read `pitch_m_s`, `axial_m_s`, `pressure_pa` and the two signed convective momentum deficits. Angle brackets denote the physical-time average.

```text
pitch_deficit_pa = ρ ⟨w (u_in − u)⟩
axial_deficit_pa = ρ ⟨w (w_in − w)⟩
```

Multiplying the velocities before averaging retains fluctuation transport. `pitch_deficit_n_m` and `axial_deficit_n_m` sum each profile times P/M in metres to obtain force per metre of span. Both stations use the prescribed inlet velocities. A negative deficit is possible. Compare both traverses to account for any nonuniform inlet. These integrals omit pressure, shear, storage and forcing. Sampling a subset of a finer grid can leave a quadrature error in discharge even with discrete continuity. These diagnostics cannot replace the integrated blade loads or the [mesh, time and conservation checks](cascade.md#when-to-trust-the-numerics).
