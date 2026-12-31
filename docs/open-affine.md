# Does removing first-moment error fix drag?

**Keep the original solver unchanged.** Cancelling the [normal filter](cascade-open.md#reproduction)'s local error on linear velocities reduces some grid differences. It leaves the error in drag much larger than the 5% screen. At N128 a half-cell shift changes drag by 17.46%, up from 10.82% using the original filter. At N256 the shift changes drag by only 1.76% but changes lift by 8.09%. The unshifted drag changes by 112.42% on refinement. The [work audit](open-loss.md) explains why this matters even with a closed energy balance.

## A controlled change

On each opening let H be the speed minus the average of the two group-axis means, weighted by open length inside each group. On a regular mesh H already annihilates affine velocities in a local periodic chart. Near a cut it does not. In a [harmonic test](../pkg/flow/cut/affine_cases_tests.blood), two such residuals are h/8 and −h/16. The modified row reduces each below 10⁻¹² h.

Use positions in units of h. Form the two first moments d = (H x, H z) in a local periodic chart. For a row with ‖d‖ ≥ 10⁻¹⁰, fit that component of velocity to same-axis openings by weighted least squares, with weight equal to the open fraction. Subtract d dotted into the fitted gradient.

```text
K u = H u − d · grad_fit(u)
M = diag(h ℓ)
acceleration = −γ M⁻¹ Kᵀ M K u,     γ = 4 |U| / (3 h)
uᵀ M acceleration = −γ ‖K u‖²_M
```

The [fit](../pkg/flow/cut/affine_filter_tests.blood) follows open links through up to four rounds of neighbouring groups. It rejects ambiguous charts and ill-conditioned neighbourhoods. The centred weighted scatter matrix S must satisfy det S ≥ trace S and det S > 0. This bounds the inverse norm by trace(S⁻¹) ≤ 1. It does not bound the amplification of every explicit time step. The speed guard remains active at every stage.

Each constant component is in the nullspace of K. The mass adjoint thus preserves each net momentum. The tests check that adjoint, signed work, both gradient components, seam crossings and a blade update at two placements. They also compare regular rows with the original H². These checks cover the discrete operator. Enforcing affine consistency alone cannot resolve a curved near-wall velocity field.

## Force comparison

Use the same blade, pressure ramp, initial condition and grouping. Average the last eight of 16 passages at CFL 0.45. Use the current unshifted result in the denominator of both the refinement and placement changes. The limits are 2% for lift and 5% for drag.

| Cells per pitch | CL | CD | Shifted CL | Shifted CD | Grid ΔCL / ΔCD | Shift ΔCL / ΔCD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 1.026500 | 0.083951 | 0.746401 | 0.067565 | — | 27.29% / 19.52% |
| 32 | 0.959759 | 0.060134 | 1.031280 | 0.054524 | 6.95% / 39.61% | 7.45% / 9.33% |
| 64 | 1.129556 | 0.036101 | 1.151951 | 0.033368 | 15.03% / 66.57% | 1.98% / 7.57% |
| 128 | 1.287357 | 0.018104 | 1.240019 | 0.014943 | 12.26% / 99.41% | 3.68% / 17.46% |
| 256 | 1.289623 | 0.008523 | 1.393936 | 0.008673 | 0.18% / 112.42% | 8.09% / 1.76% |

The unshifted N256 lift passes the 2% refinement threshold on its own. In the half-cell placement, refining N128 to N256 changes lift by 11.04% and drag by 72.29%. Both placements must be checked.

[Runs](open-affine-runs.csv) include force coefficients, step counts, largest speeds, work rates per span and drift as a fraction of the later window. [Changes](open-affine-changes.csv) use percent. All 10 cases completed. Small changes between the last two four-passage windows do not establish spatial convergence. No time-step result from another filter transfers to these runs.

## Reproduce

Run `blood test --release -k 'affine filter' pkg/flow`. In the [long-run test](cascade-open.md#reproduction) use the following call inside `row_at`.

```blood
let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,true,.Affine,.Graph)?
```

Call `row_at(n,phase,0.45,16)` for each row and placement 0 or 0.5. For N128 allow at least 2,400 seconds on a single worker. The two N256 cases took 7,506 and 7,657 seconds on the same machine at low priority. Compute the averages from the full impulses over passages 9–16 and compare 9–12 with 13–16. The experiment is confined to test files.
