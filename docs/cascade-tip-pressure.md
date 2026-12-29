# Pressure gradients at a barely open diamond tip

**Moving the gradient to the open midpoint reduces some large velocity errors, with a cost in pressure work.** The [test-only correction](../pkg/flow/cut/tip_metric_tests.blood) leaves every positive opening in the graph. On the [diamond](cascade-cut-analytic.md) at n = 32, phase (2⁻²⁰,0), peak velocity error falls from 0.10227 to 0.00485 m/s. Other loads and an energy counterexample rule out replacing the original projection on this evidence.

## What changes

Let D sum outward volume fluxes, M = diag(hℓ) for open lengths ℓ, and G = −M⁻¹Dᵀ. On each link i→j, Gp = (pⱼ−pᵢ)/h. For input v, solve −DSGp = −Dv and take u = v−SGp. The [sparse solve](../pkg/flow/cut/tip_projection_tests.blood) and original S = I reference both pin one pressure, leave bulk flow free and use tolerance 10⁻¹³.

For pressure XZ the difference at the two square centers gives the normal derivative at the full face midpoint. The opening midpoint is displaced by αh, where r = ℓ/h and α = (1−r)/2.

* On a triangular fluid fragment the two open legs have equal length. With outward signs s and t, one pressure offset −stαh² corrects both derivatives. The [mixed derivative test](../pkg/flow/cut/tip_mixed_tests.blood) verifies this directly. The solve leaves these links alone and receives no analytic offset.
* For each other partial link use that link and the next two full parallel links in the direction of the displacement. The diamond fixture rejects missing, overlapping or seam-crossing patches. Put β = rα and act on the three nominal derivatives with

```text
    [1−α     α        0   ]
S = [ β    1−3β/2    β/2  ]
    [ 0      β/2    1−β/2 ]
```

The first row interpolates a linear derivative exactly. Since S preserves constants and MS = SᵀM, the weighted sum of derivatives cannot change. For slope increment d per cell, both full links incur error −βd/2. This shares the reciprocal error equally.

## Pressure work and kinetic energy

The block quadratic form of M(I−S) is h²β[(v₁−v₂)² + (v₂−v₃)²/2]. The trace of I−S is α+2β ≤ 9/16. Thus S has eigenvalues in [7/16,1] and H = MS⁻¹ satisfies M ≤ H ≤ 16M/7. The new gradient obeys HSG = −Dᵀ. The projection preserves solenoidal velocities and satisfies ‖v‖²_H = ‖u‖²_H + ‖v−u‖²_H. Uniform axial work is unchanged because each block mixes only parallel links with row sum one.

For fixed D the orthogonal projection onto ker D in M is unique. A different linear projection that preserves all solenoidal velocities must lose the original work identity on some input. The [cycle test](../pkg/flow/cut/tip_power_tests.blood) takes a four-link circulation q at n = 16, phase (1/4,0). Set p = DSq and d = SGp. Then qᵀMd = −pᵀp < 0. Projecting q + d(pᵀp)/(dᵀMd) returns q. **Energy increases by 0.5013% in M and falls by 0.4702% in H.**

## Continuous pressure tests

The [six pressure impulses](../pkg/flow/cut/tip_modes_tests.blood) use A = 2πX and B = πZ. Exact gradients averaged on each opening perturb the same exact solenoidal flow. Integrating each wave over the diamond independently checks the wall integral. For n = 32 each maximum below spans 64 phases (i/8,j/8) with i,j = 0…7. Columns show original → modified in m/s. Both RMS errors use M. Counts record increases above 10⁻¹¹ in peak speed error and relative pressure force error respectively.

| Mode | π times impulse | Max RMS | Max peak | Worse peak | Worse force |
| --- | --- | ---: | ---: | ---: | ---: |
| 0 | sin(A+B) | 0.001208 → 0.001069 | 0.07454 → 0.008088 | 0 | 62 |
| 1 | sin(A−3B+0.6) | 0.003898 → 0.003449 | 0.2172 → 0.02968 | 2 | 1 |
| 2 | sin(A+0.3)+0.6 sin(3B−0.9) | both < 10⁻¹³ | both < 4 × 10⁻¹³ | 0 | 0 |
| 3 | sin(A+0.7) cos(2B−0.4) | 0.000873 → 0.000477 | 0.1023 → 0.01056 | 0 | 0 |
| 4 | sin(3A+B+1.1)/3 | 0.004598 → 0.004577 | 0.05624 → 0.01362 | 6 | 39 |
| 5 | sin(A)(sin(2B)+1/2) | 0.000293 → 0.000365 | 0.007593 → 0.01100 | 58 | 30 |

Mode 5 has zero mixed derivative at every tip. At phase (1/4,0) the peak error ratio stays near 1.66 for n = 16, 32 and 64. In mode 4 at (1/8,5/8), peak error falls from 0.02034 to 0.01263 m/s while force error rises from 0.228% to 0.692%.

At phase (ε,0) with ε = 2⁻²⁰, mode 0 gives the following peak errors. At n = 32 both weighted RMS errors round to 0.001018 m/s.

