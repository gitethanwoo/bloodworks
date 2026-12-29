# Separate tangential velocities on cut Cartesian cells

**The two sides keep their momentum in the flat-sheet controls.** The [common grid](cascade-shear.md) exchanged momentum through shared transport stencils even at zero integrated wall flux. Splitting the mass and fluxes at the cut preserves both uniform streams, including at fractional shifts. Nonconstant velocities still advect and diffuse on each side.

Run `blood test --release -k "cascade traces"` and `blood test --release -k "cascade shear"`. This is a test-only tangential transport operator. An analytic, divergence-free velocity supplies its face fluxes. The trial leaves the production pressure projection, wall and time step unchanged.

## Geometry and two traces

The [clipping tests](../pkg/flow/cascade_traces_tests.blood) use the existing periodic N × 2N grid with pitch 1 m and h = 1/N. Run separately on squares centred at pitch-velocity sites and at axial-velocity sites. The two runs measure the same tangential quantity at different staggerings. Their powers must be reported separately.

In cell coordinates, sheets lie at z − m x = φ + j N/2, for slopes m = 0, 1, 2. The two sides occupy alternating bands. Clip each square against both bands and retain each fragment area V. The area below a cut is the integral of a trapezoidal density, the sum of two uniform intervals of lengths 1 and m. Clip the outgoing pitch and axial faces separately to get the shared open lengths αh. A coincident wall closes the face. No momentum stencil crosses the wall.

Each fragment has its own tangential velocity. A site inside its band, including the wall itself, is an independent value. A fragment whose site falls outside its band uses **only sites inside that same band**. Move one cell horizontally towards the band and b cells vertically towards it. The two target sites are separate. Take b = 1 unless the vertical move requires two steps at slope 2. Give the vertical target weight λ = 1/(1 + bm) and the horizontal target 1 − λ. Their weighted location has the original tangential coordinate. A horizontal sheet uses only the vertical target.

Call this interpolation P. Each row sums to one. Transfer integrated rates back with Pᵀ and use diagonal masses M = diag(Pᵀ V) at unit density. Every active mass in the tests is at least h²/2. Integrating the two constant traces over the original MAC **face lengths** reproduces the one-value [shear fixtures](../pkg/flow/cascade_shear_tests.blood). The separate rates vanish with both centred and donor-cell advection for reversed flow, counterflow and shifts 0, 1/4, 1/2, 3/4 and 33/64.

## Why the outside site matters

At 45°, φ = 1/2 − ε and ε = 1/64, a pitch-velocity square has a triangular fragment of area ε²h²/2 with two openings of length εh. Keeping the exterior grid centre as a separate velocity gives the wrong sign of diffusion for a smooth Neumann cosine. At the exterior site the sampled speed is T₀ = cos(2πh(1 − ε)). Both adjacent sites have T₁ = cos(2πhε). The computed acceleration is

```text
4 ν (T₁ − T₀)/(ε h²) > 0              exact continuation = −8π²ν T₀ < 0
```

At N = 128 the ratio is −62.06. After interpolation and transfer, the ratio at the first retained site is +0.999793 against the exact acceleration there. The raw fragment's mass divided by the sum of its viscous conductances is ε h²/(4ν). The minimum corresponding scale after transfer is h²/(4ν), the ordinary full-cell value in this control.

## Momentum and energy

For a shared opening i → j let Q be the signed area flux in m²/s and t = P u the fragment velocities. Add −F to i and +F to j. Use d = 0 for centred transport and d = |Q|/2 for first-order donor transport. The latter checks isolation with a dissipative flux. Neither rule reconstructs across the cut.

```text
F = Q (tᵢ + tⱼ)/2 + (ν α + d) (tᵢ − tⱼ)
M du/dt = Pᵀ R(t)                     R = sum of the signed face contributions
```

Each side conserves momentum independently by pair cancellation and P 1 = 1. The centred contribution to work telescopes because the carrier has zero net flux on every fragment. Taking the dot product with u gives

```text
d(½ uᵀ M u)/dt = −Σ (ν α + d) (tᵢ − tⱼ)² .
```

