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

The [conjugate gradient solver](../pkg/flow/cut/project_pressure_tests.blood) uses all pressure rows. Let dᵢ be the sum of the incident link weights ℓ/h. The basic preconditioner divides the residual by dᵢ on non-isolated pieces. A connected grid with at least n² fragments and a supported transform size also uses the full periodic inverse Laplacian. Write R for summing fragment residuals by square and L for the positive periodic graph Laplacian with unit weights. This gives the preconditioner

```text
Rᵀ L⁺ R + diag(sᵢ)      sᵢ = 1/dᵢ                  on every piece of a split square
                         sᵢ = max(0, 1/dᵢ − 1/4)   on a square with one piece
```

The transform already inverts a full grid, where dᵢ = 4. The remaining diagonal on a singleton accounts for its missing open length. The sum is positive definite on zero-sum residuals. If its quadratic form vanishes, Rr is constant and has zero sum, hence vanishes. The strictly positive diagonal on split squares forces every individual residual there to vanish too. The [split-square test](../pkg/flow/cut/plan_replay_tests.blood) recovers a pressure mode whose opposite values cancel under R. Storage scales linearly with graph size. The iteration limit defaults to 8192 across both solves.

The solver rebuilds fluxes when its recursive residual reaches 5% of the requested tolerance. It checks the returned velocities again after pressure gauging. The reported residual is the largest absolute net flux divided by local total open length and by the larger of peak input speed and absolute target. The default bound is 10⁻¹¹. The absolute bulk error uses the same speed scale. Zero input with zero target gives exactly zero. Isolated pieces have zero pressure and flux. Invalid inputs, infeasible targets, nonfinite arithmetic and failed convergence return errors. Geometric clipping and wall closure remain the grid builder's responsibility.

The separate maximum divergence in s⁻¹ matters for slivers. A triangle with two open sides of length εh and area ε²h²/2 multiplies its flux error per open length by 4/(εh). A small normalized residual alone gives no mesh-independent divergence bound.

The [controls](../pkg/flow/cut/project_cases_tests.blood) check the ordinary periodic MAC answer, recovery of a known gradient added to two shears, idempotence, pressure gauges and independent strips inside the same squares. One strip has width 2⁻²⁰ h and a sealed end. It stays at rest while the other carries the target.

The [baffle](../pkg/flow/cut/project_baffle_tests.blood) spans a 1 m pitch with two openings h/8 and h/4 between the same pair of fragments. Input speeds +2 and −1 m/s cancel in flux. Set B₀ = 3h/(8P) m/s. Both openings receive the same pressure correction, so the required speeds are +3 and 0 m/s. The test also reverses every sign. The table reports peak errors for the positive case.

| n | Iterations | Port speed error (m/s) | Plane bulk error (m/s) | Divergence (s⁻¹) |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 10 | 2.22 × 10⁻¹⁶ | 7.63 × 10⁻¹⁷ | 5.33 × 10⁻¹⁵ |
| 16 | 14 | 4.44 × 10⁻¹⁶ | 1.14 × 10⁻¹⁶ | 1.85 × 10⁻¹³ |
| 32 | 20 | 1.11 × 10⁻¹⁵ | 1.44 × 10⁻¹⁶ | 2.24 × 10⁻¹³ |
| 64 | 29 | 1.27 × 10⁻¹⁴ | 1.15 × 10⁻¹⁶ | 1.28 × 10⁻¹² |

The ports shrink with h. This tests the algebra as the connection narrows. Spatial accuracy at a curved wall, compatible momentum transport and time integration require separate controls.

## Reusing one blade grid

Build `let plan = open_plan(g)?` once for a fixed grid, tolerance and iteration limit. The [plan](../pkg/flow/cut/plan_tests.blood) owns a copy of the grid, precomputed link weights, connectivity, transforms and the unit axial response before pressure gauging. On a winding grid the unit solve must succeed at setup, even for subsequent free calls. Use `plan.project(input)?` for free bulk and `plan.project(input,.Some(target))?` for prescribed bulk. Each call starts from zero pressure, recomputes the drive and checks the final fluxes. A rejected step leaves no history.

Build input speeds in `plan.grid.links` order. A bare speed vector has no coordinates. Call `plan.matches(g)` before coupling a separately built grid, including after a phase or geometry change. It compares locations, walls and ordering. Each solve also verifies the pressure rows and links against the stored geometry. Rebuild the plan when the grid or solve policy changes.

The plan retains the same combined iteration cap as `open_project`, including the cost of the unit solve whenever that response is needed. For actual work count `plan.iterations` once and add each result's `iterations`. The [replay](../pkg/flow/cut/plan_replay_tests.blood) starts from the nominal velocity of the 189 mm section at phase 1/4. Before step k, add 0.002 ((13i + 7k) mod 19) − 0.018 m/s to the previous speed on link i. Increase the nominal bulk target by 0.001 (k mod 5) m/s. Both indices start at zero.

Every physical output of the planned and fresh solves agreed bit for bit through 24 steps at each size. The table counts conjugate gradient iterations, including the initial solve for the axial response.

| n | Previous solver at `22597ea` | Revised fresh solves | Plan setup | Plan total with setup |
| ---: | ---: | ---: | ---: | ---: |
| 32 | 1519 | 1176 | 26 | 578 |
| 64 | 1833 | 1414 | 32 | 678 |
| 128 | 2031 | 1483 | 34 | 701 |
| Total | 5383 | 4073 | 92 | 1957 |

In a release profile on Apple arm64 the 72 projections took 1.456 s with the previous solver, 1.147 s with revised fresh solves and 0.522 s with the plans. These are three-run medians for one method at a time, including grid and plan setup and excluding the comparison assertions. The iteration counts give a machine-independent measure of the pressure work.

For a separate check of the preconditioner change, feed those same inputs to the previous solver at each step and repeat at phases 0 and 1/2. Over the 216 comparisons the largest changes were 7.64 × 10⁻¹¹ m/s in speed and 1.93 × 10⁻¹³ m²/s in periodic pressure impulse per density. The peak area-normalized divergence rose from 1.32 × 10⁻⁴ to 1.39 × 10⁻⁴ s⁻¹ on a sliver at n = 128, phase 0. The largest plane bulk error after the change was 1.14 × 10⁻¹² m/s. These prescribed disturbances exercise repeated pressure solves only.
