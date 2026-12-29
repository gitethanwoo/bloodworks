# A time scale for the cut-cell viscous stage

**At N256, using the upper bound changed the initial combined step by less than 1% at either placement.** The [wall shear](cascade-wall-shear.md) experiment found rates above the old factor of six. The [new test helper](../pkg/flow/cut/shear_ceiling_tests.blood) supplies an upper bound β from the fixed geometry. Call `shear_ceiling(op)?` once on the same `op = shear_transfer(groups.grid)?` used by the stage. The inverse time is β ν/h².

## Derivation

Work in grid coordinates. W is diagonal with the retained opening widths ℓ/h. The physical face mass at unit density and span is h²W. For fixed wall data let T map opening-speed perturbations to vector group means, including the recovered transverse moments. Let B map those means to the following strain and penalty rows in each group, using its area A in grid squares, gradient H and side residuals r.

```text
√(2A) Hxx     √(2A) Hzz     √A (Hxz + Hzx)     √(2ℓ/h) r   on each side
```

The dissipation is ν ‖BTu‖². The full mass adjoint, including the moment correction, gives the positive dimensionless decay operator L = W⁻¹ Tᵀ Bᵀ B T. Thus L is self-adjoint and positive semidefinite in W.

1. Bound |T| entrywise by C. For the ordinary first moment use the absolute components of each centroid arm. For a transverse term a(uⱼ − uₖ) use |a|(qⱼ + qₖ) with positive opening weights q. Apply the reverse weights in Cᵀ and divide by the width of the **receiving** opening in W⁻¹.
2. For each group collect the signed coefficients of the interpolated trace minus the group value. Sum their outer products with the outward normal measures divided by A to obtain H. Subtract H times the midpoint arm to obtain each residual. Take absolute coefficients after these cancellations. Call the resulting nonnegative matrix S ≥ |B|.
3. Compute v = W⁻¹ Cᵀ Sᵀ S C q. Since |L| q ≤ v, the absolute row sums of diag(q)⁻¹ L diag(q) are bounded by vᵢ/qᵢ. Their maximum bounds every eigenvalue of L. Start at q = 1 and take the smallest maximum over four passes, setting the next q to max(v/max(v), 0.001) componentwise. Each pass stands alone. Convergence of this iteration is unnecessary.

The implementation propagates absolute rounding errors through signed scalar coefficients and pads short nonnegative accumulations in binary64. It checks the layout of the compiled transfer and refuses nonfinite results. The derivation assumes the same validated geometry and coefficients throughout. Only one group stencil is expanded at a time. Work scales with the local stencils, linearly in grid size for bounded degree. Storage is linear. The [small controls](../pkg/flow/cut/shear_ceiling_cases_tests.blood) independently sweep every basis vector and compare weighted absolute row sums with the envelope. On regular squares C and Cᵀ each return 4/3 on ones, and SᵀS contributes 4 from strain and 8 from the penalty. The resulting bound is 64/3.

## Original pressure openings

Let R keep just external group openings. Each keeps its original width, so its mass adjoint Rᵀ inserts zeros on internal links. The member kick differs from this embedded group kick by (φₐ − φᵦ)/h on each original opening. Here φᵢ is the group velocity increment dotted with the vector from the member centroid to the group centroid. This pressure gradient vanishes under exact orthogonal projection P at fixed discharge. Perturbations therefore see P Rᵀ L R P. Both restriction and projection are contractions in their respective masses, so β still applies.

For the isolated viscous stage, forward Euler cannot increase perturbation energy if Δt β ν/h² ≤ 2. In the [projected step tests](../pkg/flow/cut/shear_ceiling_step_tests.blood) that ratio is 0.45 or 1.95. They verify the gradient on every original aperture and bound the actual quadratic energy correction. Projection tolerances still matter in computation.

## Blade and narrow-opening checks

Pairs give placement 0 / 0.5. Unprojected Rayleigh estimates use 40 iterations. Exhaustive row bounds on the small cases use the signed viscous stage and its mass adjoint. Both upper bounds are rounded up. The last two columns compare initial step sizes on the same projected carrier with CFL 0.45. The denominator is the [transport rate](cascade-open.md) plus 20 times inlet axial speed divided by pitch plus either 6ν/h² or βν/h².

| N | Estimate | Exhaustive bound | β | Control µs | With β µs |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 5.788 / 7.839 | 15.655 / 21.495 | 27.608 / 28.419 | 65.2165 / 64.3477 | 65.1714 / 64.3022 |
| 32 | 7.198 / 6.520 | 16.685 / 18.496 | 29.744 / 28.856 | 33.3322 / 34.1822 | 33.2805 / 34.1298 |
| 64 | 9.900 / 7.604 | — | 30.347 / 31.080 | 14.6749 / 15.8224 | 14.6338 / 15.7732 |
| 128 | 7.800 / 7.077 | — | 32.200 / 31.208 | 6.0394 / 6.3450 | 6.0095 / 6.3133 |
| 256 | 7.125 / 7.507 | — | 31.900 / 32.332 | 2.9110 / 2.2499 | 2.8836 / 2.2332 |

At N256 the rates are 1805.14 / 1829.64 s⁻¹. A step of 0.45 divided by the viscous rate alone is 249.29 / 245.95 µs. On the N16 tilted strip, reducing the least retained width from 2⁻²⁰ h to 2⁻²⁸ h gives β below 25.561 in both cases, with exhaustive row bounds below 13.404. This evidence covers the tested shapes. The combined rule still needs its own stability checks for advection, reset, filtering and time integration. No passage evolution or production defaults changed here.

Run `blood test --release -k 'shear ceiling' pkg/flow`.

<details>
<summary>Reproduce the table in an isolated copy</summary>

The step fields are seconds. A zero `row_bound` indicates that the exhaustive calculation was skipped.

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/ceiling.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/measure_tests.blood <<'EOF'
namespace bw.flow

test "shear bound measurements" {
    provide { std.sys.SystemStdio } {
        for phase in [0.375f64,1.0/1048576.0,1.0/268435456.0] {
            let d = shear_channel(16,0.5,phase)?.grid
            let beta = shear_ceiling(shear_transfer(d)?)?
            let r = shear_rates(d,true)?
            std.sys.Stdio.eprintln("strip $phase $beta ${std.json.encode(r)}")
        }
        for n in [16u64,32,64,128,256] {
            for phase in [0.0f64,0.5] {
                let m = ceiling_motion(n,phase)?
                let op = shear_transfer(m.groups.grid)?
                let s = ceiling_step(m,op)?
                let r = shear_rates(m.groups.grid,n <= 32)?
                std.sys.Stdio.eprintln("blade $n $phase ${std.json.encode(s)} ${std.json.encode(r)}")
            }
        }
    }
}
EOF
BLOOD_THREADS=1 nice -n 14 blood test --release -k "shear bound measurements" --show-output --timeout 60 pkg/flow
)
```

</details>