The identity uses the diagonal mass. Its energy exceeds the energy of the interpolated fragment averages by ½ Σ V λ(1 − λ) (uₓ − u_z)², with uₓ and u_z the two source values of each interpolation. The [work test](../pkg/flow/cascade_traces_mode_tests.blood) checks this difference and both sides' momentum and power through an implicit midpoint step with frozen Q. The weighted sum of |Q|/2 + d + ν α bounds half the absolute row sum. The chosen step limits the midpoint iteration's contraction factor to 1/5. Perturbing all transported values on the opposite side leaves the first side's rates unchanged.

## A two-dimensional manufactured velocity

Use metre coordinates relative to a grid corner. Define r = √(1 + m²), s = (x + m z)/r, y = (z − m x − φh)/r, κ = 2πr per metre, θ = κs, η = 2κy. With speeds (U, A) of (0.5, 1) and (−0.25, 0.5) m/s on the respective sides, use

```text
ψ = U y + A sin θ sin η /(2κ)
T = ∂ψ/∂y = U + A sin θ cos η       normal speed = −∂ψ/∂s
advective acceleration = −κ A cos θ (U cos η + A sin θ)
viscous acceleration   = −5νκ² A sin θ cos η
```

Both the normal velocity and the normal derivative of T vanish at the sheets. Streamfunction differences at the clipped endpoints supply Q. The two wavelengths differ so the diagonal case exercises variation in both grid directions. Compare the tangential rates before pressure, with ν = 1/128 m²/s. Measure each acceleration error in the M-weighted norm divided by its exact continuum L² norm. Compare viscous loss on each 1 m² side with 5νκ²A²/4 per unit density.

The table gives worst relative errors in percent for centred transport over both sides, both staggerings and φ = 0, 1/4, 1/2 and 33/64. The largest measured net carrier flux on a fragment was below 2 × 10⁻¹⁶ m²/s.

| Slope | N | Advection (%) | Diffusion (%) | Viscous loss (%) |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 16 | 10.899 | 4.463 | 8.069 |
| 0 | 32 | 2.434 | 1.087 | 1.611 |
| 0 | 64 | 0.581 | 0.273 | 0.340 |
| 0 | 128 | 0.143 | 0.068 | 0.077 |
| 1 | 16 | 30.319 | 10.229 | 13.750 |
| 1 | 32 | 8.001 | 2.628 | 3.143 |
| 1 | 64 | 1.935 | 0.660 | 0.727 |
| 1 | 128 | 0.469 | 0.165 | 0.173 |
| 2 | 16 | 57.981 | 24.402 | 29.774 |
| 2 | 32 | 19.397 | 7.154 | 7.377 |
| 2 | 64 | 6.021 | 2.891 | 1.721 |
| 2 | 128 | 2.084 | 1.836 | 0.409 |

At N = 128, slope 1 and φ = 1/4, on the pitch staggering of side one, retaining the outside sites gave 8.37% advection and 6.11% diffusion errors. Transferring them gave 0.46% and 0.16%. The donor-cell option there added a loss equal to 20.9% of the discrete viscous loss. Blocking exchange between bands does not guarantee low damping inside them.

## A closed blade needs more geometry and a pressure solve

The [189 mm section](../app/bw/fan01_sections.blood) already has **two exterior openings on a single face at N = 512**. In mm, put x = −arc, pitch P = 189 × 2π/9, h = P/512, x₀ = (min x + max x − P)/2 and z₀ = min z − 0.75P. On the unshifted axial-velocity dual grid the horizontal face at z₀ + 505.5h spans x₀ + [365, 366]h. Its z is 68.954416 and x runs from 31.807806 to 32.065515. Bisect z on the [Hermite skin](../pkg/flow/cascade_panels.blood) between zero-based samples 63 and 64, using cumulative polygon length. This gives x = 31.886075. The straight base from 64 to 0 crosses at x = 31.950777.

The straight-band clip allows only one interval per side. A blade implementation would need separate connected fragments and openings, a varying wall frame with the appropriate tangential traction, and pressure and discharge constraints paired with the split masses. The current periodic pressure projection assumes a single velocity at each full-grid site. This trial supplies the carrier analytically and tests a frozen step. It cannot establish stability of a coupled solver or predict a change in blade loading.
