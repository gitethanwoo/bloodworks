# A body-fitted viscous comparison for the 189 mm cascade

**Experimental.** The [fitted solver](../pkg/flow/reference/fitted.blood) and the [Cartesian cascade](cascade.md) give materially different pressure, wake and drag predictions. The fitted results still depend on resolution and averaging window. Neither calculation establishes a physical drag coefficient or justifies a change to the 3D rotor.

## Reproduce the comparison

```sh
blood build bw.main --release -o ./target/bw
blood test --release -k 'fitted '
./target/bw fitted --params
./target/bw fitted --set panels=16 --set pitches=2 --json > target/short.json

for n in 16 32 48 64
do
    ./target/bw fitted --set panels="$n" --json > "target/fit-$n.json"
done
./target/bw fitted --set panels=64 --set cfl=0.25 --json > target/fit-64-half.json
./target/bw cascade --set grid=256 --set pitches=16 --field --json > target/cart-256.json
./target/bw fitted --compare target/fit-64.json target/cart-256.json --json
./target/bw fitted --compare target/fit-48.json target/fit-64.json --json
./target/bw fitted --compare target/fit-64.json target/fit-64-half.json --json
```

The short case exercises the output format. Use release builds for measurements. The command exits 0 on completion, 2 for invalid inputs, 3 for a failed calculation and 4 for unreadable or incompatible reports. Exit 0 makes no convergence claim.

- `panels` sets H, the number of wall edges on **each** skin. Use multiples of 16 from 16 through 128. The blunt base gets H/8 additional edges. Setting `probes` changes only the number and positions of the samples. Match it to the Cartesian `grid`, including when changing H.
- The default is H = 32, 256 probes, 16 passages, initial-stage CFL 0.5, `transport=trace` and `upwind=1`. Change one input per `--set`. For the alternative momentum flux try `--set transport=dual --set upwind=0.05`. Use `--help` for all ranges.
- `--compare` reads two saved JSON reports. It checks the inlet, operating point, CAD cut, averaging window, probe coordinates, pressure gauge and integrated momentum deficits. The sheet approximation is excluded because it collapses the finite base. Signed changes are **second minus first**. RMS and peak differences are absolute. The pressure statistics give equal weight to all 65 CAD indices, including the two trailing corners. The index of the largest difference starts at zero.

## Same physical inputs

