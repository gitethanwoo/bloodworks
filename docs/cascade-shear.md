# Tangential momentum through a flat Cartesian sheet

**Zero integrated normal flux still permits exchange of tangential momentum.** At 0.125 s both viscous cuts below approach the impulse for a single connected fluid. Independent frictionless sides would exchange zero. With viscosity removed, upwind transport leaves the aligned jump intact and smooths the diagonal jump. The corresponding diagonal impulse decreases with refinement.

Run `blood test --release -k "cascade shear"`. The [spatial checks](../pkg/flow/cascade_shear_tests.blood) use the actual [MAC transport](../pkg/flow/cascade_grid.blood) and [wall projection](../pkg/flow/cascade_wall.blood) with periodic lines of integrated panels. The [time checks](../pkg/flow/cascade_shear_time_tests.blood) also solve an exact reduction to one periodic line. This manufactured control runs entirely in tests.

## A shear layer with two possible boundary conditions

Consider alternating bands of tangent speed A and B, with density ρ, kinematic viscosity ν, and zero normal velocity. A stationary impermeable sheet separates each pair. On a straight frictionless sheet the tangential traction on each side is zero. The constant velocities satisfy both the physical stress and the [vector-Laplacian slip](cascade-slip.md) conditions exactly. Each band retains its initial momentum. Removing the sheets gives a second analytic control. The convective derivative vanishes and tangent speed T solves the periodic heat equation.

In the pitch–axial box P × 2P let h = P/N. The normal coordinate y, period H, layer width ℓ and total length L of all sheets are

| Cut | Unit tangent | y | H | ℓ | L |
| --- | --- | --- | --- | --- | --- |
| Aligned | (1, 0) | z | P | h | 4P |
| Diagonal | (1, 1)/√2 | (z − x)/√2 | P/√2 | h/√2 | 4√2 P |

Each band has width H/2. Use coordinates relative to a grid corner. The first A band begins at y = φℓ modulo H. Here φ translates the pattern by a fraction of a **normal layer**. The reset is off and `cf=0`. Hold mean axial speed at its initial value, zero or (A + B)/(2√2).

Let mₛ be the fraction of layer s occupied by A and Δ = A − B. Initially Tₛ = B + mₛ Δ, giving exact MAC face averages. The horizontal field is (Tₖ, 0). For the diagonal,

```text
v[j,k] = T[k−j−1]/√2       w[j,k] = T[k−j]/√2       indices modulo N
```

The two velocity differences in the discrete divergence cancel. A diagonal panel runs one cell in x and one in z. Translation by that pair of steps leaves the field unchanged, so every panel on a loop carries the same integrated normal flux. The loop winds twice around pitch and once axially. Its net flux is zero because the two mean components agree. The pressure and normal projections therefore leave these fields unchanged to roundoff. The tests check every panel, including those whose flux follows from the others. This proves panel impermeability for the control. It does not require pointwise zero normal speed between samples.

## What crosses the cut

Measure momentum on side A by weighting each staggered component by its unit tangent component and its own overlap mₛ, then summing with mass ρh² per unit span. In layer coordinates this gives

```text
M_A/L = ρℓ/2 Σₛ mₛ Tₛ           I(t) = [M_A(0) − M_A(t)]/L    [Pa s]
```

I is the impulse transferred from A to B per sheet area, averaged over all sheets. At a mixed face the grid stores just one velocity, so this is an overlap-weighted diagnostic. The wall has zero tangential reaction. The opposite changes in the two bands measure an internal exchange.

The flux Fₛ of tangent momentum divided by density points towards increasing y, between layers s and s + 1. On the diagonal, the two transports between those layers have the same carrier speed (Tₛ + Tₛ₊₁)/(2√2) and opposite directions. Their centred fluxes cancel. Their upwind corrections use opposite three-point curvatures, leaving

```text
Cₛ = Tₛ₋₁ − 2Tₛ + Tₛ₊₁
Fₛ = −ν (Tₛ₊₁ − Tₛ)/ℓ  +  |Tₛ + Tₛ₊₁| (Cₛ₊₁ − Cₛ)/24
dTₛ/dt = (Fₛ₋₁ − Fₛ)/ℓ
```

