# Should the filter ignore constant circulation at a blade?

**No, for this discretization.** Removing the terms at one-sided openings sends five of six small cases over the original speed limit in the first passage. Keeping those terms gives stable histories on the same grids. Neither result establishes the right physical wall law.

## What the change isolates

Use the [counted circulation filter](open-curl.md) and [wall shear](coupled-flow.md). The four-opening circulation of velocity u is cᵢ = Cᵢu. Opening e has mass mₑ = hℓₑ. Count all rings that use it in kₑ. Set Wᵢ = 1 / Σₑ∈ᵢ(kₑ/mₑ). A ring is a closed walk on the original pressure graph. Its discrete circulation need not equal physical vorticity times a constant near a clipped opening.

The work of the original squared filter divides into two sums. Shared openings see opposite signs on their two walks. Openings on just one walk see only one of those signs.

```text
Counted      Σ_shared (Wᵢcᵢ − Wⱼcⱼ)² / mₑ  +  Σ_single (Wᵢcᵢ)² / mₑ
JumpEnds     Σ_shared aᵢⱼ(cᵢ − cⱼ)² / mₑ  +  Σ_single (Wᵢcᵢ)² / mₑ
Jump         Σ_shared aᵢⱼ(cᵢ − cⱼ)² / mₑ

aᵢⱼ = 2 Wᵢ² Wⱼ² / (Wᵢ² + Wⱼ²)
```

The [implementation](../pkg/flow/cut/ring_jump_tests.blood) returns −γ dt M⁻¹ Cᵀ L Cu, where cᵀ L c is the selected quadratic form and γ = 4 |Uin| / (3h). The harmonic mean limits the impact of a very light opening. Cauchy–Schwarz gives aᵢⱼ(cᵢ − cⱼ)² ≤ 2(Wᵢ²cᵢ² + Wⱼ²cⱼ²). Sum over openings. Each shared use counts twice, each end once at most. Thus 0 ≤ cᵀ L c ≤ Σ Wᵢ cᵢ² ≤ uᵀ M u. The isolated forward Euler update contracts for 0 ≤ γ dt ≤ 2. This does not bound speeds in a small fragment under the complete update.

Both forms reproduce the original filter on a regular periodic grid, preserve graph potentials, conserve both components of impulse and give an increment with zero flux divergence. Only Jump has no penalty on constant c within each connected set of walks. A single isolated walk then has no damping at all.

## First-passage failures

Use the unchanged limit of four times the inlet speed. Link values are maxima checked during the step, fragment means are checked at the passage end. Step counts include the failing update. A link can be internal to a merged group. The limit still applies there.

| Cells per pitch | Shift | Limit reached | Steps at CFL 0.45 / 0.225 | Peak speed, m/s at 0.45 / 0.225 |
| ---: | ---: | --- | ---: | ---: |
| 16 | 0 | Fragment | 74 / 148 | 136.14 / 136.14 |
| 32 | 0 | Link | 62 / 123 | 124.46 / 123.80 |
| 32 | 0.5 | Link | 31 / 62 | 123.66 / 123.62 |
| 64 | 0 | Link | 53 / 106 | 123.87 / 123.90 |
| 64 | 0.5 | Fragment | 267 / 533 | 161.72 / 161.72 |

At N32 the offending openings span only 0.00304h and 0.01513h. The second one is internal. The same five failures at half the time step make time integration alone an unlikely explanation. Only N16 shifted completes all 16 passages at both steps. It gives CL = 0.67566 and CD = 0.047729 in 1,185 and 2,370 updates respectively.

With the ends restored all six N16–64 cases complete at CFL 0.45. On the unshifted mesh, CD falls from 0.049697 through 0.036894 to 0.023315. The last change is 58.24% of the finer value, compared with 57.71% for Counted. The N64 placement change in CD rises from 1.85% to 3.25%. Keeping the ends stabilizes these tests but fails to address the refinement error.

## Reproduce

Run `blood test --release -k 'ring jump' pkg/flow` for the [short checks](../pkg/flow/cut/ring_cases_tests.blood), including the first passage on both N16 and N32 placements at both time steps. For the full trial, follow the [matched run procedure](coupled-flow.md#time-step-and-reproducibility) with `.Jump,.Wall` and `.JumpEnds,.Wall`. Keep the original ramp correction, half-cell grouping and speed limits. Stop on `.Unstable`. Only complete histories contribute to the force averages.