The [65 sample points](../app/bw/fan01_sections.blood) come from the unwrapped midspan section of [Krömer et al., FAN-01](https://doi.org/10.5281/zenodo.8418341), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The positive x direction is opposite the CAD arc, and positive z is downstream. Chord and relative inlet angles are measured from +x toward +z. The incidence reported here is chord angle minus inlet angle.

| Quantity | Setting |
| --- | ---: |
| Chord / pitch / blunt base | 64.33246 / 131.94689 / 0.30494 mm |
| Solidity | 0.487563 |
| Chord / inlet / incidence | 28.2790° / 17.8244° / 10.4546° |
| Relative inlet (u, w) | (29.41096, 9.45662) m/s |
| Density / dynamic viscosity | 1.204 kg/m³ / 1.81 × 10⁻⁵ Pa·s |
| Chord Reynolds number | 132,205.85 |
| Inlet dynamic pressure | 574.5683 Pa |

The [FAN-01 measurements](https://zenodo.org/records/23943494) concern the full rotating fan. They include blade-tip-region wall pressure and rig velocity measurements. No matching set of measured pressure, wake and section forces for the unwrapped periodic cut was identified. The two computations here share the CAD geometry, skin interpolation and fluid properties. They share no pressure solve, wall-force algorithm or momentum discretization. Neither includes a turbulence or transition model, radial motion or endwalls.

## What the fitted solver does

[Graded triangles](../pkg/flow/reference/rings.blood) cover only fluid. Wall vertices include the nominal nose and both trailing corners. The blade collar, intervening rings and outer pitched rectangle all refine with H. The grid identifies opposite edges across both periodic seams. It spans one pitch by two pitches, starting 0.75 pitch ahead of the lowest section z. The final half pitch relaxes the velocity toward the inlet with the same cosine rate as the Cartesian case. The initial velocity is the projected uniform inlet.

### Velocity and pressure

The [Crouzeix–Raviart element](https://numdam.org/item/M2AN_1973__7_3_33_0/) represents velocity by a linear function on each triangle. Neighboring elements agree at edge midpoints. Pressure is constant within each triangle. Each edge receives one third of the area of each adjacent triangle. If **n** is its outward normal multiplied by length, the local basis gradient is **n** divided by area. This determines the molecular diffusion matrix.

Both components vanish at wall midpoints, giving zero integrated normal flux on each wall edge. The reconstructed advector has zero normal speed over the entire wall. The underlying linear velocity can vary away from midpoints. `wall_speed_m_s` measures the largest final midpoint speed. `wall_trace_rms_m_s` integrates squared vector speed along the wall over the averaging window. `between_rms_m_s` uses normal speed at both quarter points, weighted by time and length.

The [pressure projection](../pkg/flow/reference/pressure.blood) enforces zero net flux in every triangle. If J sums edge fluxes and M is the diagonal matrix of edge areas, the pressure matrix J M⁻¹ Jᵀ is a graph Laplacian. Each interior edge contributes length² divided by edge area. A sparse elimination stores one factorization for the whole run. One triangle fixes the pressure gauge. The projected response to a unit axial drive restores the prescribed discharge on the periodic cut at each stage.

### Momentum and energy

The default [trace flux](../pkg/flow/reference/traces.blood) uses the shared face-normal flux F. On a divergence-free triangle the three values specify a constant advecting vector, the lowest-order Raviart–Thomas reconstruction. Along the edge coordinate s in [−1, 1], the two transported velocities are q + sL and q − sR. The common constant term cancels across the face. Integrating the linear parts against the edge basis gives the following loss of kinetic energy per unit density and time.

```text
upwind loss per face = upwind × |F| × |L + R|² / 6
```

A continuous linear field has L + R = 0. This is the reason for preferring the trace form. As an independent sensitivity control, [dual transport](../pkg/flow/reference/stages.blood) moves momentum between edge volumes i and j using (Fj − Fi)/3, following the dual mass balance of [Brunel, Herbin and Latché, §3](https://arxiv.org/abs/2209.06474). With either choice, zero upwind gives a centered flux and one gives the full upwind flux for that discretization.

Each [three-stage Runge–Kutta update](https://doi.org/10.1016/0021-9991(88)90177-5) uses the initial stage's local transport and diffusion rates to select its step. The reported peak includes subsequent stages. A stage CFL above 1 or an unfinished run at 2,000,000 steps returns an error. The cosine reset is split within each stage. The order of the Runge–Kutta formula alone does not establish the time accuracy of the complete update.

The [energy balance](../pkg/flow/reference/energy.blood) uses gradients and velocity jumps independently of the assembled forces. The time term accounts for the three squared Euler increments and the two convex combinations. The endpoints give storage. All terms are W per metre of span in the translating frame.

```text
storage = drive + reset + time − upwind − viscous
```

### Averaging and force definitions

The simulation discards the first half of the run. The 16-passage runs average 0.035890534 to 0.071781068 s. Early and late means each span half of that window. Warm-up covers 1.286 bulk axial transits. The step ends exactly at each quarter boundary. Stage impulses use weights 1/6, 1/6 and 2/3. Velocity samples use the accepted state weighted by elapsed time.

- [Wall traction](../pkg/flow/reference/loads.blood) uses the adjacent triangle's pressure and the normal derivative of tangential speed. `wall` follows the clockwise contour, ending with the blunt base. A positive shear acts on the fluid in contour order. The reported mean force sums pressure and shear. Lift and drag use the [mixed-out velocity definition](cascade.md#what-the-benchmark-isolates).
- The discrete reaction cancels the update of each fixed midpoint. It includes momentum transported numerically into the constrained degrees of freedom. The reported momentum residual compares reaction, reset and drive with momentum storage. A tiny residual can coexist with a difference between reaction and integrated traction.
- The [off-body samples](../pkg/flow/reference/samples.blood) use the same coordinates as the [Cartesian traverses](cascade-field.md). Pressure includes the mean gradient from the imposed discharge. The upstream pitch mean sets zero. Cp divides by inlet dynamic pressure. The wall values and the offset pressure probes are separate arrays.
- The upstream and wake stations are a quarter pitch ahead of the lowest z and behind the highest z. The signed deficits integrate ρ⟨w(u₁ − u)⟩ and ρ⟨w(w₁ − w)⟩ over the pitch, retaining fluctuations. They omit pressure, shear, storage and forcing.

## Verification against exact solutions

| Test | Coarse | Middle | Fine |
| --- | ---: | ---: | ---: |
| Translating Taylor–Green vortex, RMS speed error (m/s) | 0.06620 | 0.03257 | 0.01071 |
| Poiseuille channel, RMS speed error (m/s) | 0.01286 | 0.00384 | 0.00104 |
| Channel drive error | 8.30% | 2.52% | 0.68% |
| Largest channel wall-shear error | 7.70% | 3.15% | 1.33% |

The [vortex](../pkg/flow/reference/stages_tests.blood) and [channel](../pkg/flow/reference/channel_tests.blood) use 8, 16 and 32 subdivisions per side, two triangles per square, full trace upwinding and no fringe. The vortex test also compares the time-averaged pressure to an analytic integral of the translating, decaying pressure field. The channel velocity 6x(1 − x) gives unit mean speed, a pressure-gradient magnitude of 12ρν and wall shear of magnitude 6ρν. Tests also recover a prescribed pressure, integrate uniform pressure-gradient and shear loads, preserve parallel piecewise-linear shear, and check the exact jump loss. These tests verify the numerical operators at known conditions.

### Checks on the graded blade mesh

The [graded-mesh tests](../pkg/flow/reference/graded_tests.blood) keep the blade, its finite base and the two periodic seams. The first test places a stationary Euler vortex in an annulus surrounding the blade. Fluid near the blade and both seams is at rest. For coordinates (x, z) measured from the vortex center in pitches, the velocity is f(s)(−z, x), with s = x² + z². Integrating d(p/ρ)/ds = f²/2 gives the exact pressure. The test measures velocity after 0.002639 s and pressure over the entire interval.

The second test isolates the pressure projection. At unit density, p = sin(k·r) Pa balances the body acceleration k cos(k·r), where k = (2π, −π)/pitch. Integrating the sine analytically over each wall edge gives the exact force for that polygon. The acceleration residual is RMS divided by peak imposed acceleration. Wall pressure errors use an area-mean gauge and length weighting. Force errors are relative to the exact vector magnitude.

| Error | H16 | H32 | H64 |
| --- | ---: | ---: | ---: |
| Vortex RMS velocity (m/s) | 0.01969 | 0.01601 | 0.00802 |
| Vortex RMS kinematic pressure (m²/s²) | 0.03055 | 0.02479 | 0.01982 |
| Acceleration residual, midpoint load | 0.4792 | 0.4800 | 0.4810 |
| Wall pressure RMS, midpoint load (Pa) | 0.29017 | 0.29586 | 0.29658 |
| Force, midpoint load | 56.16% | 55.60% | 57.18% |
| Acceleration residual, reconstructed load | 2.67e−4 | 1.94e−5 | 1.42e−6 |
| Wall pressure RMS, reconstructed load (Pa) | 0.02224 | 0.01122 | 0.00560 |
| Force, reconstructed load | 4.06% | 2.10% | 0.92% |

**A small divergence alone can hide large errors.** The projection acts along each edge normal. The tangential part of a sampled physical pressure gradient can survive the projection. Following [Apel et al.](https://arxiv.org/abs/2002.12127), the second load integrates the acceleration against Raviart–Thomas reconstructions of the test functions. This isolates the error due to sampling the gradient at midpoints.

The reconstructed load is a control in the hydrostatic test only. The cascade uses a uniform drive to maintain through-flow on a periodic domain. That drive has nonzero circulation around the axial period. The hydrostatic gradient has zero circulation. The test provides no guarantee of the nonlinear pressure accuracy in the driven run.

## Matched 16-passage runs

The following runs use the design-speed inlet and 256 probes per station. The fitted cases use `transport=trace`, `upwind=1` and initial-stage CFL 0.5 except where shown. The Cartesian comparison uses `wall=contour`, `transport=upwind`, `cf=0` and CFL 0.35. The algorithms define their step rates differently.

| Mesh | CL | CD | Early / late CL | Early / late CD | Pitch / axial force (N/m) |
| --- | ---: | ---: | ---: | ---: | ---: |
| H16 | 0.44100 | 0.12124 | 0.43067 / 0.45139 | 0.11988 / 0.12261 | −8.128 / 11.664 |
| H32 | 0.80794 | 0.14758 | 0.83200 / 0.78411 | 0.14762 / 0.14751 | −11.970 / 20.118 |
| H48 | 0.95469 | 0.13710 | 0.86827 / 1.04306 | 0.14625 / 0.12735 | −12.953 / 23.545 |
| H64 | 1.02448 | 0.12930 | 0.95874 / 1.09215 | 0.12407 / 0.13434 | −13.355 / 25.181 |
| H64 half | 1.02116 | 0.11670 | 0.99571 / 1.04711 | 0.10672 / 0.12680 | −13.054 / 25.413 |
| Cartesian 256 | 1.12636 | 0.03371 | 1.12595 / 1.12677 | 0.03352 / 0.03390 | −12.076 / 29.678 |

### Pressure and momentum

The pressure probes are 1.030835 mm outward from each original CAD vertex. The table shows selected Cp values in contour order. Index 32 is the nominal nose.

| Index | Fitted H64 | Cartesian 256 |
| ---: | ---: | ---: |
| 0 | −0.0239 | −0.1597 |
| 8 | −0.1624 | 0.2037 |
| 16 | −0.5890 | −0.2946 |
| 24 | −0.4472 | −0.9935 |
| 28 | −0.0904 | −0.8652 |
| 32 | 0.5570 | 0.2557 |
| 36 | 0.7626 | 0.8733 |
| 40 | 0.3726 | 0.4850 |
| 48 | 0.3892 | 0.4802 |
| 56 | 0.3275 | 0.4019 |
| 64 | 0.1655 | 0.1726 |

The RMS difference across all 65 probes is 0.29737. The largest absolute difference is 0.77480 at index 28. The fitted pressure and viscous contributions to force are (−13.260, 25.215) and (−0.095, −0.033) N/m. The fixed-edge reaction is (−13.351, 24.983) N/m.

The reaction uses periodic pressure. The wall integral restores the mean pressure gradient. At H64 this adds 727.927 Pa/m times the blade area of 299.071 mm², or 0.218 N/m, to axial force. With the same pressure convention the remaining traction minus reaction is (−0.004, −0.019) N/m.

| Station | H64 deficit (N/m) | Cartesian 256 deficit (N/m) | RMS speed differences (m/s) | RMS pressure difference (Pa) |
| --- | ---: | ---: | ---: | ---: |
| Upstream | 0.093, −0.092 | 0.083, −0.109 | 0.402, 0.411 | 15.47 |
| Wake | 13.240, −3.575 | 12.165, −1.147 | 3.021, 1.255 | 56.05 |

Each pair is ordered pitch, axial. The Cartesian calculation has a much smaller drag even though the two upstream profiles are quite close. Its zero explicit tangential traction differs from the fitted no-slip edge condition. Separation, dissipation, wall resolution and the short sampling window all remain possible contributors. This comparison cannot isolate their individual effects.

### How much force do the two traverses account for?

The [comparison](../app/bw/fitted/traverse.blood) also reports `first_flux` and `second_flux` for the two cases separately. Within a case, Δ means wake minus upstream. With Q = ∫⟨w⟩ dx and D the pair of integrated momentum deficits, the station contributions to force on the fluid are

```text
convective = ρ (u₁, w₁) ΔQ − ΔD
pressure   = (0, Δ∫⟨p⟩ dx)
remainder  = wall force − convective − pressure
```

The reported ΔQ fraction uses the inlet discharge as denominator. Sampling the linear velocity across triangles can give different discharges at two traverses even with exact integrated edge continuity. The remainder includes momentum storage, viscous transport across the stations, quadrature and discretization errors. It is separate from the global momentum residual below.

| Case | ΔQ fraction | Convective (N/m) | Axial pressure (N/m) | Remainder (N/m) |
| --- | ---: | ---: | ---: | ---: |
| H16 | 0.545% | −7.742 / 0.390 | 11.530 | −0.386 / −0.255 |
| H32 | 0.476% | −12.381 / 3.566 | 16.804 | 0.411 / −0.253 |
| H48 | 0.193% | −13.174 / 3.859 | 19.821 | 0.221 / −0.135 |
| H64 | 0.333% | −13.000 / 3.531 | 21.737 | −0.355 / −0.087 |
| H64 half | 0.170% | −13.626 / 2.215 | 23.240 | 0.572 / −0.043 |
| Cartesian 256 | 0.000% | −12.083 / 1.038 | 28.638 | 0.007 / 0.003 |

The Cartesian station pressure term exceeds the H64 result by 6.900 N/m. A 2.493 N/m smaller axial convective contribution offsets part of that difference. The net axial wall-force difference is 4.497 N/m.

### An independent integration between the stations

The fitted report's [`control`](../pkg/flow/reference/control.blood) object checks the same interval using [triangle intersections](../pkg/flow/reference/control_geometry.blood). Each stage integrates the normal flux of the Raviart–Thomas advector over each station. This advector is constant within a triangle and its normal flux is continuous across edges. Multiplying it by the linear transported velocity gives a momentum flux that the midpoint of each intersection integrates exactly. A half-open rule selects the downstream triangle on a mesh-aligned cut.

- `upstream_m2_s` and `wake_m2_s` report time-mean discharge. `peak_discharge_error` is the largest absolute fractional error at either station over all sampled stages.
- `momentum` is the downstream minus upstream convective flux. `viscous` uses the same difference for the Newtonian traction μ(∂u/∂z + ∂w/∂x, 2∂w/∂z). The gradients are the broken linear-element gradients. `storage` is the endpoint momentum change divided by the interval duration. Clipping each triangle to the fluid region between the stations excludes the blade.
- `pressure_axial_n_m` integrates the cell pressures and restores the mean gradient G. This adds G × pitch × station separation on the planes and G × blade area to the wall force. Both contributions are reported separately. Their difference is G × fluid area, accounting for the uniform drive in the periodic formulation.

```text
remainder = wall force − storage − momentum − (0, pressure) + viscous
```

This measures how well the continuum control-volume relation holds for the discrete fields. Even with machine-precision discharge, a nonconforming velocity trace can leave a momentum remainder. The trace transport uses this mass advector. For dual transport it provides a separate reconstruction of the flow. The sampled `first_flux` and `second_flux` remain available for a like-for-like comparison with Cartesian reports.

### Mesh, window and time-step sensitivity

The longest edge is measured over the full mesh. Heights are the minimum and maximum altitudes of triangles adjacent to the wall. The second step count gives the number of accepted samples in the averaging window. The last column lists the RMS vector speed on the linear wall trace and its RMS normal component at the quarter points.

| Mesh | Triangles | Longest edge (mm) | Wall heights (mm) | Steps / samples | Peak CFL | Wall / quarter (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 | 1146 | 27.025 | 0.206–0.327 | 24619 / 12754 | 0.5021 | 3.694 / 2.238 |
| H32 | 4420 | 13.828 | 0.086–0.146 | 58545 / 30931 | 0.5044 | 2.683 / 1.285 |
| H48 | 9822 | 9.294 | 0.054–0.094 | 98614 / 49257 | 0.5048 | 2.536 / 1.171 |
| H64 | 17352 | 7.050 | 0.039–0.069 | 129638 / 67826 | 0.5040 | 2.345 / 1.051 |
| H64 half | 17352 | 7.050 | 0.039–0.069 | 258654 / 135987 | 0.2510 | 2.415 / 1.105 |

Use `--compare` on consecutive results to check the same probes and sampling windows at each refinement. Absolute coefficient changes use the finer baseline as denominator. The wake entries are RMS differences over the full pitch.

| Pair | CL | CD | Cp RMS | Peak Cp difference | Wake u / w (m/s) | Wake pressure (Pa) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 to H32 | 45.42% | 17.85% | 0.1396 | 0.3753 | 3.430 / 1.091 | 40.69 |
| H32 to H48 | 15.37% | 7.64% | 0.0939 | 0.2862 | 0.951 / 0.283 | 24.46 |
| H48 to H64 | 6.81% | 6.03% | 0.0514 | 0.1194 | 0.930 / 0.602 | 16.22 |
| H64 half to H64 | 0.32% | 9.75% | 0.0481 | 0.1800 | 0.293 / 0.227 | 13.28 |

The [numerical screening limits](cascade.md#when-to-trust-the-numerics) provide useful context. The H64 early and late means differ by 12.22% and 7.64% relative to the late means. Both drift and the H48 to H64 change exceed the 2% lift and 5% drag limits. All wall midpoints are fixed, yet quarter-point normal speeds exceed 2% of inlet speed (0.618 m/s) on every mesh.

The half-step control changes only the initial-stage CFL to 0.25. The CD change exceeds the 1% time-step limit. Its own early and late CL and CD differ by 4.91% and 15.83%. The short record cannot separate the effects of the time discretization and sampling a changing wake.

### Energy and momentum checks

All work and storage entries are in W/m. The last two columns give absolute residuals. Upwind and viscous entries are positive losses. The signed time term has magnitude below 0.00002 W/m.

| Mesh | Drive | Reset | Upwind | Viscous | Storage | Energy (W/m) | Momentum (N/m) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 | −112.47 | 221.29 | 106.79 | 3.37 | −1.34 | 1.94e−13 | 4.39e−14 |
| H32 | −191.79 | 295.26 | 86.67 | 4.83 | 11.98 | 1.62e−12 | 3.34e−13 |
| H48 | −223.80 | 301.27 | 77.65 | 5.65 | −5.84 | 4.54e−12 | 6.16e−13 |
| H64 | −239.30 | 319.75 | 63.16 | 6.10 | 11.19 | 3.08e−12 | 3.71e−12 |
| H64 half | −241.32 | 326.10 | 63.27 | 6.11 | 15.41 | 1.27e−13 | 1.61e−12 |

The budgets close to roundoff. At H64 the upwind term still removes 10.35 times as much energy as molecular diffusion. The remaining sensitivity of CD, the velocity trace and the wake makes these data unsuitable as a physical validation target.
