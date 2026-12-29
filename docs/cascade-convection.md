# Paired momentum transfers at a cut wall

**Keep both variants experimental.** They reduce the [instantaneous circulation source](cascade-rotation.md) and pass the straight-wall momentum tests. The peak still grows with refinement. Some circulation moves to neighbouring loops and some leaves the set of measured loops. These controls cannot establish a physical shedding rate or converged forces.

## Where the change acts

Use the original fluid fragments, half-cell minimum [grouping](cascade-open.md) and projected normal velocities u. Each opening e has length ℓₑ and mass mₑ = hℓₑ per unit density and span. Let M be the diagonal mass matrix. The carrier flux ℓₑuₑ always uses u. A [local fit](../pkg/flow/cut/convection_tests.blood) F acts on the transported velocity and again on the returned acceleration.

Use the complete four-opening [pressure loops](open-curl.md) on the original fragments. Let Cᵣu = u_S + u_E − u_N − u_W and kₑ count **all** loops using e. Activate r when any of its four fragments has an opening shorter than h. On each active loop find the nearest four velocities with zero loop sum, using mass mₑ/kₑ. Keep the other estimates unchanged. Averaging the kₑ copies gives

```text
Wᵣ = 1 / Σ(e in r) kₑ/mₑ
Fv = v − M⁻¹ Σ(active r) Cᵣᵀ Wᵣ Cᵣv
```

An opening with no loop keeps its original value. Each correction is a closed flux around four fragments, with zero total impulse in each coordinate. F preserves separate constants, pressure gradients and discharge. It is self-adjoint in M. For any v, Cauchy's inequality bounds Wᵣ(Cᵣv)² by the sum of mₑvₑ²/kₑ on that loop. Summing gives 0 ≤ F ≤ I in M. Also Wᵣ/mₑ ≤ 1/kₑ, so the absolute row sum of F is at most three even on a tiny opening.

Reject any component of loops sharing openings that has no inactive loop. Otherwise equality in the upper bound on I−F requires zero velocity on every opening shared with an inactive loop and hence zero throughout that component. This avoids erasing a whole alternating mode. There is no uniform lower spectral bound, and F can weaken real vorticity.

## Two centred fluxes

