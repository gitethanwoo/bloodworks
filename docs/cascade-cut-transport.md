# Transport through open intervals

The [private transport control](../pkg/flow/cut/transport_tests.blood) advances one scalar average per connected fluid fragment. For a balanced carrier it conserves the area integral, preserves constants, respects old neighbour bounds and cannot increase the area-weighted squared norm, up to floating-point roundoff. It uses the actual area of every fragment. **A small fragment with appreciable throughflow can set the step for the entire grid.**

## Using the control

Use the [fragment graph](../pkg/flow/cut/graph_tests.blood) in metres. Supply one signed normal speed in m/s per open interval, positive from piece a to b. The interval centre belongs to the right or upper face of a, including at a periodic seam. Two intervals on the same face can carry opposite flows. The wall has no advective flux. An isolated fragment stays fixed.

```blood
let rate = transport_rate(g,speed,tolerance)?
let dt = if rate > 0.0 { (0.4/rate).min(remaining) } else { remaining }
let r = transport_step(g,speed,q,dt,tolerance)?
```

For interval length ℓ write Q = ℓ × speed (m²/s per unit span). For piece i let Aᵢ be its area, Iᵢ and Oᵢ its incoming and outgoing flow magnitudes, and dᵢ = Oᵢ − Iᵢ. Both magnitudes sum individual intervals before cancellation. The code accepts finite dt > 0 satisfying

```text
rate = maxᵢ max(Iᵢ,Oᵢ)/Aᵢ          dt × rate ≤ 1.
```

The optional last argument is a tolerance in m/s, zero by default. The code rejects a carrier if `residual` = maxᵢ |dᵢ| / Σᵢℓ exceeds that tolerance. The denominator sums all open lengths incident on i. Pieces with no openings have zero residual. Use an explicit physical scale for a projected field, e.g. 10⁻¹¹ times the reference speed if that is the projection target. Also inspect `divergence` = maxᵢ |dᵢ| / Aᵢ in s⁻¹, which can be large on a small piece.

`r.value` contains the new averages. `r.flux` contains one signed, time-integrated scalar transfer F per opening, positive from a to b. With outward orientation for each local sum the balance is

```text
Aᵢ (q′ᵢ − qᵢ) = −Σᵢ F + dt dᵢ qᵢ.
```

Each F cancels across its two pieces. If a nonzero projection error is allowed, the last term preserves constants exactly but breaks strict conservation by `defect` = dt Σᵢ dᵢ qᵢ. The speeds are unchanged. `defect_work` = dt Σᵢ dᵢ qᵢ²/2 is the corresponding energy source. A regression introduces a known imbalance, checks both terms independently and rejects a larger bias.

## How the step stays bounded

1. Start from the upwind (donor) average Lᵢ = qᵢ + Σ incoming dt |Q| (q_donor − qᵢ)/Aᵢ. The step limit makes this a convex combination. The old value and adjacent values across flowing intervals define the local range.
2. Fit a linear slope by least squares on centroid differences across those same intervals, weighted by opening length. Unwrap the periodic seam before forming differences. A rank-one stencil resolves the slope along its line. Use the half-step trace at the opening. For outward Q and offsets r from centroid to face centre, the local displacement is sᵢ = dt Σᵢ Q r / Aᵢ. The signed correction to dt Q q_donor is dt Q ∇q_donor · (r_donor − s_donor/2), with Q oriented from a to b for the transfer.
3. Sum requested increases and decreases separately at each piece. Compare each with the area times the distance from Lᵢ to the corresponding old bound. Use the smaller allowed fraction at the two ends of each transfer, capped at one. This leaves equal and opposite corrections. `limited` counts reduced nonzero transfers.
4. Apply an energy bound per connected component of the flowing links. This keeps a disconnected loop from spending energy dissipated elsewhere. No step clips the updated scalar or increases an area.

Let C be the bounded transfer correction, cᵢ its net incoming amount divided by Aᵢ and E(q) = Σᵢ Aᵢ qᵢ²/2. Within each component the donor loss D and the additional energy of a fraction θ of the correction obey

```text
D = E(q) − E(L) + defect_work
  = ½ Σᵢ (Aᵢ − dt Iᵢ)(Lᵢ − qᵢ)² + ½ Σₑ dt |Qₑ| (q_donor − L_receiver)² ≥ 0
E(L + θ c) − E(L) = θ P + θ² R ≤ θ (P + R)       for 0 ≤ θ ≤ 1
P = Σₑ Cₑ (L_b − L_a)             R = ½ Σᵢ Aᵢ cᵢ².
```

Use θ = 1 if P + R ≤ D, otherwise θ = D / (P + R). This sufficient bound can dissipate more than the sharp quadratic bound. `fraction` reports the smallest θ. The same factor multiplies both ends of every correction throughout a component, so even distant pieces in that component share the reduction. On a four-triangle circulation with q = (0, −4, −5, −4), the local bounds alone permit energy to rise from 0.126953125 to 0.1319274902. Here θ = 0.64488017 keeps the final energy at 0.1243043613.

The independent work check uses the returned transfers and both states.

```text
spatial  = Σₑ (q_a − q_b) [Fₑ − dt Qₑ (q_a + q_b)/2]
temporal = ½ Σᵢ Aᵢ (q′ᵢ − qᵢ)²
loss     = spatial − temporal = E(q) − E(q′) + defect_work ≥ 0
```

For two momentum components, use the same frozen speeds and dt for both scalar updates. Add their losses and multiply by density for kinetic energy per metre of span. Divide by dt for mean power per metre. Limiting is componentwise. This control does not supply a projection, moving-wall work, pressure forces or a coupled time integrator.

