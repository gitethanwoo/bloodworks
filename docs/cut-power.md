# Where the combined wall and filter lose work

**At N128 most filter loss is near the leading edge.** The group containing a wall also dissipates energy in the viscous operator. Counting that operator as physical shear alone understates the role of numerical terms.

This is the stationary [cut blade](cascade-open.md), using the [Counted circulation filter with Wall shear](coupled-flow.md) at CFL 0.45 and the original speed limits. Start from the same projected field, discard eight passages and integrate the next eight. A shift of 0.5 moves the blade by half a cell in the pitch direction on that grid. All powers are per metre of span.

## Count the two numerical terms separately

Write **F** for the circulation filter work, **S** for strain work and **R** for the extra side residual term. R is the penalty on the part of each face velocity that its group’s linear reconstruction does not reproduce. It is scaled with viscosity. A sampled shear layer can dissipate through both S and R. These terms account for what the numerical methods do to the simulated velocity. They cannot determine the true physical drag, or the drag of a new solution after changing a term.

* The table uses [the drag power identity](open-loss.md#check-the-drag-against-two-endpoint-measurements). Multiply the pressure-corrected CD by its own scale B = ρ c |V|³/2, using the mean of the inlet velocity and the impulse-derived exit velocity. The scale changes with placement. Include the reset, storage, direction and step terms in the [full balance](coupled-loads.csv).
* R at wall segments is a subset of R. Do not add it again. F and R are nonnegative. The other signed terms need not be.
* Use the [unrounded values](cut-power.csv) and [regional split](cut-power-regions.csv) to compare runs. In both files powers are in W/m. The nose, tail and residual shares are percentages of F, F and S + R respectively. The combined numerical share is 100 (F + R)/(B CD).

| N | Shift | B CD | F | S | R | R at wall | F + R share | Nose share of F¹ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0.0 | 40.875 | 40.430 | 0.249 | 0.262 | 0.125 | 99.55% | 16.02 / 12.31% |
| 16 | 0.5 | 41.088 | 40.640 | 0.266 | 0.267 | 0.145 | 99.56% | 22.42 / 0.00% |
| 32 | 0.0 | 29.015 | 26.063 | 0.545 | 0.499 | 0.238 | 91.54% | 51.65 / 51.88% |
| 32 | 0.5 | 28.506 | 25.356 | 0.557 | 0.527 | 0.242 | 90.80% | 37.48 / 26.79% |
| 64 | 0.0 | 17.723 | 14.013 | 1.050 | 1.041 | 0.477 | 84.94% | 74.15 / 71.72% |
| 64 | 0.5 | 17.922 | 14.042 | 1.178 | 0.986 | 0.444 | 83.85% | 73.12 / 71.35% |
| 128 | 0.0 | 9.524 | 3.946 | 2.293 | 1.989 | 0.905 | 62.31% | 83.31 / 83.65% |
| 128 | 0.5 | 10.369 | 4.884 | 2.265 | 1.969 | 0.891 | 66.09% | 90.87 / 90.71% |

¹ The two values assign each positive opening contribution to its midpoint, then by halves to its two adjacent group centres.

At N128 the nose contains 84 openings in the first placement and 81 in the second. Its midpoint contribution changes from 3.287 to 4.438 W/m. Its increase of 1.151 W/m exceeds the increase of 0.938 W/m in F because other regions compensate. The tail contributes 0.107 and 0.073 W/m. The wall-segment share of R stays close to 0.90 W/m in both runs. The total drag work rises from 9.524 to 10.369 W/m. Inspect the leading edge and the wall reconstruction together before attributing the whole difference to the trailing wake.

The two assignments disagree on coarse grids. At N16 with half a cell of shift the nose has no group centre. At N128 the assignments differ by under 0.35 percentage point for either placement. Local signed work can even have the other sign. In the shifted N128 skin region it is −0.053 W/m while the positive opening sum is 0.083 W/m.

## Check the accounting

The [observer](../pkg/flow/cut/power_cells_tests.blood) samples each of the three actual stage inputs with weights 1/6, 1/6, 2/3 and time step Δt. It never changes a velocity.

1. Evaluate the [circulation operator](open-curl.md) K on the original openings. Collect (4/3)|U| ℓ (Ku)² where U is the imposed stream and ℓ is the opening length. Also sum the signed form (4/3)|U| ℓ (u − U) K²u, using the appropriate component of U. The two sums agree because K is self-adjoint in the opening masses and annihilates constants. An internal opening contributes one full term even when both neighbours belong to one group.
2. Recompute the [wall traces](cascade-wall-shear.md). On each group accumulate the tensor H from the side-integrated velocities. Compute S = 2ν A |sym H|² and R = 2ν Σ w |Y − ū − H d|² in the operator’s grid units. Here A is group area, Y the shared trace, d the side arm and w the stabilizing weight. Mark the terms for prescribed stationary segments. Divide the weighted time sums by the measured averaging duration and multiply by density.
3. Partition both results using the [same physical masks](cascade-local.md#fixed-masks). The leading and trailing disks each have radius c/16, about 4.02 mm. Assign remaining points in or within c/16 of the section polygon to the skin. The reset is the final half pitch. The wake is the rest downstream of the trailing edge. Evaluate the strain and residual terms at group centres. The masks serve only to attribute work. The solver still uses its curved blade boundary.
4. Compare the three filter sums and the combined viscous work to the recorded stage totals. The observer checks that the sum of the four absolute differences is below 10⁻⁸ W/m in every run. Recheck the final step count, lift, drag and two loss rates against the separate series.

An independent periodic check adds an oblique uniform translation to a transverse wave. For samples [1, 0, −1, 0] repeated by row, K has eigenvalue 1/4. For alternating [1, −1] it has eigenvalue 1/2. The respective pairs (S, R) in units of ν times the squared sample norm are (1, 1) and (0, 4). The second mode has zero centred derivative. Dropping the residual would give zero viscous loss for this oscillation. Both tests repeat at a second pitch.

## Reproduce the runs

Run `blood test --release -k "cut power" pkg/flow` for the small controls. The longer experiment below creates a temporary workspace under `target` with the original integration functions and one extra observation per stage. It writes `total.csv` and `regions.csv` inside the printed directory. The totals give F, S + R, S, R and the wall subset. To test N256, replace the list of grid sizes with `[256u64]` and the shifts with `[0.0f64]`, then `[0.5f64]`. Change the test timeout to 36000 for each.

<details>
<summary>Blood observer and run command</summary>

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
mkdir -p target
d=$(mktemp -d "$PWD/target/wall-power.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
f=pkg/flow/cut/power_trial_tests.blood
cat > "$f" <<'EOF'
namespace bw.flow

priv fn region_run(n: u64, phase: f64) needs { std.sys.Stdio } fails { Error } {
    let s = station_case(n,phase)
    let rho = s.fluid.density_kg_m3
    let goal = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
    let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/rho,true,.Counted,.Wall)?
    let u = open_start(m)?
    let steps = 0u64
    for i in 0..8u64 { steps += open_passage(m,0.45,i,mut u)?.steps }
    let obs = cut_regions(s,m)?
    let b = OpenWork {}
    for i in 8..16u64 {
        let w = region_passage(mut obs,m,0.45,i,mut u)?
        accumulate_open(mut b,w.work,1.0)
        steps += w.steps
    }
    let time = 8.0*m.plan.grid.h*n.to_f64()/goal.x
    let (lift,drag) = open_load(s,b,time)?
    let p = cut_power_sum(obs)
    let scale = rho/time
    let err = (p.damp-b.loss).abs()+(p.signed-b.loss).abs()+(p.split-b.loss).abs()
    let wall_error = (p.strain+p.penalty-b.visc).abs()
    assert (err+wall_error)*scale < 1e-8
    let names = ["nose","tail","skin","wake","reset","remainder"]
    std.sys.Stdio.eprintln("total,$n,$phase,$steps,$lift,$drag,${scale*b.loss},${scale*b.visc},${scale*p.strain},${scale*p.penalty},${scale*p.boundary},${scale*(err+wall_error)}")
    for i in 0..obs.bins.len() {
        let a = obs.bins[i]
        std.sys.Stdio.eprintln("row,$n,$phase,${names[i]},${a.links},${a.groups},${scale*a.damp},${scale*a.signed},${scale*a.split},${scale*a.strain},${scale*a.penalty},${scale*a.boundary}")
    }
}

test "wall region trial" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,32,64,128] { for phase in [0.0f64,0.5] { region_run(n,phase)? } }
    }
}
EOF
awk '
/^priv fn step_open[(]/ {on=1; steps++; sub("step_open[(]","region_step(mut obs: CutRegions,")}
/^priv fn open_passage[(]/ {on=1; passes++; sub("open_passage[(]","region_passage(mut obs: CutRegions,")}
on {
    if ($0 ~ /let a = open_stage/) { stages++; print "        cut_power_sample(mut obs,m,q,dt*(if j == 2 { 2.0/3.0 } else { 1.0/6.0 }))?" }
    sub("= step_open[(]","= region_step(mut obs,")
    print
    if ($0 == "}") on=0
} END {if (passes!=1 || steps!=1 || stages!=1) exit 2}' pkg/flow/cut/momentum_rk_tests.blood >> "$f"
nice -n 15 blood test --release -k 'wall region trial' --timeout 11000 --show-output > rows.log 2>&1 ||
    { tail -30 rows.log; exit 1; }
grep '^ok ' rows.log
echo 'n,phase,steps,cl,cd,filter_w_m,visc_w_m,strain_w_m,residual_w_m,wall_subset_w_m,closure_w_m' > total.csv
grep '^total,' rows.log | cut -d, -f2- >> total.csv
echo 'n,phase,region,links,groups,filter_w_m,signed_w_m,split_w_m,strain_w_m,residual_w_m,wall_subset_w_m' > regions.csv
grep '^row,' rows.log | cut -d, -f2- >> regions.csv
)
```
</details>
