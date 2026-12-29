# Where the upwind work changes

**The decrease in normalized upwind work is spread across the nose, blade interior, skin and wake.** This check covers the 189 mm section at 96, 128 and 192 cells per pitch. The [local observer](../pkg/flow/cascade_local_tests.blood) samples both accepted Heun stage inputs during passages 9–16. It runs only in a scratch build. The production solver, JSON and gates are unchanged.

## Two assignments of the same work

Use either component of the blade-frame velocity on one periodic MAC line. Let `u[i]` be the signed carrier speed at the outgoing dual face, averaged from the two adjacent carrier velocities. Define `b[i] = q[i+1] − q[i]`, `d[i] = b[i] − b[i−1]`, `up = max(u,0)` and `um = max(−u,0)`. Unindexed values are at i.

The centred flux telescopes globally on a divergence-free grid. Removing it gives signed face work F from the upwind correction. For positive u this is `u b d / 6`. For negative u use `d[i+1]` in place of d. Expanding twice the product as a difference of squares gives

```text
12 F = up (d²      + b² − b[i−1]²)
     + um (d[i+1]² + b² − b[i+1]²)

24 C = (|u[i−1]| + |u|) d²
24 G = (u − u[i−1]) d² + 2 (|u| − up[i+1] − um[i−1]) b²
```

Shifting the indices of the neighbouring squares in the periodic sum proves `Σ F = Σ (C + G)`. C is nonnegative. Its sum equals the work the `dissipative` operator would remove on these same fields. G is signed and vanishes for a constant carrier. Neither term predicts the trajectory obtained by switching operators.

Assign F and the b² part of G to the outgoing dual face. Aligned transport uses the next pressure centre and cross transport uses the upper right cell corner. Assign the d² terms to the velocity site at the centre of their stencil. Regional differences between F and C + G measure the effect of moving work across the mask boundaries. Local numerical energy flux has no unique assignment.

Sum both components and directions with weight `dt/(2h) × ρh²/T`, where h is cell width and T the averaging duration. This gives W/m of span. Divide by each run’s own mixed-out power B from the [drag budget](cascade-budget.md) for the contribution to CD. Advection is one term in that budget.

## Fixed masks

Use x = −arc and downstream z in the blade frame. Wrap each staggered location into the half-open periodic box. The following masks take precedence in the order listed, with chord c = 64.33246 mm and pitch P = 131.94689 mm.

- The nose and trailing edge each have a disk of radius c/16, centred at the middle section sample and at the midpoint of the two trailing samples respectively.
- The interior uses the closed 65-point input polygon, including the straight trailing edge. This marks fictitious fluid in the Cartesian grid. The polygon is a fixed reference for the spline wall.
- The two exterior skin bands use nearest distance to a polygon segment, up to c/32 and from c/32 through c/16. The inner width is 2.010 mm, just 1.46 cells on the coarsest grid.
- The wake spans the full pitch from just beyond the maximum z (68.9822 mm) up to the reset. The reset occupies the final P/2 of the 2P box. All other sites form the remainder.

## Results

Each grid uses the default contour wall, phase 0, marker spacing 1.25 cells, CFL 0.35 and `cf=0`. After removing the scratch array, all three reports matched the uninstrumented JSON byte for byte. Both whole-grid sums agree with `mean.advection_w_m` (A) within 1.82 × 10⁻¹³ W/m. B is the mixed-out power per span. All columns after A are dimensionless.

| Grid | B (W/m) | A (W/m) | 1,000 A/B | 1,000 C/B | 1,000 G/B | 1,000 CD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 96 | 800.952 | 33.236 | 41.496 | 53.241 | −11.745 | 73.607 |
| 128 | 765.558 | 32.076 | 41.899 | 51.445 | −9.546 | 96.163 |
| 192 | 768.684 | 18.279 | 23.780 | 35.848 | −12.068 | 52.207 |

The spatial table uses the same 1,000/B scaling for all entries. A drop is the 96-cell contribution minus the 192-cell contribution, each normalized before subtraction. The two rightmost columns add to the drop under the second assignment.

