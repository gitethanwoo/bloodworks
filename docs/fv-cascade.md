# Pressure-Robust 2nd-Order Body-Fitted Finite-Volume Cascade Solver (`pkg/flow/fv/`)

## Why a New Body-Fitted FV Solver Was Needed

Two independent bottlenecks blocked Milestone 3 (`<= 2%` lift change, `<= 5%` drag change, `<= 1%` half-CFL change) in the existing 2D FAN-01 cascade solvers (`c = 64.3325 mm`, `P = 131.9469 mm`, `gamma = 61.72 deg`, `U_in = 30.894 m/s`, incidence `+10.45 deg`, `Re_c = 132,206`, `R_LE = 0.470 mm`):

1. **Uniform cut-cell (`pkg/flow/cut/`):** At `N = 128..512`, the leading edge (`R_LE = 0.470 mm`) and boundary layer (`delta_99(0.1c) = 0.280 mm`) are sub-cell or 1-cell wide (`R_LE/h = 0.46..1.82`). Uniform Cartesian resolution to meet the standard CFD floor (`R_LE/dx >= 8..15`) requires `N >= 4,700` (`> 44M` cells).
2. **`CR1/P0` triangular reference (`pkg/flow/reference/`):** Non-pressure-robust `CR1/P0` elements suffer transverse pressure-gradient leakage (`2.78%` / `1.16 W/m` in straight-channel acceleration, `56-57%` in curved blade buoyancy), up to `58 deg` wall ray skew, and `O(h)` upwind jump dissipation (`83.2%` of drag at `H = 128` in `laplacian-slip`, causing a `70.8%` drag jump from `H = 64 -> 128`). In addition, model-free 2D DNS at `Re_c = 132,206` is physically chaotic (`13.9%` lift / `13.4%` drag window swings).

## Architecture (`pkg/flow/fv/`)

Pure Blood (`caps: []`), zero external dependencies, zero lint findings:

- [`mesh.blood`](../pkg/flow/fv/mesh.blood): 100% pure-quad (`tris = 0`) orthogonal boundary-layer O-grid across `H = 16..128`, with target-aligned collar extrusion (`max_wall_skew < 27 deg`), wall layers and nose and tail panels that can be packed for the turbulence model, matching outer periodic rectangle counts (`nx = 3h/8`, `nz = 11h/16`), exact unwrapped periodic `d_lr`, skewness offsets, and interior-only LSQ inverse matrices (`lsq_p`, `lsq_u`).
- [`grad.blood`](../pkg/flow/fv/grad.blood): Exact interior-only LSQ pressure gradients, conservative Green-Gauss pressure gradient (`fv_grad_p_cons`, exact to roundoff on all linear pressure fields and identically conserving `sum_i A_i grad(p)_i == sum_wall p_w S_w`), interior-only velocity gradients (`fv_grad_u_int`), and Venkatakrishnan limiter.
- [`factor.blood`](../pkg/flow/fv/factor.blood): Sparse Cholesky factorization, on one nested-dissection order per grid, of the weighted orthogonal pressure Laplacian (`fv_pressure_factor_d`) and CG for the implicit Helmholtz + sponge solves, preconditioned by a cached Cholesky factor (no-slip) or 2x2 block Jacobi (slip).
- [`step.blood`](../pkg/flow/fv/step.blood): 2nd-order incremental pressure-correction stepper with AB2 convection (`.Central`, `.LinearUpwind`, `.LimitedUpwind`), L-stable variable-`dt` BDF2 implicit viscosity + implicit sponge, `(4/3, -1/3)` quadratic wall-shear stencil (linear with `SA-neg`, whose first cell is in the viscous sublayer), Choi (1999) `dt`-independent Rhie-Chow with a SIMPLEC momentum diagonal that stays stable on thin cells, weighted sparse-Cholesky preconditioned BiCGSTAB projection, and zero per-step heap allocations (`FvScratch`).
- [`sa.blood`](../pkg/flow/fv/sa.blood): NASA TMR `SA-neg` (Allmaras-Johnson-Spalart 2012) one-equation Spalart-Allmaras eddy-viscosity model with exact periodic wall distances, implicit M-matrix Gauss-Seidel transport, and conservative symmetric Reynolds-stress coupling.
- [`cascade.blood`](../pkg/flow/fv/cascade.blood): 2D cascade driver matching `pkg/flow/reference/loads.blood`'s mixed-out `(C_L, C_D)` frame and discrete momentum residual accounting.

## Verification Benchmarks (`pkg/flow/fv/verify_tests.blood`)

