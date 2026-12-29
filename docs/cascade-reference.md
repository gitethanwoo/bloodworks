# A body-fitted viscous comparison for the 189 mm cascade

**Experimental.** At the same 256-point stations, the [fitted solver](../pkg/flow/reference/fitted.blood) at H128 and the [Cartesian cascade](cascade.md) give similar lift, 1.128 and 1.126. Their drag coefficients are 0.0524 and 0.0337. Pressure and wake profiles also differ. The fitted drag still depends strongly on resolution and sampling window. Neither calculation establishes a physical drag coefficient or justifies a change to the 3D rotor.

## Reproduce the comparison

```sh
blood build bw.main --release -o ./target/bw
blood test --release -k 'fitted '
./target/bw fitted --params
./target/bw fitted --set panels=16 --set pitches=2 --json > target/short.json

for n in 16 32 48 64 96 128
do
    ./target/bw fitted --set panels="$n" --json > "target/fit-$n.json"
done
./target/bw fitted --set panels=64 --set cfl=0.25 --json > target/fit-64-half.json
./target/bw fitted --set panels=128 --set cfl=0.25 --json > target/fit-128-half.json
./target/bw cascade --set grid=256 --set pitches=16 --field --json > target/cart-256.json
./target/bw fitted --compare target/fit-64.json target/cart-256.json --json
./target/bw fitted --compare target/fit-128.json target/cart-256.json --json
./target/bw fitted --compare target/fit-48.json target/fit-64.json --json
./target/bw fitted --compare target/fit-64.json target/fit-64-half.json --json
./target/bw fitted --compare target/fit-128.json target/fit-128-half.json --json
```

These commands repeat the comparison at the finer Cartesian stations and test a longer fitted record.

```sh
./target/bw fitted --set panels=64 --set probes=512 --json > target/fit-64-p512.json
./target/bw cascade --set grid=512 --set pitches=16 --field --json > target/cart-512.json
./target/bw fitted --compare target/fit-64-p512.json target/cart-512.json --json
./target/bw fitted --set panels=64 --set pitches=32 --json > target/fit-64-long.json
./target/bw fitted --set panels=64 --set pitches=32 --set cfl=0.25 --json > target/fit-64-long-half.json
./target/bw fitted --compare target/fit-64-long.json target/fit-64-long-half.json --json
```

The short case exercises the output format. Use release builds for measurements. The fitted runs and comparisons above exit 0 on completion, 2 for invalid inputs, 3 for a failed calculation and 4 for unreadable or incompatible reports. Exit 0 makes no convergence claim.

For scale, one single-threaded 16-passage H64 run took about 5 minutes on an Apple M5 Ultra with Blood 0.0.25. H96 took 19 minutes and H128 took 62 minutes. The H128 half-step control took 124 minutes. Plan for several hours to repeat all fitted cases sequentially.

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
| H96 | 1.14454 | 0.08733 | 1.15214 / 1.13693 | 0.08385 / 0.09082 | −13.431 / 28.635 |
| H128 | 1.12803 | 0.05241 | 1.12354 / 1.13252 | 0.05228 / 0.05253 | −12.518 / 29.213 |
| H128 half | 1.12425 | 0.05621 | 1.13231 / 1.11621 | 0.05715 / 0.05527 | −12.572 / 29.036 |
| Cartesian 256 | 1.12636 | 0.03371 | 1.12595 / 1.12677 | 0.03352 / 0.03390 | −12.076 / 29.678 |

### Pressure and momentum

The pressure probes are 1.030835 mm outward from each original CAD vertex. The table shows selected Cp values in contour order. Index 32 is the nominal nose.

| Index | Fitted H64 | Fitted H128 | Cartesian 256 |
| ---: | ---: | ---: | ---: |
| 0 | −0.0239 | 0.2247 | −0.1597 |
| 8 | −0.1624 | 0.1009 | 0.2037 |
| 16 | −0.5890 | −0.4863 | −0.2946 |
| 18 | −0.5051 | −0.8898 | −0.3993 |
| 24 | −0.4472 | −0.7705 | −0.9935 |
| 28 | −0.0904 | −0.5732 | −0.8652 |
| 32 | 0.5570 | 0.4044 | 0.2557 |
| 36 | 0.7626 | 0.8674 | 0.8733 |
| 40 | 0.3726 | 0.4966 | 0.4850 |
| 48 | 0.3892 | 0.4727 | 0.4802 |
| 56 | 0.3275 | 0.4085 | 0.4019 |
| 64 | 0.1655 | 0.2987 | 0.1726 |