- **Grouped.** As in the [centred divergence construction](https://pure.tue.nl/ws/portalfiles/portal/163184578/20201105_Beltman.pdf#page=117) of Beltman (2020), §4.2.1, reconstruct velocities in the cells and average the two values at each opening. Here `piece_mean` uses Fu on retained openings. Transfer equal and opposite impulses on the two groups. Divide by group area, scatter to members and apply F to the [mass-adjoint kick](../pkg/flow/cut/moments_tests.blood) on the original grid. The group and member centroids differ by a pressure gradient in the kick. This does no work against balanced fluxes. Retain the linear pressure extension from each member centroid to its wall.
- **Dual.** For each group and component, [order original openings](../pkg/flow/cut/convection_dual_tests.blood) normal to that component by plane, then transverse position. Count internal openings twice. Divide a unit interval in proportion to the lengths. For each retained carrier, intersect the two groups' partitions separately for each component. Each overlap fraction sends that share of the carrier flux times the mean of the two Fu samples between the original openings. Skip self-transfers. Divide by opening masses and apply F. There is no group push or associated wall extension. The ordering is geometric and supplies no extra reconstruction accuracy on cuts.

Both schemes telescope the work because each transfer of flux f contributes f times half the difference in squared samples. The dual row and column sums give each opening its length fraction of each incident group's net flux, hence zero on balanced carriers. The final F returns precisely the work against Fu. This is a semidiscrete result. Applying F only on the grouped output preserves impulse but gives work +7.937e−4 and −1.404e−4 on the two N32 rough projected carriers. The paired residuals pass the [independent mass, pressure, drive and wall balances](../pkg/flow/cut/convection_balance_tests.blood).

For a group i let Bᵢ sum absolute retained fluxes and Lᵢ sum all incident lengths in the transported component. The absolute dual flux through opening e divided by its mass is at most (Bₐ/Lₐ + Bᵦ/Lᵦ)/h for its incident groups a and b. The individual ℓₑ cancels. Small Lᵢ still matters. Empty or numerically collapsed intervals are rejected. No timestep guarantee follows.

## What the inlet measures

Use `open_start`, fixed axial discharge and one inviscid derivative with no reset or extra smoothing. The table gives peak / RMS of h|Cᵣa|/V² for acceleration a and inlet speed V over all complete loops. The raw dual control omits both applications of F. Pressure projection leaves each loop sum unchanged.

| N | Shift | Original grouped | Paired grouped | Raw dual | Paired dual |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0 | 0.26151 / 0.02233 | 0.16721 / 0.01481 | 0.28791 / 0.02418 | 0.17226 / 0.01355 |
| 16 | 0.5 | 0.36562 / 0.02284 | 0.17202 / 0.01413 | 0.43479 / 0.02523 | 0.18991 / 0.01343 |
| 32 | 0 | 0.56875 / 0.01693 | 0.25475 / 0.01094 | 0.77802 / 0.02059 | 0.32978 / 0.01042 |
| 32 | 0.5 | 0.49624 / 0.01812 | 0.29613 / 0.01124 | 0.85983 / 0.02539 | 0.33110 / 0.01089 |
| 64 | 0 | 0.71782 / 0.01235 | 0.62713 / 0.00899 | 0.82772 / 0.01423 | 0.65435 / 0.00934 |
| 64 | 0.5 | 0.82844 / 0.01275 | 0.39256 / 0.00809 | 1.28178 / 0.01689 | 0.55289 / 0.00837 |

At this inlet Fu = u. Each paired acceleration equals F applied to its own raw acceleration. The pressure right hand side, discharge and wall extension stay fixed. Each active loop sends a fraction Wᵣ/mₑ of its signed rate through each opening to the adjacent loop. The outgoing fractions sum to at most one. At singly covered openings no second loop receives the amount. Thus the sum of absolute rates can fall by [two mechanisms](../pkg/flow/cut/convection_mix_tests.blood). The measured set loses contributions at singly covered openings, and opposite signs cancel where they meet. Neither implies flow through the solid.

| N64 shift | Scheme | Absolute sum before | After | Singly covered | Cancellation |
| ---: | --- | ---: | ---: | ---: | ---: |
| 0 | Grouped | 4.5503 | 3.4974 | 0.8403 | 0.2125 |
| 0 | Dual | 4.4314 | 2.7578 | 1.3727 | 0.3008 |
| 0.5 | Grouped | 4.7119 | 3.5250 | 0.7198 | 0.4671 |
| 0.5 | Dual | 4.1849 | 2.6033 | 1.1760 | 0.4056 |

For example the unshifted grouped RMS from loops with **no** wall fragment rises from 0.00654 to 0.00745 at N64, using the same total loop count in both denominators. Changing only to dual transport raises total RMS at all six inlets. The lower peaks depend on the fit.

## Independent controls

- On a clean periodic grid F is the identity. The dual flux agrees with an independently indexed staggered MAC stencil on rough data. For the travelling vortex, RMS acceleration errors at N16, 32 and 64 are 0.15752, 0.04036, 0.01015 m/s² grouped and 0.06418, 0.01622, 0.00407 m/s² dual.
- On the unit-pitch diamond |X|+|Z| = ¼, take u = (sin kZ, −sin kX) and p = −cos(kX)cos(kZ), k = 4π, with unit density. This vortical equilibrium has zero wall flux and zero projected derivative. The [test](../pkg/flow/cut/convection_accuracy_tests.blood) supplies exact aperture means. At N32 aligned, all four projected M-norms are below 1e−11. Shift by (½,0) cells and the original grouped errors are 0.19309, 0.07397, 0.02574. Paired grouped gives 0.22534, 0.06509, 0.01602 and paired dual 0.26534, 0.08035, 0.02139. Both worsen the coarsest result. The (⅜,⅛) shift has the same ordering at N16 and N64.
- The [strip and sheet controls](cascade-rotation.md) retain horizontal impulse to 1e−12, including tangential background and sheet openings down to 2⁻²⁰. Across the short sheet opening the pressure jump telescopes along three full openings. Its square is bounded by three times the original squared mass norm of the acceleration at h = 1. This detour is specific to the fixture.

Run `blood test --release -k 'wall convection' pkg/flow`. All code is private to tests. For an isolated coupled trial cache `convection_plan(g,groups,dual)`, remove only the centred term and its work from `group_impulses`, and call `t = convection_update(g,m.groups,plan,u,dt)?`. Add `t.change` directly after the other terms' kick, set `b.central = t.work` and add `t.push` once to the wall extension before `cut_impulse`.

<details>
<summary>Reproduce the instantaneous measurements in a disposable copy</summary>

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/convection.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/report_tests.blood <<'EOF'
namespace bw.flow

test "print convection trial" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,32,64] {
            let (g,d) = convection_wave(n)?
            std.sys.Stdio.eprintln("wave $n $g $d")
            for phase in [0.0f64,0.5] {
                let row = convection_inlet(n,phase)?
                std.sys.Stdio.eprintln("blade $n $phase ${std.json.encode(row)}")
                if n == 32 {
                    let work = convection_rough(phase)?
                    std.sys.Stdio.eprintln("one $n $phase $work")
                }
            }
            for v in [bw.math.Vec2.zero(),bw.math.Vec2.new(0.5,0.0),bw.math.Vec2.new(0.375,0.125)] {
                let a = convection_diamond(n,v)?
                std.sys.Stdio.eprintln("slip $n ${v.x} ${v.y} ${a.base.projected} ${a.fitted.projected} ${a.raw.projected} ${a.dual.projected}")
            }
        }
    }
}
EOF
BLOOD_THREADS=1 nice -n 14 blood test --release --show-output -k "print convection trial" pkg/flow
)
```

</details>
