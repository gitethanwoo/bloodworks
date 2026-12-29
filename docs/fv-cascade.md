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

This table is from the time stepper. The steady solver reaches the same loads and adds `H = 128`:

| Mesh | Cells | Rounds | Time, one core | `C_L` | `C_D` | Lift and drag from the time stepper |
|---|---|---|---|---|---|---|
| `H = 32` | 2,244 | 201 | 0.3 s | `1.1085` | `0.03572` | -0.01%, +0.05% |
| `H = 48` | 4,998 | 269 | 0.8 s | `1.1339` | `0.03007` | 0.00%, +0.01% |
| `H = 64` | 8,840 | 412 | 2.2 s | `1.1405` | `0.02884` | 0.00%, -0.01% |
| `H = 96` | 19,788 | 784 | 9.6 s | `1.1458` | `0.02820` | -0.01%, +0.04% |
| `H = 128` | 35,088 | 1,309 | 28 s | `1.1476` | `0.02800` | not yet compared |

**The full doubling from `H = 64` to `128` changes lift by 0.62% and drag by 3.0%, within both limits.** The doubling before it, `H = 48` to `96`, changes them by 1.05% and 6.7%.

### The steady solver

[`steady.blood`](../pkg/flow/fv/steady.blood) solves the same discrete equations with no time history. Each cell takes its own pseudo-step, and upwind transport and viscosity are implicit. It stops when the momentum imbalance of all cells adds up to `1e-6` of the inlet momentum. The loads do not depend on the pseudo-step: half of it gives the same five digits at `H = 64` and `96`. Steps above CFL 5 are refused, because a few cells at the nose bounce at 10 and more. It is only for the turbulent case. A flow that never comes to rest, such as the laminar wake, fails as unconverged and needs the time stepper.

What made it slow or wrong before:

- **Turbulence slope.** Wall destruction grows near the seventh power of `nu_tilde`. With a fixed coefficient it bounced between two states at long steps, and the loads depended on the step. It now uses the true slope, which leaves the settled flow unchanged.
- **Pressure factor.** Each factorization found its elimination order again with hash maps, about 5 s at `H = 128`. [`order.blood`](../pkg/flow/fv/order.blood) finds it once per grid.
- **Inner precision.** Pressure was solved to seven digits each round and then thrown away. Solving to 5% each round reaches the same loads.

What set the drag error:

- **Nose and tail panels.** The nose radius is 0.470 mm. The first grid put 0.27 mm panels on it at `H = 48`, about 33 degrees each, and the drag error was nearly all pressure drag. Packing them to 0.12 mm cut the `H = 48` drag from `0.0326` to `0.0296` over eight passages. Halving the packing number again at `H = 64` changes drag by 0.03%.
- **Not the wall layer.** At `H = 48`, thinning the first cell from `y+ = 1.2` to `0.33` changes drag by 0.5%.

Unlimited transport is refused with the turbulence model. On thin cells at the blunt trailing corner, `.Central` and `.LinearUpwind` extrapolate many layers past the face and grow without bound at any time step.

This is one two-dimensional section, turbulent from the nose, in steady flow. It has not been compared with a measured blade.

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