Across all 65 probes, the RMS difference from Cartesian 256 falls from 0.29737 at H64 to 0.17569 at H128. The peak difference shifts from 0.77480 at index 28 to 0.49053 at index 18. The similar H128 and Cartesian lift coefficients hide differences in pressure distribution and wake shape.

| Mesh | Pressure (N/m) | Viscous (N/m) | Periodic reaction (N/m) | Axial gradient contribution (N/m) |
| --- | ---: | ---: | ---: | ---: |
| H64 | −13.260 / 25.215 | −0.095 / −0.033 | −13.351 / 24.983 | 0.218 |
| H128 | −12.394 / 29.254 | −0.124 / −0.041 | −12.508 / 28.979 | 0.252 |

The reaction uses periodic pressure. The wall integral restores the mean pressure gradient. At H64 this adds 727.927 Pa/m times the blade area of 299.071 mm², or 0.218 N/m, to axial force. With the same pressure convention the remaining traction minus reaction is (−0.004, −0.019) N/m.

| Station | Fitted deficit (N/m) | Cartesian 256 deficit (N/m) | RMS speed differences (m/s) | RMS pressure difference (Pa) |
| --- | ---: | ---: | ---: | ---: |
| H64 upstream | 0.093, −0.092 | 0.083, −0.109 | 0.402, 0.411 | 15.47 |
| H64 wake | 13.240, −3.575 | 12.165, −1.147 | 3.021, 1.255 | 56.05 |
| H128 upstream | 0.087, −0.096 | 0.083, −0.109 | 0.097, 0.095 | 3.51 |
| H128 wake | 12.648, −1.066 | 12.165, −1.147 | 2.969, 1.255 | 20.55 |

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
| H96 | 0.190% | −13.315 / 1.970 | 26.714 | −0.116 / −0.049 |
| H128 | 0.043% | −12.542 / 0.976 | 28.266 | 0.024 / −0.029 |
| H128 half | 0.059% | −12.583 / 1.119 | 27.945 | 0.010 / −0.027 |
| Cartesian 256 | 0.000% | −12.083 / 1.038 | 28.638 | 0.007 / 0.003 |

The Cartesian station pressure term exceeds the H64 result by 6.900 N/m. A 2.493 N/m smaller axial convective contribution offsets part of that difference. The net axial wall-force difference is 4.497 N/m.

### Matched 512-point traverses

The 512-point comparison keeps the same time window and moves each Cp probe to 0.515418 mm from the CAD vertex. At H64, increasing the sample count shifts the upstream pressure gauge by 0.055675 Pa. Wall loads change by less than 2 × 10⁻¹⁴ N/m. The Cartesian mesh and probe positions both change, so comparing the two sets of RMS differences cannot isolate mesh effects.

| Quantity | Fitted H64 | Cartesian 512 |
| --- | ---: | ---: |
| CL / CD | 1.02448 / 0.12930 | 1.24425 / 0.01648 |
| Pitch / axial force (N/m) | −13.355 / 25.181 | −12.692 / 32.490 |
| Cp at index 29 | 0.02927 | −1.13023 |
| Upstream deficits (N/m) | 0.093 / −0.091 | 0.086 / −0.124 |
| Wake deficits (N/m) | 13.243 / −3.573 | 12.766 / −0.414 |
| Axial pressure rise term (N/m) | 21.741 | 32.199 |

The Cp RMS difference is 0.37974 and the peak is 1.15951 at index 29. The RMS velocity differences are 0.437 / 0.446 m/s upstream and 2.096 / 0.932 m/s in the wake. RMS pressure differences are 16.84 and 80.17 Pa respectively.

### An independent integration between the stations

The fitted report's [`control`](../pkg/flow/reference/control.blood) object checks the same interval using [triangle intersections](../pkg/flow/reference/control_geometry.blood). Each stage integrates the normal flux of the Raviart–Thomas advector over each station. This advector is constant within a triangle and its normal flux is continuous across edges. Multiplying it by the linear transported velocity gives a momentum flux that the midpoint of each intersection integrates exactly. A half-open rule selects the downstream triangle on a mesh-aligned cut.