Drop the second term for the aligned cut. This layer form holds for arbitrary speeds, including reversals. It preserves the mean and the divergence-free pattern. The initial equivalent stress is τ = ρ/2 Σₛ (mₛ − mₛ₊₁) Fₛ in Pa. Since total momentum is conserved, the initial kinetic power removed per sheet area is Δτ in W/m². The tests check that identity separately for each operator.

For φ = 0 a sharp jump gives

```text
τ_viscous = ρν Δ/ℓ          τ_upwind = 0 (aligned) or ρ |A+B| Δ/12 (diagonal)
```

For a subcell shift put p = 1 − φ, q = φ, D = |Δ|, S = |A + B|. Only four pairs per period have nonzero differences in overlap. Substitution gives

```text
τ_viscous = ρν Δ (p²+q²)/ℓ
τ_upwind, diagonal = ρ Δ [p(2p−q) max(S,qD) + q(2q−p) max(S,pD)]/24
```

For same-sign speeds the upwind factor relative to φ = 0 is 1 − 3pq, reaching 1/4 at half a layer. For the speeds and density below this reduces the diagonal upwind stress from 0.3125 to 0.078125 Pa. The tests check N = 16 and 32, φ = 0, 1/4, 1/2 and 3/4, interchanged speeds and reversed flow.

With A = 1 and B = −1 m/s at φ = 0 the carrier at the jump is zero. The next stencil still reaches across it. Its flux of 1/6 m²/s² changes the first A velocity even though the initial net transfer is zero.

## Impulse at fixed time

Set P = 1 m, ρ = 1.25 kg/m³, ν = 1/128 m²/s, A = 2 m/s, B = 1 m/s and φ = 0. All entries are I at t = 1/8 s in Pa s. The combined columns evolve both operators together. The aligned upwind-only result is identically zero.

| N | Aligned, viscous alone or combined | Diagonal, upwind alone | Diagonal, viscous alone | Diagonal, combined |
| ---: | ---: | ---: | ---: | ---: |
| 16 | 0.01565301 | 0.01362781 | 0.01860655 | 0.02349715 |
| 32 | 0.02045973 | 0.00867975 | 0.02130975 | 0.02216830 |
| 64 | 0.02168545 | 0.00538017 | 0.02186434 | 0.02198441 |
| 128 | 0.02195205 | 0.00328638 | 0.02199548 | 0.02201071 |
| 256 | 0.02201710 | 0.00198957 | 0.02202789 | 0.02202979 |
| 512 | 0.02203327 | 0.00119759 | 0.02203596 | 0.02203620 |

The table uses `shear_impulse` with 2N + N²/64 equal Heun steps. At N = 16 all six histories were also advanced on the full two-dimensional grid with the wall projection at both stages. The final impulses agree with the layer reduction within 10⁻¹² Pa s. The viscous-only check subtracts the inviscid increment on each identical stage input before projection.

Integrate the odd Fourier modes of the connected-fluid heat solution over the A half-period to obtain

```text
I_heat = ρ Δ H [1/8 − Σ_{j positive odd} exp(−4π²j²νt/H²)/(π²j²)]
```

This is 0.02203866 Pa s for both periods to the precision shown. For every nonzero table entry, halving the step changes I by less than 1% of its distance from the connected-fluid solution (zero for upwind alone).

For diffusion alone the Heun multiplier of mode j is 1 − r + r²/2 with r = 4ν dt sin²(πj/N)/ℓ². Applying that multiplier to the discrete square wave with odd-mode weights 1/[N sin(πj/N)]² recovers all diffusion-only impulses within 10⁻¹² Pa s. Here 0 ≤ r ≤ 1/2. Each fixed mode converges to its heat solution and the other modes are bounded by the initial square-wave tail. Thus diffusion across the common stencil persists under refinement.

Both combined results are within 0.025% of the connected-fluid value at N = 512. The grid-independent initial upwind rate on a sharp diagonal jump does not imply persistent impulse at fixed time.

**Boundary implication.** To model independent frictionless sides, a revision would need separate velocity traces, one-sided viscous fluxes with zero tangential traction, and advective reconstructions that respect the cut. Normal projection alone leaves these shared stencils intact. This test isolates a boundary condition on a flat sheet. It gives no estimate of the change in load on a curved blade.