| Control | `pkg/flow/fv` | `CR1/P0` Reference |
|---|---|---|
| Straight-channel constant acceleration | `< 1e-11` velocity & wall-pressure error, `< 1e-12 W/m` dissipation | `2.78%` (`0.12 m/s`), `1.16 W/m` |
| Curved FAN-01 blade hydrostatic buoyancy | `< 1e-11` force error | `56-57%` force error |
| Laminar Poiseuille channel (no-slip) | `O(h^2)` velocity & wall shear | — |
| Taylor-Green vortex | `O(h^2)` velocity | — |
| Turbulent channel, `Re_tau = 590`, `SA-neg` | mean velocity within 3% of direct simulation at six heights, `y+ = 5..417` | — |

The channel data are the `chan590.means` profile of Moser, Kim and Mansour (1999), at `Re_tau = 587.19`. A channel with its first cell at `y+ = 3` gives at least 3% too little flow, so the test also shows why the wall layer has to be thin.

## 2D FAN-01 Cascade Convergence Results (189 mm Mid-Span Section)

Changes are relative to the finer grid. The Milestone 3 limits are 2% in lift, 5% in drag, both shrinking, and 1% for half the CFL number.

### 1. Full Operating Reynolds Number (`Re_c = 132,206`, `SA-neg` RANS, `.LimitedUpwind`, 16 passages)

| Mesh | Cells | Mean `y+` | `C_L` | Change | `C_D` (`p`, `v`) | Change | `mom_res` |
|---|---|---|---|---|---|---|---|
| `H = 32` | 2,244 | 1.02 | `1.1086` | — | `0.03571` (`0.0252`, `0.0105`) | — | `0.0050 N/m` |
| `H = 48` | 4,998 | 0.65 | `1.1339` | +2.23% | `0.03007` (`0.0196`, `0.0105`) | -18.73% | `0.0020 N/m` |
| `H = 64` | 8,840 | 0.48 | `1.1405` | +0.58% | `0.02885` (`0.0185`, `0.0104`) | -4.25% | `0.0010 N/m` |
| `H = 96` | 19,788 | 0.31 | `1.1459` | **+0.47%** | `0.02819` (`0.0179`, `0.0102`) | **-2.32%** | `0.0015 N/m` |

Loads are constant to four digits from the tenth passage. Half CFL at `H = 64` over eight passages changes lift and drag by less than 0.001%.

That table is from the time stepper, on an earlier grid, before its rays were smoothed outward and then straightened (see "Against measured blades" and "Crowded rows"). On that grid the steady solver matched it within 0.05% at all four sizes. On the present grid the steady solver gives:

| Mesh | Cells | Rounds | Time, one core | `C_L` | `C_D` |
|---|---|---|---|---|---|
| `H = 32` | 2,244 | 199 | 0.3 s | `1.1132` | `0.03510` |
| `H = 48` | 4,998 | 277 | 0.8 s | `1.1328` | `0.02966` |
| `H = 64` | 8,840 | 429 | 2.2 s | `1.1405` | `0.02850` |
| `H = 96` | 19,788 | 800 | 9.6 s | `1.1412` | `0.02793` |
| `H = 128` | 35,088 | 1,306 | 28 s | `1.1412` | `0.02778` |

The time stepper was run again on this grid at `H = 32`: `1.11323` and `0.035096` after 54,375 steps, within 0.01% of the steady solver in both.

**The full doubling from `H = 64` to `128` changes lift by 0.07% and drag by 2.6%, within both limits.** The doubling before it, `H = 48` to `96`, changes them by 0.74% and 6.2%.

### The steady solver

[`steady.blood`](../pkg/flow/fv/steady.blood) solves the same discrete equations with no time history. Each cell takes its own pseudo-step, and upwind transport and viscosity are implicit. It stops when the momentum imbalance of all cells adds up to `1e-6` of the inlet momentum. The loads do not depend on the pseudo-step: half of it gives the same five digits at `H = 64` and `96`. Steps above CFL 5 are refused, because a few cells at the nose bounce at 10 and more. Some blades bounce there at 5 too, with the loads already steady to six digits, so when the imbalance stops falling the solver halves its own step. It is only for the turbulent case. A flow that never comes to rest, such as the laminar wake, fails as unconverged and needs the time stepper.

What made it slow or wrong before:

- **Turbulence slope.** Wall destruction grows near the seventh power of `nu_tilde`. With a fixed coefficient it bounced between two states at long steps, and the loads depended on the step. It now uses the true slope, which leaves the settled flow unchanged.
- **Pressure factor.** Each factorization found its elimination order again with hash maps, about 5 s at `H = 128`. [`order.blood`](../pkg/flow/fv/order.blood) finds it once per grid.
- **Inner precision.** Pressure was solved to seven digits each round and then thrown away. Solving to 5% each round reaches the same loads.