- `upstream_m2_s` and `wake_m2_s` report time-mean discharge. `peak_discharge_error` is the largest absolute fractional error at either station over all sampled stages.
- `momentum` is the downstream minus upstream convective flux. `viscous` uses the same difference for the Newtonian traction μ(∂u/∂z + ∂w/∂x, 2∂w/∂z). The gradients are the broken linear-element gradients. `storage` is the endpoint momentum change divided by the interval duration. Clipping each triangle to the fluid region between the stations excludes the blade.
- `pressure_axial_n_m` integrates the cell pressures and restores the mean gradient G. This adds G × pitch × station separation on the planes and G × blade area to the wall force. Both contributions are reported separately. Their difference is G × fluid area, accounting for the uniform drive in the periodic formulation.

```text
remainder = wall force − storage − momentum − (0, pressure) + viscous
```

This measures how well the continuum control-volume relation holds for the discrete fields. Even with machine-precision discharge, a nonconforming velocity trace can leave a momentum remainder. The trace transport uses this mass advector. For dual transport it provides a separate reconstruction of the flow. The sampled `first_flux` and `second_flux` remain available for a like-for-like comparison with Cartesian reports.

At H64 with 512 probes the sampled discharge difference is 0.339%. The integrated discharge at both stations is 1.247771836 m²/s with a peak relative error of 2.0 × 10⁻¹⁵. The two methods evaluate different velocity reconstructions. The control volume also includes momentum storage and viscous stress.

| H64 term (N/m) | Pitch | Axial |
| --- | ---: | ---: |
| Convective | −13.10091 | 3.44499 |
| Pressure | 0 | 21.74116 |
| Viscous | −0.000013 | −0.000004 |
| Storage | −0.25370 | −0.01174 |
| Remainder | −0.000085 | 0.006794 |

The pressure rise includes 9.34668 N/m from the mean gradient on the planes. The wall force includes 0.21770 N/m from that gradient on the blade. Adding a separate uniform drive term here would count it twice.

### Mesh, window and time-step sensitivity

The longest edge is measured over the full mesh. Heights are the minimum and maximum altitudes of triangles adjacent to the wall. The second step count gives the number of accepted samples in the averaging window. The last column lists the RMS vector speed on the linear wall trace and its RMS normal component at the quarter points.

