# Circulation at the cut blade

**Reject the tested rotational update.** It leaves the projected potential inlet unchanged to roundoff, but produces tangential momentum in a straight channel with no tangential force. Changing the loop area does not fix both counterexamples below. The existing [centred update](cascade-open.md) closes its momentum budget but creates circulation immediately.

## One inviscid acceleration

Use the projected uniform inlet and the original [four-opening loops](open-curl.md). Turn off reset, viscosity and filtering. Keep the axial flux fixed. Take one Euler stage with Δt = h/(8V), where V is the inlet speed. Measure the acceleration a by differencing the stage against its input and dividing by Δt. This samples the instantaneous operator without advancing a passage.

```text
Γ = h (u_south − u_north + u_east − u_west)
production = |dΓ/dt| / V² = h |a_south − a_north + a_east − a_west| / V²
```

The initial maximum |Γ|/(hV) is below 3.5e−16. Each graph pressure gradient telescopes around a loop, including the difference between applying a grouped kick at group or member centroids. The [independent check](../pkg/flow/cut/rotation_inlet_tests.blood) uses advective differences of neighboring means on retained openings before projection. Its production agrees with the projected conservative stage within 3.8e−14. A uniform periodic control stays at zero.

| N | Shift | Peak | RMS | Wall share | Peak without merging | Peak with recovered moments |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0 | 0.26151 | 0.02233 | 90.63% | 0.46756 | 0.26702 |
| 16 | ½ | 0.36562 | 0.02284 | 90.09% | 0.36722 | 0.37039 |
| 32 | 0 | 0.56875 | 0.01693 | 87.62% | 0.57823 | 0.56315 |
| 32 | ½ | 0.49624 | 0.01812 | 94.74% | 0.49407 | 0.51447 |
| 64 | 0 | 0.71782 | 0.01235 | 71.97% | 0.75674 | 0.67830 |
| 64 | ½ | 0.82844 | 0.01275 | 92.54% | 0.83952 | 0.83462 |

Wall share is the fraction of the unweighted sum of squared rates on loops touching a pressure piece with a wall. At N64 only 90 of 8,125 loops and 92 of 8,121 qualify. The maximum moves from 78.94% to 92.10% to 98.68% of the axial blade span from the nose at both placements. RMS decreases while the peak grows near the trailing edge. The last columns isolate merging and [transverse moment recovery](cascade-wall-shear.md) with its adjoint. Neither removes the source. No sliver equations were marched. This discrete test cannot determine how much vorticity a resolved trailing edge should shed, or assign a fraction of later drag to this source.

## Why retaining potential flow is insufficient

[The rotational trial](../pkg/flow/cut/rotation_tests.blood) averages opposite opening speeds to obtain U and W on each complete loop. Set ω = Γ/h². Apply (ω W, −ω U) to the loop, then distribute each component to both contributing openings with weight A/(2m), where m = h times the opening length. The main rule uses A = 4/Σ(1/m), the harmonic mean of the four masses. Each weight is at most 2. A second control uses A = h².

The two components cancel in the opening-mass work sum on every loop. Project with total pressure Q. Recover static pressure p = Q − K by assigning half of each opening's kinetic energy to each incident piece, summing over its group and dividing by group area. This includes internal openings. On full cells K is one quarter the sum of the four squared face speeds.

[Beltman, chapter 4, pp. 111–115](https://pure.tue.nl/ws/portalfiles/portal/163184578/20201105_Beltman.pdf#page=120) motivates the staggered-grid comparison and the separate momentum check. On balanced periodic data the rotational acceleration plus the negative gradient of K agrees pointwise with independently evaluated [conservative MAC fluxes](../pkg/flow/cut/rotation_periodic_tests.blood). The projected acceleration error for a transported Taylor–Green vortex falls from 0.06418 to 0.01622 to 0.00407 m/s² RMS at N16, 32 and 64.

On the blade the harmonic rule gives peak production below 2.5e−16. But for rotational acceleration R the unexplained momentum rate per density and span is

```text
defect = Σopenings m R e_axis − Σwalls K n_fluid ℓ
```

The outward normal points out of fluid. The second term is the net action of the negative kinetic-head gradient. The tests also recover this defect from the projected momentum change, static wall pressure and discharge drive. **Keep it separate from blade load.** At N64 its magnitude divided by pitch times V² is 0.02057 / 0.01840. Using the unmerged energy density gives 0.03844 / 0.03006. For a separate unit-bounded circulation through the [nose corner](../pkg/flow/cut/curl_corner_tests.blood) at opening 2352 the N64 defects divided by h times unit speed squared are 0.0490 / 0.1866 with harmonic area and 0.5307 / 0.5135 with fixed area.

## Two pressure-independent failures

Both [controls](../pkg/flow/cut/rotation_strip_tests.blood) have h = 1, periodic x, horizontal walls and exactly balanced fluxes from a streamfunction. Every pressure gives zero horizontal force.

- **Lower row of height α.** Put two unit streamfunction impulses on adjacent loop rows, one column apart. The only horizontal contributions are opposite halves of the two loop areas. The harmonic rule gives ±(1−α)/[2(3α+1)], with sign reversed by reflection. At α = ½ the projected rate is ±0.1. Full-height rows give zero.
- **Sheet end.** Leave fraction b of one horizontal edge open. Give its open vertex streamfunction b and the sheet zero. The west loop contributes b²/2, the east vertex is blocked, and the open vertex contributes A(1+3b)(1−b)/2. At b = ½ the horizontal rate is 0.625 for harmonic area and 0.75 for fixed area. Adding uniform tangential speed ½ leaves circulation unchanged but makes the fixed-area acceleration on the short opening −(1+3b)/(4b). Even after projection its magnitude exceeds 0.2/b at b = 2⁻¹⁰ and 2⁻²⁰.

A replacement must pass the tangential force tests as well as the work and circulation checks. All changes are confined to tests. Run `blood test --release -k 'curl transport' pkg/flow`.

<details>
<summary>Print the instantaneous diagnostics in an isolated copy</summary>

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/rotation.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/measure_tests.blood <<'EOF'
namespace bw.flow

test "rotation inlet measurements" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,32,64] {
            let drift = rotation_travel(n)?
            std.sys.Stdio.eprintln("vortex $n $drift")
            for phase in [0.0f64,0.5] {
                let b = rotation_blade(n,phase)?
                std.sys.Stdio.eprintln("blade $n $phase ${std.json.encode(b)}")
                if n != 16 {
                    let c = rotation_corner(n,phase)?
                    std.sys.Stdio.eprintln("corner $n $phase ${std.json.encode(c)}")
                }
            }
        }
    }
}
EOF
BLOOD_THREADS=1 nice -n 14 blood test --release -k "rotation inlet measurements" --show-output --timeout 20 pkg/flow
)
```

</details>