## Refinement checks

Run `blood test --release -k "cut transport"`. The [smooth controls](../pkg/flow/cut/transport_smooth_tests.blood) use N steps of 0.375/N seconds. On a periodic 1 × 2 m rectangle the initial cell averages integrate ¼ + sin(2πx) sin(πz) exactly. Translation is at (0.75, −0.5) m/s. For the stationary wave use the discrete curl of the corner streamfunction sin(2πx) sin(πz)/(2π). This carrier is tangent to the analytic scalar contours. The two separate ribbons use exact averages of sin(2πx), with velocities −1 and 0.5 m/s and widths 2⁻²⁰ h and (1 − 2⁻²⁰) h. Both fragments occupy the same squares.

Errors are final L² differences relative to the exact fluctuation, measured separately for each ribbon. Losses are accumulated `loss` divided by the initial discrete E including the mean.

| N | Translation | Vortex | Thin ribbon | Wide ribbon | Translation loss | Vortex loss |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0.012534 | 0.0051268 | 0.016604 | 0.015339 | 0.013794 | 0.0031123 |
| 32 | 0.0021369 | 0.00064443 | 0.0038491 | 0.0044598 | 0.0017026 | 0.00036780 |
| 64 | 0.00046149 | 0.000080813 | 0.00094984 | 0.0012646 | 0.00021175 | 0.000045354 |
| 128 | 0.00010624 | 0.000010079 | 0.00025693 | 0.00036388 | 0.000026419 | 0.0000056525 |

The last refinement gives orders 2.12, 3.00, 1.89 and 1.80 respectively. The stationary case has a special symmetry. These orders apply only to the stated controls. Both two-dimensional cases retain θ = 1 throughout. At N = 128 the accumulated `donor_loss` on the same incoming states is 0.05926 and 0.01249 of the initial energy respectively.

The [wall controls](../pkg/flow/cut/transport_controls_tests.blood) show why area alone cannot set dt. In a ribbon the opening length shrinks with its area, leaving a turnover time h/|speed|. In a circulation around a grid corner a triangular piece has area (εh)²/2 and flow εh × 1 m/s. At h = 0.25 m and ε = 2⁻²⁰ the largest stable step from this bound is 1.19209 × 10⁻⁷ s. The control accepts that step and rejects one a part per million larger. The raw path performs no merging or redistribution.

## Grouped steps on a projected flow

The [grouped control](../pkg/flow/cut/transport_groups_tests.blood) keeps the original pressure graph and accepts a [grouping](cascade-groups.md) for transport. Neighbouring groups can have anchor cells more than one square apart. The raw check still requires consecutive squares. The grouped path instead validates each retained opening against the two original fragments, including its orientation, length, centre and position in the map.

```blood
let r = piece_groups(g,least)?
let f = grouped_flow(g,r,speed,tolerance,least)?
let dt = if f.rate > 0.0 { (0.4/f.rate).min(remaining) } else { remaining }
let vx = f.step(qx,dt)?
let vz = f.step(qz,dt)?
```

Supply the full projected `speed` in original link order. The optional tolerance defaults to zero and `least` to 0.5, giving a minimum area of 0.5 h². Both inputs q and returned values are **averages per group** in `r.grid.pieces` order. `f.speed[j]` equals `speed[r.links[j]]` and each returned flux uses that same retained interval order. Treat f as a frozen snapshot and rebuild it when the carrier changes.

The same tolerance applies twice. The original check catches imbalance on openings that disappear inside groups. The second check uses only the external openings of each group. Its shorter perimeter can raise the residual even if every original piece passes. The snapshot reports `raw_rate`, `raw_residual`, `raw_divergence` before grouping and `rate`, `residual`, `divergence` afterwards. Step limits, energy and defect accounting use the latter graph. Any loss from forming group averages is separate from `loss`.

For the triangular circulation, move the pieces off the seams and choose `least` = ε/4 so only the smallest triangle joins a neighbour. At the same throughflow the limiting rate falls from 2/(εh) to 4/h. The code checks the retained transfers, accepts dt = h/4 and rejects a step one part per million larger.

For the blade section at 189 mm radius, project the uniform design inlet speeds on the original open intervals at fixed design axial discharge. Use a tolerance of 10⁻¹¹ times the larger inlet speed, the default grouping and one step of 0.4/rate. Integrating the signed outward normal flux times the position relative to the group centroid gives two component means after division by area. This quadrature assumes constant speed on each opening. The test independently checks the predictor displacement against those means, then checks both scalar updates for local balance, bounds and energy.

| Cells per pitch | Phase (cells) | Pieces → groups | Links → retained | Raw rate (s⁻¹) | Group rate (s⁻¹) | Step ratio | Group dt (µs) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 24 | 0 | 1,159 → 1,142 | 2,303 → 2,286 | 639,205 | 8,958.33 | 71.35 | 44.65 |
| 24 | 0.5 | 1,159 → 1,142 | 2,304 → 2,287 | 218,355 | 8,632.85 | 25.29 | 46.33 |
| 64 | 0 | 8,167 → 8,120 | 16,293 → 16,246 | 1,020,061 | 29,209.94 | 34.92 | 13.69 |
| 64 | 0.5 | 8,164 → 8,124 | 16,286 → 16,246 | 350,017 | 26,986.10 | 12.97 | 14.82 |

Shifting by half a cell changes the raw rate by nearly a factor of three on each grid. The grouped rate falls by 3.6% at 24 and 7.6% at 64 relative to phase zero. These ratios compare allowable transport steps on frozen fields. They do not measure runtime, convergence of blade loads or the step limit of a coupled solver.
