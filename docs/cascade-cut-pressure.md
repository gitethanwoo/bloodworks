# Pressure projection on cut Cartesian faces

**Each connected fluid fragment balances its own volume flux.** Two fragments of a square can have different pressures. Two openings between the same fragments can have different velocities. A prescribed axial discharge changes only the part of the flow that can pass through the domain.

Run `blood test --release -k "cut projection"`. The [test-only projection](../pkg/flow/cut/project_tests.blood) takes an [OpenGrid](../pkg/flow/cut/graph_tests.blood), one normal speed per link, and optionally a target bulk speed. It leaves the production cascade solver unchanged.

## Pressure, velocity and work

The box has pitch P = nh, length 2P and area A = 2P². On each opening e of length ℓ, positive velocity goes from fragment a to b along increasing x or axial z, including across periodic seams. The integrated divergence D has column entries +ℓ at a and −ℓ at b. Stationary walls contribute zero flux. Fragment i has divergence (Dq)ᵢ/Vᵢ where Vᵢ is its actual fluid area.

For the divergence and gradient pairing see [Quirós Rodríguez et al., §4.1](https://arxiv.org/pdf/2211.10698#page=14). Here the trial uses diagonal kinetic weights Mₑ = hℓ per unit density and span. This choice gives a pressure difference over h even for partial openings. Actual clipped volumes of staggered velocity cells can differ from hℓ. Changing those weights requires changing the pressure correction too.

Let u be the input, q the result, and c the indicator of axial openings. The returned pressure φ is the periodic pressure impulse divided by density, p Δt/ρ in m²/s. Its area-weighted mean vanishes separately on each connected component. The drive λ is an added axial speed in m/s, equivalent to a mean pressure gradient −ρλ/Δt.

```text
q = u + λ c + M⁻¹ Dᵀ φ                 qₑ = uₑ + λ cₑ + (φ[a] − φ[b])/h
D M⁻¹ Dᵀ φ = −D (u + λ c)              Dq = 0
B(q) = cᵀ M q / A                       axial discharge per nominal pitch
```

Summing Dq across a row shows that all axial planes carry the same discharge. B averages these 2n discharges divided by P. It includes the blocked fraction of the pitch in the denominator.

For free flow set λ = 0 and call the resulting linear projection F. For a target B₀ use

```text
z = F c                                B(z) = zᵀ M z / A
λ = (B₀ − B(F u)) / B(z)               q = F u + λ z .
```

Combine both pressure solutions with the same λ. A uniform velocity shift by itself could drive flow into a blocked fragment. The [connectivity check](../pkg/flow/cut/project_graph_tests.blood) counts signed axial steps along a spanning tree. If every cycle has zero net count, c is a pressure difference and B(z) vanishes. Only zero bulk is then possible. A winding cycle carries nonzero discharge by sending equal volume flux through its successive openings.

The correction is orthogonal in M to any divergence-free variation preserving the target. Consequently q uniquely minimizes the weighted squared velocity change and a second projection leaves it unchanged. Taking the M inner product with q gives the exact energy account

```text
½ qᵀ M q − ½ uᵀ M u = λ A B(q) − ½ (q − u)ᵀ M (q − u) .
```

## Numerical checks

The [conjugate gradient solver](../pkg/flow/cut/project_pressure_tests.blood) uses link weights ℓ/h, a diagonal preconditioner and all pressure rows. On a single connected grid with at least n² fragments and a supported transform size, it adds the full periodic inverse Laplacian as a preconditioner. Sum residuals by square before the transform and copy the result to each fragment afterwards. The diagonal part keeps split fragments independent. Storage scales linearly with graph size. The iteration limit defaults to 8192 across both solves.

The solver rebuilds fluxes when its recursive residual reaches 5% of the requested tolerance. It checks the returned velocities again after pressure gauging. The reported residual is the largest absolute net flux divided by local total open length and by the larger of peak input speed and absolute target. The default bound is 10⁻¹¹. The absolute bulk error uses the same speed scale. Zero input with zero target gives exactly zero. Isolated pieces have zero pressure and flux. Invalid inputs, infeasible targets, nonfinite arithmetic and failed convergence return errors. Geometric clipping and wall closure remain the grid builder's responsibility.

The separate maximum divergence in s⁻¹ matters for slivers. A triangle with two open sides of length εh and area ε²h²/2 multiplies its flux error per open length by 4/(εh). A small normalized residual alone gives no mesh-independent divergence bound.

The [controls](../pkg/flow/cut/project_cases_tests.blood) check the ordinary periodic MAC answer, recovery of a known gradient added to two shears, idempotence, pressure gauges and independent strips inside the same squares. One strip has width 2⁻²⁰ h and a sealed end. It stays at rest while the other carries the target.

The [baffle](../pkg/flow/cut/project_baffle_tests.blood) spans a 1 m pitch with two openings h/8 and h/4 between the same pair of fragments. Input speeds +2 and −1 m/s cancel in flux. Set B₀ = 3h/(8P) m/s. Both openings receive the same pressure correction, so the required speeds are +3 and 0 m/s. The test also reverses every sign. The table reports peak errors for the positive case.

| n | Iterations | Port speed error (m/s) | Plane bulk error (m/s) | Divergence (s⁻¹) |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 21 | 9.88 × 10⁻¹⁵ | 5.69 × 10⁻¹⁵ | 5.01 × 10⁻¹³ |
| 16 | 26 | 4.22 × 10⁻¹⁵ | 8.09 × 10⁻¹⁵ | 6.57 × 10⁻¹³ |
| 32 | 31 | 1.55 × 10⁻¹⁴ | 2.36 × 10⁻¹⁴ | 1.77 × 10⁻¹² |
| 64 | 42 | 2.54 × 10⁻¹⁴ | 5.44 × 10⁻¹⁵ | 1.03 × 10⁻¹² |

The ports shrink with h. This tests the algebra as the connection narrows. Spatial accuracy at a curved wall, compatible momentum transport and time integration require separate controls.
