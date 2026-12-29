# Where the open-grid filter removes energy

**At 128 cells per pitch, the H² filter accounts for 79.2% of the drag coefficient on the original grid and 82.7% after a half-cell shift.** Its contribution explains 88.1% and 84.3% of the respective decreases from 64 to 128 cells. These shares come from the [cut-blade energy balance](cascade-open.md). Changing the filter would change the flow too.

## Check the drag against two endpoint measurements

Repeat the [16-passage runs](cascade-open-runs.csv) at CFL 0.45. Use both pitch placements and the same 189 mm section, projection, grouping, diffusion and reset. Average over passages 9–16. X and Z are mean forces **on the fluid** in N/m at ρ = 1.204 kg/m³. Use the inlet (U, W), pitch P, chord c and mass flow per span m = ρ W P. The mixed pitch speed is a = U + X/(2m). Use each run’s power scale B = ½ ρ c (a² + W²)^(3/2).

Let D be drive power, J the reset force and R its work rate. Measure rates of change of link momentum M′ and kinetic energy E′ from the two window endpoints using mass ρ h ℓ per link of length ℓ. For a blade occupying fraction α of the box, the [pressure ramp](cascade-open.md#pressure-on-the-blade) gives Z = Z_periodic − α D/W. The drive acts on the fluid area, while discharge is prescribed per full pitch. Restoring the ramp adds 0.28778 N/m to Z on the unshifted N128 grid.

```text
M′ = (X, Z) + J + (0, D/W)
E′ = D + R + pressure + central + temporal − L − V
Q  = (U, W) · J − R          S′ = E′ − (U, W) · M′          K = X²/(2m)
B CD = −a X − W Z = L + V + Q + S′ − K − temporal − pressure − central
```

L is the H² filter loss, V the graph diffusion loss, Q the reset loss measured relative to the inlet, and S′ the energy storage rate in that frame. K accounts for the change of drag direction. Recover D from the energy equation, then recover X and Z from momentum without using the wall integrals. The eight observed runs reproduce the saved step counts exactly and both pressure conventions for CL and CD within 10⁻¹⁵. The independently recovered forces agree within 5 × 10⁻¹⁴ N/m, and CD within 7 × 10⁻¹⁶. The summed squared and signed filter losses each agree with the solver within 2 × 10⁻¹³ W/m.

Shift is in grid cells. Both CD columns and each power divided by B are scaled by 1,000. The final column gives L/(B CD) using full pressure. The omitted time, periodic pressure and centred transport terms together contribute less than 0.00004 in these units.

| N | Shift | Periodic CD | Full CD | L | V | Q | S′ | −K | Filter share |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0 | 87.012 | 84.020 | 79.483 | 0.176 | 78.358 | -0.196 | -73.800 | 94.6% |
| 16 | 0.5 | 71.323 | 69.156 | 66.671 | 0.142 | 44.164 | -0.092 | -41.728 | 96.4% |
| 32 | 0 | 61.561 | 58.903 | 51.985 | 0.162 | 60.985 | 0.012 | -54.240 | 88.3% |
| 32 | 0.5 | 55.353 | 52.454 | 45.659 | 0.285 | 67.015 | 0.018 | -60.522 | 87.0% |
| 64 | 0 | 42.887 | 39.777 | 33.444 | 0.505 | 69.988 | -0.009 | -64.151 | 84.1% |
| 64 | 0.5 | 37.014 | 33.777 | 28.224 | 0.485 | 71.927 | -0.004 | -66.856 | 83.6% |
| 128 | 0 | 21.698 | 18.026 | 14.271 | 0.596 | 81.308 | 0.012 | -78.160 | 79.2% |
| 128 | 0.5 | 19.552 | 16.076 | 13.295 | 0.285 | 72.543 | 0.018 | -70.066 | 82.7% |

## Locate the filter loss

For each original opening e, let H subtract the average of the two incident [group means along its axis](cascade-open.md#why-check-individual-openings). An opening inside a group enters the same mean twice. With γ = 4 |(U,W)|/(3h), accumulate ρ γ h ℓ (Hu)² at each opening midpoint. Apply the three stage weights 1/6, 1/6 and 2/3, multiply by each accepted dt and divide by the elapsed window time. Assigning half to each incident group centroid gives another nonnegative partition. Direct signed work using (u − u_inlet) H²u instead of (Hu)² agrees globally because H is self-adjoint in the link masses and kills constants. Individual signed terms can be negative.

Use [the same physical masks](cascade-local.md#fixed-masks) on each grid. Nose and tail are disks of radius c/16 = 4.02 mm centred at the middle blade sample and trailing midpoint. Skin includes the remaining points within c/16 of the 65-point input polygon or inside it. The clipped spline defines the fluid. Two tiny openings at N128 have midpoints inside the reference polygon and contribute just 5.25 × 10⁻⁸ W/m. The wake covers the full pitch downstream of the blade up to the final half-pitch reset. Other points form the remainder.

The table gives W/m. Nose through Rest partition L. The last three columns show the nose under the centroid assignment, the subset on internal openings, and the total L₀ obtained by recomputing H on the **same stage velocities** with separate pressure-piece means.

| N | Shift | L | Nose | Tail | Skin | Wake | Reset | Rest | Nose by centres | Internal | L₀ |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0 | 59.54 | 21.89 | 1.33 | 5.56 | 6.90 | 1.01 | 22.84 | 12.00 | 1.90 | 54.32 |
| 16 | 0.5 | 54.85 | 22.15 | 0.58 | 4.44 | 5.36 | 0.29 | 22.03 | 0.00 | 5.89 | 49.30 |
| 32 | 0 | 41.07 | 22.29 | 0.81 | 4.57 | 2.36 | 0.16 | 10.88 | 24.39 | 3.59 | 30.79 |
| 32 | 0.5 | 35.42 | 19.08 | 0.65 | 2.78 | 2.45 | 0.29 | 10.17 | 16.23 | 1.45 | 32.65 |
| 64 | 0 | 25.68 | 16.84 | 0.67 | 1.23 | 1.50 | 0.16 | 5.28 | 16.28 | 3.86 | 19.93 |
| 64 | 0.5 | 21.52 | 13.81 | 0.40 | 1.76 | 1.48 | 0.16 | 3.92 | 14.00 | 1.79 | 18.37 |
| 128 | 0 | 10.58 | 7.41 | 0.66 | 0.28 | 0.55 | 0.06 | 1.62 | 7.42 | 0.40 | 10.40 |
| 128 | 0.5 | 10.05 | 8.67 | 0.27 | 0.20 | 0.43 | 0.04 | 0.43 | 8.66 | 2.10 | 8.85 |

At N16 the nose disk radius is less than half a cell. In the shifted case no group centroid lands in it. At N128 the nose contains **84 of 65,066 openings but 70.0% of the loss**. After shifting, 81 of 65,059 openings carry 86.2%. The two nose assignments agree within 0.012 W/m for either placement. The nose accounts for 62.3% and 44.6% of the respective drops in L/B from N64 to N128. Use each run’s B before subtraction.

At N128 shifting the grid **increases** nose loss by 1.26 W/m, yet total filter loss falls by 0.52 W/m. Loss on regular openings drops from 5.75 to 3.17 W/m while loss on internal openings grows from 0.40 to 2.10 W/m. Only 50.0% of the 0.001951 decrease in CD comes from L/B. Diffusion accounts for 15.9% and (Q + S′ − K)/B for 34.1%.

The [breakdown](open-loss.csv) gives two partitions and one subset. In `connectivity`, count internal openings first, then retained openings touching a group with multiple pieces, then those with a wall segment at either endpoint. The rest are regular openings. The `nose_only` rows split the nose by that same rule. The axial column counts axial speed terms. The final column uses ((H − H₀)u)². It excludes the cross term with H₀u, so it differs from L − L₀.

## A smooth flow that activates the filter

The [straight-cut control](../pkg/flow/cut/loss_affine_tests.blood) has a local impermeable wall x + z = h/2. The velocity (z − h/4, x − h/4) at unit strain rate is affine, irrotational, divergence free and tangent there. Streamfunction differences give balanced aperture speeds. A taper outside the stencil closes the field periodically.

Consider the half-height opening at x = 0 and the full opening at x = h on the same row. The pitch speeds are h/2 and h/4. The intervening piece averages h/3. Its neighbour on the left has just the first opening along x. Joining them counts that opening twice and raises the mean to 3h/8. The two Hu values change from (h/12, −h/24) to (h/8, −h/16). Their squared loss weighted by opening length grows by **9/4**. A regular line gives zero on the same strain.

**Next test.** Check that a revised filter vanishes on this local strain while keeping the [alternating circulation](../pkg/flow/cut/momentum_cases_tests.blood) damped and the impulse and energy checks intact. Recheck both placements around the nose. Removing grouping from H alone reduces L on the frozen N128 fields by just 1.7% and 11.9%. Disabling the filter leaves an unresolved circulation. Neither the local example nor the budgets predict the loads from a different solver.

<details>
<summary>Reproduce the control and the local budget</summary>

Run `blood test --release -k "open momentum damps smooth" pkg/flow` for the straight cut. From the workspace root, the script below copies only the two packages it needs. It adds one observer call to a copy of the [stage loop](../pkg/flow/cut/momentum_rk_tests.blood) from `9fef930`. The original observer restored the ramp from the excluded area. This version also checks the integrated ramp against that value. A short check can use just `[16u64]`. The long version writes `loss.csv` and `rows.log` in the printed directory. Compare numeric values up to rounding.

Each log line starts with its type, N and phase. The loads line gives steps, periodic CL and CD, full CL and CD, α, X, both Z values and B. The budget line gives L, V, Q, S′, K, temporal, pressure and central in W/m. The check line reports errors in X and Z, CD from energy, CD from recovered forces, then squared and signed losses.

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
mkdir -p target
d=$(mktemp -d "$PWD/target/loss.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
f=pkg/flow/cut/loss_tests.blood
cat > "$f" <<'EOF'
namespace bw.flow

@derive(Copy)
priv struct LossBin {
    links: u64 = 0, width: f64 = 0.0, axial: f64 = 0.0, half: f64 = 0.0
    square: f64 = 0.0, direct: f64 = 0.0, single: f64 = 0.0, change: f64 = 0.0
}

priv struct LossTrace {
    raw: PieceGroups
    bins: Vec<LossBin>
}

priv fn sample_loss(mut obs: LossTrace, m: OpenMotion, u: [f64], t: f64) {
    let g = m.plan.grid
    let h = normal_difference(g,m.groups,u)
    let y = normal_difference(g,m.groups,h)
    let a = normal_difference(g,obs.raw,u)
    let c = t*(4.0/3.0)*m.goal.norm()
    for k in 0..u.len() {
        let e = g.links[k]
        let d = c*e.length
        let f = h[k]-a[k]
        obs.bins[k].square += d*h[k]*h[k]
        obs.bins[k].direct += d*y[k]*(u[k]-(if e.axial { m.goal.y } else { m.goal.x }))
        obs.bins[k].single += d*a[k]*a[k]
        obs.bins[k].change += d*f*f
    }
}

priv fn report_loss(n: u64, phase: f64) needs { std.sys.Stdio } fails { Error } {
    let s = station_case(n,phase)
    let rho = s.fluid.density_kg_m3
    let goal = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
    let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/rho,true)?
    let g = m.plan.grid
    let r = m.groups
    let u = open_start(m)?
    let steps = 0u64
    for i in 0..8u64 { steps += open_passage(m,0.45,i,mut u)?.steps }
    let start = u.clone()
    let least = 1.0f64
    for p in g.pieces { least = least.min(0.5*p.area/(g.h*g.h)) }
    let raw = piece_groups(g,least)?
    assert raw.grid.pieces.len() == g.pieces.len()
    let obs = LossTrace { raw, bins: Vec.filled(g.links.len(),LossBin {}) }
    let b = OpenWork {}
    for i in 8..16u64 {
        let p = loss_passage(mut obs,m,0.45,i,mut u)?
        accumulate_open(mut b,p.work,1.0)
        steps += p.steps
    }
    let pitch = g.h*n.to_f64()
    let time = 8.0*pitch/goal.x
    let (lift,drag) = open_load(s,b,time)?
    let x = -b.wall.x
    let z = -b.wall.y
    let w = goal.y
    let a = goal.x+x/(2.0*w*pitch*time)
    let speed = (a*a+w*w).sqrt()
    let chord = row_chord(s.section)?
    let den = 0.5*speed*speed*speed*chord*time
    let ratio = blade_excluded(g).area/(2.0*pitch*pitch)
    let wall = z-ratio*b.drive/w
    let cl = (a*z-w*x)/den
    let cd = -(a*x+w*z)/den
    assert (b.ramp-ratio*b.drive/w).abs() < 1e-12
    assert (drag+(a*x+w*wall)/den).abs() < 1e-12
    let xx = [-0.001*p for p in s.section.arc_mm]
    let zz = [0.001*p for p in s.section.axial_mm]
    let tail = zz[0]
    for p in zz { tail = tail.max(p) }
    let fringe = g.origin.y+1.5*pitch
    let size = Vec.filled(r.grid.pieces.len(),0u64)
    let cut = Vec.filled(g.pieces.len(),false)
    for j in r.group { size[j] += 1 }
    for p in g.wall { cut[p.piece] = true }
    let support = [local_region(xx,zz,tail,fringe,chord/16.0,p.centroid.x,p.centroid.y) for p in r.grid.pieces]
    let bins = Vec.filled(14,LossBin {})
    let tag = [0u64,1,2,2,2,3,4,5]
    let names = ["nose","tail","skin","wake","reset","remainder","internal","touching_group","wall","regular","internal","touching_group","wall","regular"]
    let impulse = bw.math.Vec2.zero()
    let store = 0.0f64
    let square = 0.0f64
    let work = 0.0f64
    for k in 0..u.len() {
        let e = g.links[k]
        let mass = g.h*e.length
        let change = mass*(u[k]-start[k])
        if e.axial { impulse.y += change } else { impulse.x += change }
        let ref = if e.axial { w } else { goal.x }
        store += change*(0.5*(u[k]+start[k])-ref)
        let l = r.group[e.a]
        let h = r.group[e.b]
        let kind = if l == h { 0u64 } else if size[l]+size[h] > 2 { 1 }
                   else if cut[e.a] || cut[e.b] { 2 } else { 3 }
        let p = e.centre
        let id = g.pieces[e.a].cell
        if e.axial && id/n+1 == 2*n { p.y -= 2.0*pitch }
        if !e.axial && id%n+1 == n { p.x -= pitch }
        let v = obs.bins[k]
        let ix = tag[local_region(xx,zz,tail,fringe,chord/16.0,p.x,p.y)]
        for j in [ix,6+kind,10+kind] {
            if j >= 10 && ix != 0 { continue }
            bins[j].square += v.square
            bins[j].direct += v.direct
            bins[j].single += v.single
            bins[j].change += v.change
            if e.axial { bins[j].axial += v.square }
            bins[j].links += 1
            bins[j].width += e.length
        }
        bins[tag[support[l]]].half += 0.5*v.square
        bins[tag[support[h]]].half += 0.5*v.square
        square += v.square
        work += v.direct
    }
    let q = b.source.dot(goal)-b.reset
    let turn = x*x/(2.0*w*pitch*time)
    let modeled = work+b.visc-b.temporal-b.pressure-b.central
    let recovered = (modeled+q+store-turn)/den
    let fx = impulse.x-b.source.x
    let fz = impulse.y-b.source.y-(store+goal.dot(impulse)+modeled-b.reset)/w
    let ua = goal.x+fx/(2.0*w*pitch*time)
    let v = (ua*ua+w*w).sqrt()
    let cd_force = -(ua*fx+w*fz)/(0.5*v*v*v*chord*time)
    let sc = rho/time
    std.sys.Stdio.eprintln("loads,$n,$phase,$steps,$cl,$cd,$lift,$drag,$ratio,${x*sc},${z*sc},${wall*sc},${den*sc}")
    std.sys.Stdio.eprintln("budget,$n,$phase,${work*sc},${b.visc*sc},${q*sc},${store*sc},${turn*sc},${b.temporal*sc},${b.pressure*sc},${b.central*sc}")
    std.sys.Stdio.eprintln("check,$n,$phase,${(fx-x)*sc},${(fz-wall)*sc},${recovered-drag},${cd_force-drag},${(square-b.loss)*sc},${(work-b.loss)*sc}")
    for i in 0..bins.len() {
        let v = bins[i]
        let group = if i < 6 { "position" } else if i < 10 { "connectivity" } else { "nose_only" }
        let alt = if i < 6 { "${v.half*sc}" } else { "" }
        std.sys.Stdio.eprintln("region,$n,$phase,$group,${names[i]},${v.links},${v.width},${den*sc},${v.square*sc},$alt,${v.direct*sc},${v.axial*sc},${v.single*sc},${v.change*sc}")
    }
    assert (work-b.loss).abs()+(square-b.loss).abs() < 1e-10
    assert (q-b.relative).abs()+(store+goal.dot(impulse)-b.storage).abs() < 1e-10
    assert (fx-x).abs()+(fz-wall).abs() < 1e-10 && (recovered-drag).abs()+(cd_force-drag).abs() < 1e-10
}

test "audit open loss" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,32,64,128] { for phase in [0.0f64,0.5] { report_loss(n,phase)? } }
    }
}
EOF
awk '
/^priv fn step_open[(]/ {on=1; steps++; sub("step_open[(]","loss_step(mut obs: LossTrace,")}
/^priv fn open_passage[(]/ {on=1; passes++; sub("open_passage[(]","loss_passage(mut obs: LossTrace,")}
on {
    if ($0 ~ /let a = open_stage/) { stages++; print "        sample_loss(mut obs,m,q,dt*(if j == 2 { 2.0/3.0 } else { 1.0/6.0 }))" }
    sub("= step_open[(]","= loss_step(mut obs,")
    print
    if ($0 == "}") on=0
} END {if (passes!=1 || steps!=1 || stages!=1) exit 2}' pkg/flow/cut/momentum_rk_tests.blood >> "$f"
nice -n 15 blood test --release -k "audit open loss" --timeout 5400 --show-output > rows.log 2>&1 ||
    { tail -30 rows.log; exit 1; }
grep -E '^(loads|budget|check|ok )' rows.log
echo 'grid,phase_cells,partition,region,links,opening_m,b_w_m,filter_w_m,half_to_centres_w_m,signed_w_m,axial_w_m,ungrouped_w_m,difference_squared_w_m' > loss.csv
grep '^region,' rows.log | cut -d, -f2- >> loss.csv
)
```

</details>
