# A single section before a whole fan

**High-speed drag still depends on the grid.** Use this case to test the numerics. A plausible lift-to-drag ratio on one grid gives no assurance about shaft power or pressure. The 3D wall algorithms remain unchanged apart from consistent radial force weights.

## Run the checks

```sh
blood build bw.main --release -o ./target/bw
blood test bw --release -k cascade
./target/bw cascade --params
./target/bw cascade --panels --study --set grid=512
./target/bw cascade --study --set grid=64
./target/bw cascade --study --set wall=sharp --set grid=256 --json
```

A single case exits 0 when it runs. With `--study`, 0 means all numerical checks passed and 1 means at least one failed. In either mode 2 indicates invalid input and 3 indicates numerical failure. The coarse transient study above should fail. The studies run their independent transient cases in parallel. A single 512 × 1024 case takes tens of minutes on the development Mac. `--panels --field --json` returns signed surface velocities in contour order for one reference calculation.

`bw cascade` solves one periodic row. The separate `bw fan01 --cascade` switch enables an empirical correction to a blade-element calculation.

## What the benchmark isolates

The [geometry](../app/bw/fan01_sections.blood) comes from the 189 mm cylindrical cut of the [EAA FAN-01 CAD](https://doi.org/10.5281/zenodo.8418341), Krömer et al., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [the extraction procedure](moving-blades.md). We keep that single NACA 4510 section and unwrap it into a plane. The inlet speed follows from 1.4 m³/s through the annulus and 1,486 rpm. No measured loads, target coefficients or polars enter either solver.

| Quantity | Value |
| --- | ---: |
| Chord, trailing-edge midpoint to nominal nose | 64.33246 mm |
| Pitch, 2π × 189 / 9 | 131.94689 mm |
| Relative inlet velocity along pitch, downstream | 29.41096, 9.45662 m/s |
| Density and dynamic viscosity | 1.204 kg/m³, 1.81 × 10⁻⁵ Pa·s |
| Chord Reynolds number based on inlet speed | 132,206 |

The blade is at rest. Positive x runs opposite the CAD arc and z runs downstream. There are no radial terms, hub, casing, tip gap, turbulence model or diffuser. A span of one metre sets the force units. The grid has N cells along the pitch and 2N downstream. The pressure projection is periodic in both directions, with a prescribed mean axial velocity. A cosine fringe in the last half pitch restores the inlet. The finite reset region and its upstream influence remain a modeling approximation.

One passage lasts pitch divided by tangential inlet speed. Discard the first half and accumulate the remainder with physical time weights, also reporting each quarter separately. Eight passages cover 1.29 bulk axial transits in total, so the first samples are early. The standard 16 passages allow 1.29 transits **before** averaging starts.

For wall impulse per unit time and span `(Fx, Fz)` on the fluid, use mixed-out pitch velocity `u2 = u1 + Fx / (ρ w pitch)`. With `u = (u1 + u2)/2` and `V² = u² + w²`, resolve the forces in that frame.

```text
CL =  (u Fz − w Fx) / (½ ρ chord V³)
CD = −(u Fx + w Fz) / (½ ρ chord V³)
```

These are momentum-based coefficients for a cascade. The mixed-out velocity assumes steady momentum balance. An isolated-airfoil polar at the inlet incidence and an inferred whole-rotor L/D use different definitions and boundary conditions. Neither supplies a measured drag target here.

## Independent checks

1. The [inviscid solver](../pkg/flow/cascade_panels.blood) imposes one source per panel, a common vortex strength and a Kutta condition at the tail. It integrates the local singular velocity analytically and adds periodic images. For this reference only, the small blunt trailing-edge gap closes at its midpoint with a twelfth-power blend toward each edge. Refinement interpolates the same 65 CAD samples. The two lift estimates use the same solution but different force integrals.
2. A symmetric profile flips lift when incidence reverses. In the thin unstaggered limit the residual transverse velocity tends to `u1 exp(−π chord/pitch)`. This follows by taking the square root of the ratio of the two mapped edge factors in the exponential pitch map, placing the zero at the trailing edge.
3. An independent impulse check compares the projected force on a thin plate with the channel added mass, [Newman, *Marine Hydrodynamics*, eq. 157](https://home.hvl.no/ansatte/gste/ftp/MarinLab_files/Litteratur/Marine_Hydrodynamics_Newman_2018.pdf#page=185). For plate width `2a` and channel width `b` this is `−2ρ b² log(cos(πa/b))/π`. The test uses unit pitch, half-pitch plate width and unit initial normal speed. The analytic channel is infinite downstream. The numerical grid repeats every two pitches.
4. A translating, decaying Taylor–Green vortex tests transport plus projection. Each doubling from 16 to 32 to 64 must reduce RMS error by more than 3.125×. Tests also check both momenta, removal of mixed pressure modes, flux closure around an arbitrary polygon crossing the periodic seam, the transpose of force spreading and the kinetic energy identity.
5. On the 3D graded mesh the solid-rotation test now checks `Δφ = Δt Ω² (r₂² − r₁²)/2` with `φ = Δt p/ρ`. Zero radial speed alone could conceal an incorrect acceleration. Radial transport splits ring volume in proportion to face radii so the radial dual volume matches the pressure gradient and viscous terms. A second test checks telescoping and zero work of the removed gradient against the projected field.

### Inviscid reference

| Panels per side | Circulation CL | Pressure CL | Pressure CD residual |
| ---: | ---: | ---: | ---: |
| 128 | 1.449766 | 1.442064 | −0.001465 |
| 256 | 1.448576 | 1.444693 | −0.000732 |
| 512 | 1.447931 | 1.445980 | −0.000366 |

The last refinement changes lift by 0.045%. The 512-panel relative mass imbalance is 0.020%. The reference requires shrinking lift increments, a final increment ≤ 0.002, pressure and circulation lift within 0.005 and absolute pressure drag residual and relative mass imbalance each ≤ 0.001. The exact inviscid drag is zero. Its pressure residual measures integration error.

### Relative error in flat-plate impulse

| N | Contour | Contour, shifted ½ cell | Sharp | Sharp, shifted ½ cell |
| ---: | ---: | ---: | ---: | ---: |
| 32 | 43.64% | 45.25% | 21.61% | 23.54% |
| 64 | 22.26% | 22.97% | 11.08% | 11.98% |
| 128 | 11.63% | 11.96% | 5.75% | 6.19% |
| 256 | 6.14% | 6.30% | 3.00% | 3.21% |

## Numerical choices

- `transport=limited` reuses the annular solver's limited flux and one Euler update. `transport=upwind` uses third-order upwind reconstruction of the transported variable with staggered face speeds and a two-stage Heun update. `transport=dissipative` bounds the sign of the spatial advection loss. All share fluxes between neighboring cells. The centered diffusion term uses molecular viscosity. The projected transport test has second-order accuracy on smooth data. The [stage calculation](cascade-method.md) evaluates the fringe at each velocity face and checks both Heun stage inputs.
- `wall=volume` applies two fractional no-slip corrections per stage to the polygon. It retains the original time-step-dependent penalty for comparison. `wall=contour` interpolates both skins smoothly, dedicates panels to the blunt base and solves for the integrated normal flux on each panel. The final flux of a closed curve follows from all the others. `wall=sheet` collapses both sides onto their mean and drops the closing edge.
- The [wall kernel](../pkg/flow/cascade_wall.blood) uses [composite B-splines](https://arxiv.org/abs/2408.08280). Cubic interpolation along each velocity and quadratic interpolation transverse to it make the interpolated divergence equal to an interpolation of discrete MAC divergence. Integrated flux then depends only on endpoints. Two Gauss samples on each polynomial interval integrate the corresponding axis-aligned path. `wall=sharp` applies the same symmetric inverse-filter approximation `[−1, 8, −1]/6` in each direction to both components. This cancels the leading cubic smoothing moment while preserving the divergence identity.
- Factor `J P Jᵀ` once per geometry. Here J measures panel flux per length, its transpose spreads a normal impulse, and P removes the pressure gradient and mean axial impulse. Project at each stage with the imposed discharge, solve for all constraints together, spread the impulse and project again. Opposite skins interact in the same solve. There is no pressure iteration count to tune.
- `cf=0` imposes no explicit tangential traction on the contour or sheet. Viscosity still acts across the entire grid, including the fictitious interior. A nonzero `cf` adds `−½ρ cf |ut| ut` at quarter-panel samples. This is a sensitivity test. Predicting transition, separation and skin friction at the design Reynolds number requires further work.
- The final RMS panel residual can be near floating-point noise even when local velocities penetrate the skin. `between_rms_m_s` uses independent pointwise normal velocities at both quarter points, weighted by length and time. Both diagnostics use the same continuous interpolant.

## When to trust the numerics

`--study` compares N/4, N/2 and N, repeats N at half CFL, translates the blade by half a cell in pitch, and changes the wall spacing from 1.25 cells to 1.0 by default. Volume has no constraint-spacing case. The following limits are engineering choices for numerical screening. Passing them would still require a separate physical comparison.

| Check | Limit |
| --- | --- |
| Start of averaging | At least one bulk transit |
| Final mesh change | ≤ 2% lift and 5% drag, both absolute changes shrinking |
| Half CFL | ≤ 1% on each coefficient |
| Shift, spacing, and each fine run's early-to-late drift | ≤ 2% lift and 5% drag |
| Normal speed between constraints | ≤ 2% of inlet speed |
| Enforced normal residual, scaled divergence, discharge error | ≤ 10⁻⁹ each where applicable |
| Energy residual relative to summed absolute work | ≤ 10⁻⁸ |
| Drag | Positive on each fine run |

Changes use the absolute fine baseline as denominator, or the later window for drift. L/D is reported when drag is positive and has no pass threshold. A short window, an incorrect force direction, or two canceling errors can all produce an attractive ratio.

## Full-duration refinement

The [fixed-probe replay](cascade-replay.md#six-runs-per-resolution) reruns the controls below on one build. See the [fine-grid results](cascade-fine.md#matched-results) for the larger fields and pressure traverses.

**Hold the 3D port.** The corrected time integration passes the time-step test even at 512 cells. Drag still falls from 0.033709 at 256 cells to 0.016477 at 512. That is a 51.12% reduction relative to the coarser answer. The study divides by the finer answer, giving a 104.58% discrepancy against a 5% limit. The normal constraints and energy budget can close while the forces remain wrong.

Use the [individual runs](cascade-studies.csv) and [every acceptance check](cascade-checks.csv) together. Join on `revision`, `transport` and `study_grid`. The corrected runs at `e37d8d6` use the contour wall, zero explicit tangential traction, upwind transport and the design inlet. Each study uses 16 passages, discards eight and compares two four-passage windows. All four rows below have exit status 1.

| Revision | N/2 → N | Fine CL | Fine CD | Mesh CL / CD | Half-CFL CD | Checks passed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Earlier `49869cb` | 256 → 512 | 1.243841 | 0.016597 | 9.44% / 103.03% | 3.1951% | 38/43 |
| Corrected | 128 → 256 | 1.126360 | 0.033709 | 12.96% / 185.27% | 0.0050% | 39/43 |
| Corrected | 192 → 384 | 1.197369 | 0.021685 | 9.44% / 140.75% | 0.0044% | 38/43 |
| Corrected | 256 → 512 | 1.244247 | 0.016477 | 9.47% / 104.58% | 0.0430% | 40/43 |

The 256 and 384 rows have different starting grids. At 256 neither absolute increment shrinks. At 384 the drag increment grows, and translating the blade or changing the spacing changes drag by 5.05% or 7.23%. At 512 both increments shrink. The only other failed check there is the **4.31% change in lift** when marker spacing goes from 1.25 cells to 1.0. The 0.305 mm blunt base spans just 1.18 cells, so this change also introduces a second base panel. See the [controls for base and skin resolution](cascade-method.md#the-blunt-trailing-edge).

The 512-cell baseline removes 5.11 W/m in spatial advection and 3.33 W/m in molecular diffusion. The first figure includes 2.49 W/m near the blade. Energy residuals for all six cases in the 512 study are below 6 × 10⁻¹¹ W/m. The later change to arc-length weighting affects the between-point diagnostic and nonzero skin traction. The table preserves each revision's native diagnostics. All coefficients above use `cf=0`.

```sh
for n in 256 384 512
do
    ./target/bw cascade --study --set grid="$n" --set pitches=16 --set transport=upwind --json > "target/upwind-$n.json" || test "$?" = 1 || exit 1
done
```

The [field measurements](cascade-field.md) compare pressure, momentum and wake profiles. The [body-fitted solver](cascade-reference.md) provides an independent discretization at matching incidence and solidity. Its no-slip wall differs from the Cartesian wall. The [fitted slip control](cascade-slip.md) isolates part of that difference. Neither discretization has established mesh-independent drag. Use matched probe coordinates, pressure gauge, operating point and averaging window before comparing local data.

### Does a nonnegative advection loss help?

The [dissipative operator](cascade-method.md#a-spatial-advection-check) reduces the last mesh discrepancy in drag from 104.58% to **90.65%**. It still exceeds the 5% limit by a factor of 18. The 512-cell runs differ in drag by just 3.77% between the two transport schemes, yet each changes far more under grid refinement.

These six-case studies at `2b38375` repeat the 16-passage protocol. In the loop above use `--set transport=dissipative` and a distinct output filename for each grid. All three studies returned exit 1.

| N/2 → N | Fine CL | Fine CD | Mesh CL / CD | Half-CFL CD | Checks passed |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 128 → 256 | 1.132380 | 0.032598 | 13.46% / 211.58% | 0.0071% | 39/43 |
| 192 → 384 | 1.200099 | 0.021250 | 9.93% / 148.48% | 0.0090% | 40/43 |
| 256 → 512 | 1.246676 | 0.017098 | 9.17% / 90.65% | 0.0040% | 40/43 |

At 512 the three failures are lift and drag under refinement and a **3.07% lift change** when tightening the markers. None of the changes to time step, phase or drift at this resolution exceeds its limit. The [drag budget](cascade-budget.md#separate-the-terms-over-16-passages) and [local work maps](cascade-local.md) separate the contributing terms for the baseline upwind method.

## Earlier transient results

The remaining tables preserve the original [64 runs](cascade-results.csv) for comparison. They predate the stage corrections and use different time integration. Commands run on the current tree exercise the same settings with the new solver.

### Separating wall and transport effects

Each row uses the same section, 256 × 512 grid, eight passages and CFL 0.35. The short window isolates changes cheaply and fails the full-transit rule. The volume forces use the original polygon, while contour forces use the interpolated skin. The comparison changes both the boundary condition and its discretization. It cannot uniquely assign the discrepancy in the 3D rig.

| Wall | Transport | CL | CD | L/D | Advection | Near blade | Viscous | Wall | Time |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Volume | Limited | 0.5797 | 0.14366 | 4.04 | 72.40 | 18.25 | 2.70 | 7.11 | 29.18 |
| Volume | Upwind | 0.9718 | 0.13702 | 7.09 | 18.72 | 10.05 | 3.72 | 9.58 | 0.01 |
| Contour | Limited | 1.1063 | 0.04278 | 25.86 | 31.02 | 15.60 | 2.08 | ≈ 0 | 5.85 |
| Contour | Upwind | 1.1269 | 0.03418 | 32.97 | 12.49 | 6.07 | 2.85 | ≈ 0 | 0.01 |
| Contour with cf = 0.00365 | Upwind | 1.1132 | 0.03888 | 28.63 | 12.21 | 5.73 | 2.85 | 1.60 | 0.01 |

The final five columns are signed rates in **W per metre of span in the translating frame**. Advection, viscosity and wall work measure energy removed, using the initial velocity of each stage dotted into the corresponding momentum increment. The time column is an input from the exact quadratic remainder of the discrete update. Near-blade work is **already included** in advection. It sums departures from centered fluxes on outgoing faces at indices supporting either velocity component of the quarter-point samples. Different kernel widths cover different regions. Some faces can return energy to the grid.

```text
storage = drive + reset + time − wall − advection − viscous
```

Storage comes from the measured endpoint kinetic energies. Drive is the uniform force enforcing discharge, and reset is the fringe work. Pressure gradients do no work on discrete divergence-free stage inputs. The absolute imbalance in these five runs stayed below 10⁻⁸ W/m. This budget includes the fictitious interior and describes the numerical update. It cannot partition the shaft power in the 3D calculation.

```sh
for wall in volume contour
do
    for transport in limited upwind
    do
        ./target/bw cascade --set grid=256 --set pitches=8 --set wall="$wall" --set transport="$transport" --json
    done
done
./target/bw cascade --set grid=256 --set pitches=8 --set cf=0.00365 --json
```

### Full 16-passage studies

The [case data](cascade-results.csv) include the input settings, force coefficients, both averaging windows and transport diagnostics. These two runs use the design-speed inlet. They both fail only the mesh checks at 256 cells. All other checks pass on the four fine runs in each study.

| Wall | N | CL | CD | L/D | Between-point RMS (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Contour | 64 | 0.84536 | 0.13416 | 6.30 | 0.949 |
| Contour | 128 | 0.98029 | 0.09616 | 10.19 | 0.580 |
| Contour | 256 | 1.12640 | 0.03370 | 33.43 | 0.235 |
| Sharp | 64 | 0.79465 | 0.11859 | 6.70 | 1.510 |
| Sharp | 128 | 0.93445 | 0.07798 | 11.98 | 0.894 |
| Sharp | 256 | 1.11232 | 0.03162 | 35.17 | 0.308 |

| 256-cell CD sensitivity | Half CFL | Half-cell shift | Wall spacing | Baseline drift |
| --- | ---: | ---: | ---: | ---: |
| Contour | 0.081% | 1.41% | 3.33% | 0.89% |
| Sharp | 0.104% | 2.94% | 1.39% | 0.09% |

The sharper interpolant reduces the flat-plate impulse error and the spacing sensitivity here, but also increases pointwise normal leakage. Keep both in the comparison. On the same blade at 1/100 speed (Re ≈ 1,322), `sharp` passed all the checks except the 9.40% drag change under mesh refinement. At 1/1,000 speed (Re ≈ 132), `contour` gave CL 0.35025 → 0.35969 and CD 0.43842 → 0.43422 from 128 to 256. The 2.62% lift change still exceeds the 2% limit. These are numerical controls at different Reynolds numbers.

```sh
./target/bw cascade --study --set grid=256 --json
./target/bw cascade --study --set grid=256 --set wall=sharp --json
./target/bw cascade --study --set grid=256 --set wall=sharp --set axial=0.0945662 --set tangential=0.29411 --json
./target/bw cascade --study --set grid=256 --set axial=0.00945662 --set tangential=0.029411 --json
```

### Finer exploratory runs

Use eight passages to compare resolution at fixed physical duration. The following runs all use `wall=contour`, `transport=upwind` and the nominal inlet. Each shifted case moves the blade half a cell in pitch. Each closer-spacing case reduces panel length from 1.25 cells to 1.0. See [all 64 recorded cases](cascade-results.csv) for exact settings, including the equivalent sharp-wall trials through 384 cells. The CSV includes selected diagnostic runs from development with the same numerical operators as the released options. It omits superseded methods.

| N × 2N | CL | CD | L/D | Shifted CD | Closer-spacing CD |
| --- | ---: | ---: | ---: | ---: | ---: |
| 128 × 256 | 0.97916 | 0.09637 | 10.16 | 0.09832 | 0.08192 |
| 192 × 384 | 1.08142 | 0.05269 | 20.53 | 0.05325 | 0.04949 |
| 256 × 512 | 1.12687 | 0.03418 | 32.97 | 0.03243 | 0.03168 |
| 384 × 768 | 1.19653 | 0.02143 | 55.84 | 0.02378 | 0.02313 |
| 512 × 1024 | 1.22990 | 0.01874 | 65.64 | 0.01848 | 0.01858 |

```sh
for n in 128 192 256 384 512
do
    ./target/bw cascade --set grid="$n" --set pitches=8 --json
    ./target/bw cascade --set grid="$n" --set pitches=8 --set phase=0.5 --json
    ./target/bw cascade --set grid="$n" --set pitches=8 --set spacing=1 --json
done
```

The last two grids differ by 2.71% in lift and 14.36% in drag, using the finer value as denominator. At 512 cells, shifting the blade changes drag by 1.39% and closer spacing changes it by 0.86%. The closer spacing also changes **lift by 4.24%**. Baseline drag still drifts 7.36% between the two averaging windows. The eight-passage data do not establish an asymptotic order or a physical L/D.

## Decision

Keep the planar wall and transport experimental. Resolve the nose, shear layers and finite trailing edge, vary the wall treatment separately from the mesh and compare the pressure distribution, integrated force and wake deficit at fixed physical stations. Require the numerical checks on the intended operating point and resolve the remaining model differences before porting the wall to the [3D solver](moving-blades.md). The [equal-breeze desk fan trial](fan-bench.md) needs measured electrical and acoustic data.