| n | Original (m/s) | Modified (m/s) |
| ---: | ---: | ---: |
| 16 | 0.20919 | 0.01833 |
| 32 | 0.10227 | 0.004847 |
| 64 | 0.05038 | 0.001326 |
| 128 | 0.02495 | 0.000366 |

At (ε,1/2) the opening is [inside a single piece](../pkg/flow/cut/tip_neck_tests.blood). Retain the exact predictor shape and apply a constant correction on each link. At n = 32 the additional flux inferred through the throat for lower-lobe balance changes from −0.001327 to −0.000716 m²/s. The exact flow there is only −5.58 × 10⁻¹⁵ m²/s. The graph constrains only total flow over the whole piece.

Across 522 [comparisons](../pkg/flow/cut/tip_study_tests.blood), peak absolute uᵀH(v−u) was 6.29 × 10⁻¹⁵ and peak absolute uᵀM(v−u) was 0.00222 m⁴/s². Switching metrics changed the exact flow's energy by up to 0.0964%. The largest modified volume imbalance per open length was 2.28 × 10⁻¹² m/s. Per fluid area it reached 6.67 × 10⁻⁴ s⁻¹ in a thin fragment. These are single-step manufactured comparisons on a dyadic diamond. They give no stability result for time integration or accuracy estimate for a blade.

## Reproduction

Run `blood test --release -k "tip pressure" --slowest 8` for the fast controls.

<details>
<summary>Print the 522 cases and summarize the 64-phase tests</summary>

Start at the repository root. Only the temporary copy enables test printing. The script prints the log path, cycle energy changes in M and H, neck flux errors and phase summaries. The M and H headings name the two projections. Each numeric log row gives n, mode, two phase offsets, patch count, then two groups of six values in order of original and modified projection. Each group contains velocity RMS, peak, pressure RMS, wall pressure RMS, relative force error and bulk velocity. The last five columns give the two pressure work terms, exact-flow energy fraction H/M−1, imbalance per open length and divergence per area.

```sh
(
set -e
mkdir -p target
base=$(mktemp -d target/tip.XXXXXX)
mkdir "$base/pkg"
cp -R pkg/flow pkg/math "$base/pkg/"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > "$base/workspace.blood"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$base/pkg/flow/package.blood"
cd "$base"
cat > pkg/flow/cut/output_tests.blood <<'EOF'
namespace bw.flow
test "print tip pressure comparison" {
    provide { std.sys.SystemStdio } {
        let (old,new) = tip_energy_change()?
        std.sys.Stdio.eprintln("cycle $old $new")
        let e = 1.0f64/1048576.0
        for n in [16u64,32,64] {
            for x in [0.0f64,16.0*e,e] {
                let (a,b) = tip_neck_trial(n,x)?
                std.sys.Stdio.eprintln("neck $n $x $a $b")
            }
        }
        for mode in 0..6u64 {
            for n in [16u64,32,64,128] {
                let cases: Vec<(f64,f64)> = [(e,0.0)]
                if n < 128 {
                    cases.push((0.0,e))
                    cases.push((e,0.5))
                    cases.push((0.5,e))
                    cases.push((0.375,0.375-e))
                    cases.push((0.375,0.375+e))
                }
                if n == 32 {
                    for i in 0..64u64 { cases.push(((i%8).to_f64()/8.0,(i/8).to_f64()/8.0)) }
                } else if n < 128 {
                    cases.push((0.375,0.125))
                    cases.push((0.25,0.0))
                }
                for (x,z) in cases {
                    let t = tip_trial(n,bw.math.Vec2.new(x,z),mode)?
                    let a = t.ordinary
                    let b = t.patched
                    let first = "$n $mode $x $z ${t.patches} ${a.velocity} ${a.peak} ${a.pressure} ${a.wall} ${a.force} ${a.bulk}"
                    let second = "${b.velocity} ${b.peak} ${b.pressure} ${b.wall} ${b.force} ${b.bulk}"
                    std.sys.Stdio.eprintln("$first $second ${t.old_work} ${t.new_work} ${t.relative_energy} ${b.imbalance} ${b.divergence}")
                }
            }
        }
    }
}
EOF
BLOOD_THREADS=1 blood test --release -k "print tip pressure comparison" --show-output --timeout 90 > report.log 2>&1 || { cat report.log; exit 1; }
echo "$base/report.log"
awk '
/^(cycle|neck) / {print}
NF == 22 && $1 == 32 && $3*8 == int($3*8) && $4*8 == int($4*8) {
    m = $2
    count[m]++
    for (i=6; i<=16; i++) if ($i > mx[m,i]) mx[m,i]=$i
    if ($13-$7 > 1e-11) worse[m]++
    if ($16-$10 > 1e-11) force[m]++
}
END {
    print "mode rms_M rms_H peak_M peak_H worse_peak worse_force"
    for (m=0; m<6; m++) {
        if (count[m] != 64) exit 1
        printf "%d %.5g %.5g %.5g %.5g %d %d\n",m,mx[m,6],mx[m,12],mx[m,7],mx[m,13],worse[m],force[m]
    }
}' report.log
)
```

</details>
