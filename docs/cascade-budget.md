# Where the Cartesian drag change appears

**Spatial advection accounts for 52.68% of the drag decrease from 256 to 512 cells.** A second contribution of 52.00% combines reset work, storage and the mixed-out force direction. Molecular diffusion and the time correction offset the remaining 4.68%. These are contributions to an identity evaluated on two different flows. They cannot predict the effect of changing a single operator.

## Recover axial force without the reported drive

Use the [saved studies](cascade-studies.csv) at revision `e37d8d6`, transport `upwind`. The [blade-fixed frame](cascade.md#what-the-benchmark-isolates) has pitch and axial inlet velocities (U, w). Let X and Z be `pitch_n_m` and `axial_n_m`, the mean wall forces **on the fluid** per metre of span. Use pitch P and chord c in metres and ρ = 1.204 kg/m³.

The [projection](../pkg/flow/cascade_grid.blood) fixes mean axial velocity w. Summing discrete divergence along a periodic pitch makes axial flux identical at every axial face row. Each row therefore has zero mean axial velocity **defect**. The [reset](../pkg/flow/cascade.blood) multiplies that defect by a rate constant across each row. Its net axial impulse vanishes at each stage, even when its axial work is nonzero. Pitch momentum is free to change.

Transport, diffusion and the periodic pressure gradient sum to zero net force. The periodic pressure also does zero work against the divergence-free stage input, independently of its gauge. The uniform axial drive therefore supplies force −Z and power −wZ. This balance covers the whole periodic mesh, including the fictitious interior. Count the mean pressure gradient once, through the drive.

Read A, V, W, T, R and S from the `advection`, `viscous`, `wall`, `time`, `reset` and `storage` columns ending in `_w_m`. All are W/m. S measures the rate of change of kinetic energy between the window endpoints. T is the nonnegative quadratic time correction. A is signed. The stored energy balance gives

```text
S = −w Z + R + T − A − V − W
Z = (R + T − A − V − W − S) / w
```

With mass flow per span m = ρwP, resolve the force perpendicular to the mixed-out velocity (u, w) for lift and opposite that velocity for drag. The product B CD below is a force projection times speed. The stationary contour does essentially zero work at `cf=0`.

```text
u = U + X/(2m)                       B = ½ ρ c (u² + w²)^(3/2)    [W/m]
B CL = u Z − w X                     B CD = −u X − w Z
B CD = A + V + W − T + S − R − u X
```

Using only X and the work and storage columns, all 18 cases reproduce Z within 6 × 10⁻¹² N/m and CD within 8 × 10⁻¹⁴. The drive and reported residual are unnecessary. The stored quantities come from the same calculation, so this checks consistency.

## Contributions in the 16-passage runs

Select `case=fine` in each study. Divide each power by **that row's** B, then multiply by 1,000. B is 770.425, 761.579 and 754.148 W/m respectively. The wall term is below 4 × 10⁻¹⁴ W/m at `cf=0` and omitted here. Changes are finer minus coarser.

| Grid | A | V | −T | S | −R − u X | 1,000 CD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 256 | 15.85364 | 3.61071 | −0.00859 | 0.12292 | 14.13030 | 33.70897 |
| 384 | 9.82335 | 4.03786 | −0.00435 | 0.38182 | 7.44604 | 21.68472 |
| 512 | 6.77653 | 4.41032 | −0.00255 | −0.68767 | 5.98043 | 16.47706 |
| 384 → 512 | −3.04683 | 0.37247 | 0.00180 | −1.06949 | −1.46560 | −5.20766 |
| 256 → 512 | −9.07711 | 0.79961 | 0.00604 | −0.81059 | −8.14987 | −17.23192 |

The near-blade subset of A contributes 25.89% of the 256 to 512 decrease. Adding it again would double count those faces. Even the sign of a drag change cannot be inferred from A alone. In the 256 study's half-CFL control, A/B falls by 6.20 × 10⁻⁶ while CD rises by 1.69 × 10⁻⁶.

## Separating reset loss from storage

Let J be mean pitch reset force per span and H the endpoint change of pitch momentum per span divided by window duration. For Q, sum the reset rate times squared inlet velocity defect over the staggered faces and multiply by ρh², with grid spacing h. Average this nonnegative loss over the accepted stages using their time and Heun weights. Let S′ use kinetic energy relative to the inlet. Expanding the squares and using H = X + J gives

```text
Q = U J − R                     S′ = S − U H
S − R − u X = Q + S′ − X²/(2m)
```

The last term removes the change of drag projection from inlet to mixed-out velocity. Between 256 and 512, Q + S′ falls from 59.51 to 57.61 W/m and X²/(2m) rises from 48.53 to 53.61 W/m. Their difference falls from 10.98 to 3.99 W/m. Taking H = 0 would assume steady pitch momentum over the finite window.

The archived rows lack J and H. Either measurement would identify Q and S′ separately. New single-case reports and individual study cases include all four measurements in `result.perturbation`. The [solver](../pkg/flow/cascade.blood) accumulates J and Q from the same accepted reset increments as R. It measures H and S′ from the endpoint velocities over the same second half used for the forces. In Blood, older reports decode with `CascadeResult.perturbation = .None`.

| Field | Quantity | Units |
| --- | --- | --- |
| `reset_pitch_n_m` | J, reset force on fluid | N/m |
| `storage_pitch_n_m` | H, pitch momentum change per time | N/m |
| `reset_loss_w_m` | Q, loss relative to the inlet | W/m |
| `storage_w_m` | S′, kinetic energy change per time relative to the inlet | W/m |

Check H − X − J, Q − U J + R and S′ − S + U H independently against zero. S still comes from `result.energy.storage_w_m`. The four new measurements also give the drag budget directly.

```text
B CD = A + V + W − T + Q + S′ − X²/(2m)
```

For a short check, run `./target/bw cascade --set grid=24 --set pitches=2 --json`. J = 0.396467 N/m and H = −6.680996 N/m give X = −7.077462 N/m. Q = 6.577899 W/m and S′ = 58.346730 W/m. This deliberately short window has large momentum storage. Its values illustrate the signs and units only.

Run `blood test --release -k "cascade budget"` for an [exact reset example and a one-step check](../pkg/flow/cascade_budget_tests.blood). The second test integrates the reset from velocities at the staggered face positions, evaluates advection on shared faces and diffusion from velocity differences, and recovers both forces and CD independently of the reported wall impulses.