| Mask | F₉₆ | F₁₂₈ | F₁₉₂ | Drop F | Drop (C + G) | Drop C | Drop G |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nose disk | 13.886 | 15.824 | 9.773 | 4.113 | 4.301 | 5.180 | −0.879 |
| Trailing disk | 2.972 | 5.173 | 3.113 | −0.142 | −0.318 | 0.223 | −0.541 |
| Interior | 4.170 | 2.438 | 0.114 | 4.057 | 3.335 | −0.221 | 3.556 |
| Inner skin band | 3.744 | 0.389 | 1.084 | 2.661 | 0.022 | 2.153 | −2.131 |
| Outer skin band | 1.261 | 2.340 | 0.899 | 0.362 | 3.307 | 2.876 | 0.432 |
| Wake | 11.916 | 12.676 | 7.611 | 4.305 | 4.696 | 5.070 | −0.374 |
| Reset | 0.636 | 0.926 | 0.542 | 0.094 | 0.249 | 0.287 | −0.037 |
| Remainder | 2.911 | 2.133 | 0.645 | 2.266 | 2.124 | 1.826 | 0.297 |
| Total | 41.496 | 41.899 | 23.780 | 17.716 | 17.716 | 17.393 | 0.323 |

The first five masks account for 62.4% (F) or 60.1% (C + G) of the normalized advection decrease. Restricting the exterior strip to c/32 gives 60.3% or 41.4%. At N128 the interior even changes sign, from +2.438 to −4.761. A sharp partition between inner and outer work is poorly supported at this resolution.

The nose disk accounts for 23.2% or 24.3%, and the wake for 24.3% or 26.5%. The trailing disk offsets 0.8% or 1.8% of the decrease over these endpoints, despite a sizeable decrease from 128 to 192. The reset mask measures transport work there, distinct from the explicit reset loss Q in the drag budget.

The nonnegative curvature term accounts for 98.2% of the endpoint drop. From 96 to 128, C/B falls but the signed correction grows less negative by enough to raise A/B. The raw power A falls over that step, with B falling faster. Total CD rises. These small grids cannot locate the change on the 256–512 sequence or establish convergence.

## Reproduce

Run this from the workspace root with Blood on PATH. The temporary copy adds a single array to the scratch report and checks that each insertion matched once. The original executable provides a byte comparison of all standard outputs. Only upwind transport is supported by the observer.

```sh
(
set -eu
export BLOOD_THREADS=2
unset BLOOD_DB
mkdir -p target
nice -n 12 blood test --release -k "cascade local"
nice -n 12 blood build bw.main --release -o ./target/bw
original="$PWD/target/bw"
d=$(mktemp -d "$PWD/target/local.XXXXXXXX")
echo "$d"
cp -R workspace.blood package.lock app pkg "$d/"
cd "$d"
f=pkg/flow/cascade
awk '
/^pub struct CascadeResult {/ { print; print "    pub local_w_m: Vec<f64> = []"; a++; next }
/^    let wall = row_wall/ {
  print "    if s.limited || s.dissipative { fail .InvalidLimit }"
  print "    let local = Vec.filled(4*g.size,LocalWork {})"; b++
}
/if s.field { collect_pressure/ {
  print "                    if stage == 0 { local_stage(g,q,dt,weight,mut local) }"
  print "                    else { local_stage(g,tmp,dt,weight,mut local) }"; c++
}
/^    CascadeResult {/ {
  print; print "        local_w_m: local_bins(g,x,z,tail,chord,local,scale)"; d++; next
}
{ print }
END { if (a!=1 || b!=1 || c!=1 || d!=1) exit 1 }
' "$f.blood" > solve
mv "${f}_local_tests.blood" observer
sed '/^namespace /d; /^test "/,$d' observer >> solve
mv solve "$f.blood"
nice -n 12 blood build bw.main --release -o ./observe
for n in 96 128 192
do
  nice -n 12 ./observe cascade --json --set grid=$n --set pitches=16 > "$n.json"
  nice -n 12 "$original" cascade --json --set grid=$n --set pitches=16 > "base-$n.json"
  sed 's/"local_w_m":\[[^]]*\],//' "$n.json" | cmp - "base-$n.json"
done
)
```

In each temporary `$n.json`, `result.local_w_m` gives eight successive triples (F, C, G) in W/m in the order above. Sum every third entry starting at offset zero to recover `result.mean.advection_w_m`. Offsets one and two together recover that same value.