What set the drag error:

- **Nose and tail panels.** The nose radius is 0.470 mm. The first grid put 0.27 mm panels on it at `H = 48`, about 33 degrees each, and the drag error was nearly all pressure drag. Packing them to 0.12 mm cut the `H = 48` drag from `0.0326` to `0.0296` over eight passages. Halving the packing number again at `H = 64` changes drag by 0.03%.
- **Not the wall layer.** At `H = 48`, thinning the first cell from `y+ = 1.2` to `0.33` changes drag by 0.5%.

Unlimited transport is refused with the turbulence model. On thin cells at the blunt trailing corner, `.Central` and `.LinearUpwind` extrapolate many layers past the face and grow without bound at any time step.

This is one two-dimensional section, turbulent from the nose, in steady flow.

### Against measured blades

Herrig, Emery and Erwin tested NACA 65-series blade rows in a low-speed cascade tunnel ([NACA RM L51G31](https://ntrs.nasa.gov/citations/19930092353), 1951). Three of their rows are close to this fan: 63.5 mm chord, two chords apart, Reynolds number about 200,000. [`measured_tests.blood`](../pkg/flow/fv/measured_tests.blood) builds the blades from the report's tables I and II. The measured values are read off figures 47, 48 and 22, to about 0.2 degrees, 0.01 in lift and 0.0005 in drag. Coefficients use the inlet dynamic pressure, as the report does. All runs are at `H = 64`.

| Row | Attack | Turning, measured | Ours | `C_L`, measured | Ours | `C_D`, measured | Ours |
|---|---|---|---|---|---|---|---|
| 65-(12)10, 60° | 1.3° | 4.6° | 5.3° | `0.503` | `0.572` | `0.0162` | `0.0172` |
| 65-(12)10, 60° | 3.3° | 5.8° | 6.7° | `0.624` | `0.687` | `0.0167` | `0.0167` |
| 65-(12)10, 60° | 5.3° | 7.3° | 7.9° | `0.705` | `0.785` | `0.0121` | `0.0172` |
| 65-(12)10, 60° | 7.3° | 8.3° | 9.1° | `0.807` | `0.871` | `0.0135` | `0.0182` |
| 65-(12)10, 60° | 9.2° | 9.5° | 10.2° | `0.886` | `0.943` | `0.0156` | `0.0197` |
| 65-(12)10, 60° | 11.2° | 10.8° | 11.3° | `0.970` | `1.007` | `0.0143` | `0.0220` |
| 65-(12)10, 60° | 13.2° | 12.0° | 12.1° | `1.059` | `1.051` | `0.0134` | `0.0260` |
| 65-(12)10, 60° | 15.1° | 12.7° | 12.6° | `1.113` | `1.066` | `0.0208` | `0.0330` |
| 65-(12)10, 60° | 17.1° | 12.4° | 12.8° | `1.066` | `1.065` | `0.0518` | `0.0443` |
| 65-(12)10, 45° | 3.4° | 6.8° | 8.1° | `0.582` | `0.645` | `0.0192` | `0.0172` |
| 65-(12)10, 45° | 5.4° | 8.6° | 9.6° | `0.668` | `0.744` | `0.0154` | `0.0173` |
| 65-(12)10, 45° | 7.3° | 9.6° | 10.9° | `0.754` | `0.830` | `0.0149` | `0.0179` |
| 65-(12)10, 45° | 9.4° | 11.1° | 12.4° | `0.841` | `0.917` | `0.0164` | `0.0190` |
| 65-(12)10, 45° | 11.4° | 12.7° | 13.7° | `0.936` | `0.992` | `0.0164` | `0.0203` |
| 65-(12)10, 45° | 13.4° | 14.0° | 15.0° | `1.016` | `1.059` | `0.0150` | `0.0222` |
| 65-(12)10, 45° | 15.5° | 15.4° | 16.2° | `1.087` | `1.120` | `0.0171` | `0.0255` |
| 65-(12)10, 45° | 17.6° | 15.8° | 17.1° | `1.100` | `1.161` | `0.0235` | `0.0313` |
| 65-410, 60° | 2.1° | 1.9° | 2.7° | `0.188` | `0.316` | `0.0066` | `0.0138` |
| 65-410, 60° | 4.0° | 2.8° | 3.9° | `0.374` | `0.441` | `0.0103` | `0.0139` |
| 65-410, 60° | 6.0° | 4.2° | 5.2° | `0.479` | `0.560` | `0.0087` | `0.0144` |
| 65-410, 60° | 7.8° | 5.5° | 6.3° | `0.592` | `0.655` | `0.0100` | `0.0153` |
| 65-410, 60° | 9.8° | 6.3° | 7.4° | `0.683` | `0.747` | `0.0126` | `0.0172` |
| 65-410, 60° | 13.0° | 7.4° | 9.0° | `0.744` | `0.852` | `0.0302` | `0.0244` |
| 65-410, 60° | 15.1° | 8.2° | 9.4° | `0.746` | `0.865` | `0.0462` | `0.0370` |

Over the 24 points:

- **Turning** is 0.9 degrees high on average and 1.6 at worst. The report claims half a degree.
- **Lift** is 10% high at the median. It is within 6% from 11 degrees up on the 65-(12)10 blade, and 68% high at the lowest angle on the 65-410, where lift is small. The report claims about 5%.
- **Drag** is 35% high at the median, from 20% low to 110% high. The report says its own drag near design moved by as much as 30% with roughness and Reynolds number, and is not reliable enough to design from.
- **Stall** comes on more gently than measured. Drag is high just before it and low once in it.

At `H = 96` four of these points move by at most 0.1 degrees, 0.7% in lift and 4.3% in drag, so the grid is not the cause. The air reaches the blade within 0.1 degrees of the set angle. Turning stays below the frictionless answer in every case tested.

The likely cause is that the tested blades kept laminar flow, with separation bubbles, over much of the convex side, and this model is turbulent from the nose. That is not proven: the few points tested with a roughened nose turned the air no further. A transition model would show it. Until then, expect lift and turning to be somewhat high and drag to be about a third high near design.

The first try could not grid 27 of 72 such blades. Rays from the hollow side crossed near the thin tail. Smoothing that grows outward fixed all of them. The laminar and free-slip tables below are from the earlier grid.

### Crowded rows

Toward the hub the blades stand closer than one chord. At 124 mm the space between them is 18 mm. The grid used to refuse a pitch under 1.8 chords. It now takes 0.8 to 4: the wall layers take at most 55% of half the gap, the box grows with the depth of the blade, and straight rays join the two. Straight rays replaced ray tracing around one centre, which could not see a tight row. They also moved the `H = 32` loads closer to the fine grid. `H = 32` is not enough near the hub, where it fails to settle.

[The whole fan](fan01.md#the-fan-from-viscous-slices) adds such slices up.

### 2. Model-Free Laminar No-Slip (`Re_c = 1,322`, `nu_scale = 100`, pure `.Central` zero upwind)

| Mesh | Cells | `C_L` | Change | `C_D` (`p`, `v`) | Change | `B*C_D` vs `V` | `mom_res` |
|---|---|---|---|---|---|---|---|
| `H = 32` (16p) | 1,972 | `0.42672` | — | `0.14349` (`0.0645`, `0.0790`) | — | `124.5 W` vs `86.9 W` | `< 0.0001 N/m` |
| `H = 48` (16p) | 4,386 | `0.38264` | -11.52% | `0.13847` (`0.0611`, `0.0774`) | -3.63% | `122.3 W` vs `91.0 W` | `< 0.0001 N/m` |
| `H = 64` (24p) | 7,752 | `0.36785` | -4.02% | `0.13654` (`0.0599`, `0.0767`) | -1.41% | `121.3 W` vs `93.8 W` | `0.0003 N/m` |

Half CFL at `H = 32` changes lift and drag by less than 0.001%. Drag meets its limit. Lift does not. At `H = 64` the wake is unsteady and lift is still moving after 24 passages.

### 3. Free-Slip Control (`Re_c = 132,206`, `.LimitedUpwind`, 16 passages vs `CR1/P0` `laplacian-slip`)

| Solver / Mesh | Cells | `C_L` | `C_D` | `B*C_D` | `V` |
|---|---|---|---|---|---|
| `pkg/flow/fv` `H = 16` | 510 | `1.1318` | `0.04572` | `34.83 W` | `0.23 W` |
| `pkg/flow/fv` `H = 32` | 1,972 | `1.1881` | `0.01855` | `14.20 W` | `0.49 W` |
| **`pkg/flow/fv` `H = 48`** | **4,386** | **`1.3332`** | **`0.00798`** | **`5.90 W`** | **`0.46 W`** |
| `CR1/P0` `H = 64` | 17,764 | — | `0.0446` | `35.1 W` | `1.6 W` |
| `CR1/P0` `H = 128` | 70,400 | — | `0.0130` | `10.6 W` | `1.8 W` |

At `H = 48`, `pkg/flow/fv` has `1.8x` less spurious drag than `CR1/P0` at `H = 128`, with `16x` fewer cells.