| Mesh | Triangles | Longest edge (mm) | Wall heights (mm) | Steps / samples | Peak CFL | Wall / quarter (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 | 1146 | 27.025 | 0.206–0.327 | 24619 / 12754 | 0.5021 | 3.694 / 2.238 |
| H32 | 4420 | 13.828 | 0.086–0.146 | 58545 / 30931 | 0.5044 | 2.683 / 1.285 |
| H48 | 9822 | 9.294 | 0.054–0.094 | 98614 / 49257 | 0.5048 | 2.536 / 1.171 |
| H64 | 17352 | 7.050 | 0.039–0.069 | 129638 / 67826 | 0.5040 | 2.345 / 1.051 |
| H64 half | 17352 | 7.050 | 0.039–0.069 | 258654 / 135987 | 0.2510 | 2.415 / 1.105 |
| H96 | 38796 | 4.784 | 0.025–0.045 | 201645 / 98467 | 0.5030 | 2.182 / 0.995 |
| H128 | 68752 | 3.619 | 0.019–0.033 | 318053 / 153996 | 0.5019 | 2.034 / 0.962 |
| H128 half | 68752 | 3.619 | 0.019–0.033 | 635427 / 310934 | 0.2505 | 2.009 / 0.936 |

Use `--compare` on consecutive results to check the same probes and sampling windows at each refinement. Absolute coefficient changes use the finer baseline as denominator. The wake entries are RMS differences over the full pitch.

| Pair | CL | CD | Cp RMS | Peak Cp difference | Wake u / w (m/s) | Wake pressure (Pa) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 to H32 | 45.42% | 17.85% | 0.1396 | 0.3753 | 3.430 / 1.091 | 40.69 |
| H32 to H48 | 15.37% | 7.64% | 0.0939 | 0.2862 | 0.951 / 0.283 | 24.46 |
| H48 to H64 | 6.81% | 6.03% | 0.0514 | 0.1194 | 0.930 / 0.602 | 16.22 |
| H64 half to H64 | 0.32% | 9.75% | 0.0481 | 0.1800 | 0.293 / 0.227 | 13.28 |
| H64 to H96 | 10.49% | 48.06% | 0.1574 | 0.3444 | 0.294 / 0.198 | 38.24 |
| H96 to H128 | 1.46% | 66.65% | 0.1182 | 0.3689 | 0.705 / 0.248 | 12.69 |
| H64 to H128 | 9.18% | 146.73% | 0.2445 | 0.4828 | 0.878 / 0.353 | 49.91 |
| H128 half to H128 | 0.34% | 7.27% | 0.0395 | 0.2190 | 0.295 / 0.128 | 2.75 |

The [numerical screening limits](cascade.md#when-to-trust-the-numerics) provide useful context. From H96 to H128, lift changes by less than the 2% limit. Drag changes by 0.03493, or 66.65% of the fine value, far above the 5% limit. The full doubling from H64 to H128 exceeds both limits. Every mesh has fixed wall midpoints, yet the quarter-point normal RMS exceeds 2% of inlet speed (0.618 m/s) on every mesh.

Drift uses the late mean as denominator. The early and late CL and CD differ by 12.22% and 7.64% at H64, 1.34% and 7.67% at H96 and 0.79% and 0.48% at H128. The short record cannot separate time-discretization effects from sampling a changing wake.

The half-step control changes only the initial-stage CFL to 0.25. The H64 and H128 CD changes both exceed the 1% time-step limit. The half-step runs' own early and late CL and CD differ by 4.91% and 15.83% at H64 and by 1.44% and 3.40% at H128. The H128 drag still fails the time-step check even though both H128 records pass the drift check.

### Energy and momentum checks

All work and storage entries are in W/m. The last two columns give absolute residuals. Upwind and viscous entries are positive losses. The signed time term has magnitude below 0.00002 W/m.

| Mesh | Drive | Reset | Upwind | Viscous | Storage | Energy (W/m) | Momentum (N/m) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| H16 | −112.47 | 221.29 | 106.79 | 3.37 | −1.34 | 1.94e−13 | 4.39e−14 |
| H32 | −191.79 | 295.26 | 86.67 | 4.83 | 11.98 | 1.62e−12 | 3.34e−13 |
| H48 | −223.80 | 301.27 | 77.65 | 5.65 | −5.84 | 4.54e−12 | 6.16e−13 |
| H64 | −239.30 | 319.75 | 63.16 | 6.10 | 11.19 | 3.08e−12 | 3.71e−12 |
| H64 half | −241.32 | 326.10 | 63.27 | 6.11 | 15.41 | 1.27e−13 | 1.61e−12 |
| H96 | −271.69 | 326.78 | 44.05 | 6.50 | 4.54 | 1.55e−12 | 5.36e−12 |
| H128 | −277.02 | 309.86 | 25.63 | 6.86 | 0.35 | 8.95e−12 | 4.40e−12 |
| H128 half | −275.32 | 311.97 | 27.90 | 6.84 | 1.91 | 2.74e−12 | 4.53e−11 |

The budgets close to roundoff. The ratio of upwind loss to molecular diffusion falls from 10.35 at H64 to 3.73 at H128. The remaining sensitivity of CD, the velocity trace and the wake makes these data unsuitable as a physical validation target.

## Longer H64 records

These independent runs start from the projected uniform inlet, discard 16 passages and average the next 16, from 0.071781068 to 0.143562135 s. The step boundaries at quarter intervals change with the duration. The longer runs are separate integrations, so the earlier and later records cannot be spliced into one trajectory. The 256 sample positions are unchanged.

| Initial CFL | Steps / samples | CL / CD | Early / late CL | Early / late CD | Wake deficits (N/m) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.50 | 301422 / 171897 | 0.88177 / 0.14669 | 0.83847 / 0.92553 | 0.15194 / 0.14129 | 12.548 / −5.002 |
| 0.25 | 591816 / 318516 | 0.94963 / 0.13889 | 1.01005 / 0.88996 | 0.12903 / 0.14848 | 13.109 / −4.310 |

At CFL 0.5 the longer run gives 13.93% less lift and 13.44% more drag relative to the 16-passage baseline. Drift within the longer record is 9.41% in CL and 7.54% in CD. At CFL 0.25 the drift rises to 13.49% and 13.11%.

Halving the CFL for the 32-passage case changes CL by 7.70% and CD by 5.32%. The two longer records differ by 0.06464 RMS in Cp and 0.528 / 0.141 m/s RMS in wake velocity. Both conserve integrated discharge within 2.3 × 10⁻¹⁵. The largest component of the control-volume remainder is 0.0108 N/m. Extending this run alone did not stabilize the loads.
