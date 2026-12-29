# Momentum and pressure on the same cut blade

**Hold the 3D port.** This 2D experiment resolves distinct openings around the [189 mm section](cascade-cut-blade.md), carries momentum through them for 16 passages and accounts for the work. The closed budgets survive a change of placement. Drag does not yet survive a change of grid. The experiment is separate from `bw cascade` and `bw fitted`.

## What reaches the wall

1. Use the [pressure graph](cascade-cut-pressure.md) on the original pieces. There is no link across a solid side. Impose the specified bulk axial speed after each stage. Initialize by [transferring](cascade-moments.md) the uniform inlet impulse and projecting once.
2. Use [groups](cascade-groups.md) of area ≥ 0.5 h² for transport. Read their vector means from the first moments of the open fluxes. At each link from group a to b, transfer the same impulse from one to the other. For opening length ℓ, signed speed u and means V the impulse per span at unit density is

```text
dt ℓ [ u (Vₐ + Vᵦ) / 2 + (ν/h)(Vₐ − Vᵦ) ].
```

3. Add the downstream reset at each group centroid. At axial distance z in pitches from the start of the box, its rate for z > 1.5 is 10 W/P times [1 − cos(4π(z − 1.5))], where W is the axial inlet speed and P the pitch. Divide each group's transport impulse by its area. Each member receives that same velocity increment including the reset. Transfer with the mass adjoint on the **original** links, add the numerical loss below, then project. The [wall reaction](cascade-moments.md#wall-impulse) includes the pressure, the piece increment and the discharge correction. Internal links stay in the pressure solve.
4. Use the [three stage update](../pkg/flow/cut/momentum_rk_tests.blood) with weights 1/6, 1/6 and 2/3. Split steps at passage boundaries. Use the initial [larger incoming or outgoing rate per group area](cascade-cut-transport.md) plus 6ν/h² + 20W/P in the step denominator. Abort instead of changing velocities if a stage input, accepted face speed or passage-end piece mean exceeds four times the inlet speed. The last check samples each passage boundary only.

There is no solid velocity extension, no tip leakage model and no resolved no-slip layer. Diffusion here is a graph penalty using the original h even for merged neighbours. It has no tangential stress on the blade. This makes the [slip comparison](cascade-slip.md) a useful control. It cannot establish viscous profile drag or a fan operating point.

## Why check individual openings

A circulation can cancel from every group mean. In a discarded trial with dissipation on group fields alone, one N64 face reached **5,772 m/s** with momentum and work errors below 10⁻¹⁰ and ordinary group speeds. Halving the step did not remove that mode. Simply omitting the extra loss below trips the speed guard in the first N16 passage. A separate periodic alternating circulation gives a reproducible null mode even with no blade.

For each group and each axis, compute the length-weighted mean normal speed of all incident links along that axis. Use the same positive orientation on both sides. Count an internal link twice. Let H subtract the average of the two incident means from each link speed.

```text
Mₑ = h ℓₑ                 γ = 4 |Uin| / (3 h)
increment = −dt γ H² u    loss = dt γ (Hu)ᵀ M (Hu)
```

The map I−H copies link values to their endpoints, replaces them by each group-axis mean and averages back. With half the link mass on each endpoint, the copy is an isometry, averaging back is its adjoint and averaging per group is an orthogonal projection. Thus H is self-adjoint in M with eigenvalues in [0,1]. Both componentwise constants are in its kernel. The increment conserves total momentum and the stage loss is nonnegative. On a uniform line Hu = (2uⱼ − uⱼ₋₁ − uⱼ₊₁)/4, so the loss term has the fourth difference coefficient |Uin|/(12h). Near a cut the stencil changes. This term is numerical, and its coefficient was held fixed for all grids.

For stage inputs uᵢ, increments δᵢ including the projection, and weights bᵢ, the change in kinetic energy also contains

```text
temporal = ½ ‖u_end − u_start‖²_M − Σ bᵢ ⟨uᵢ − u_start, δᵢ⟩_M
storage = drive + reset + pressure + central + temporal − loss − visc
```

Here pressure is the work of the periodic pressure gradient. The discharge drive is separate. Central is the work of the centred momentum flux. Both central and pressure should vanish on a balanced carrier. Visc is the graph diffusion loss. The reset is signed work on the fluid. The extra diagnostic `relative` equals inlet velocity dotted with reset impulse minus reset work. It is not another loss to subtract.

## Controls before the blade run

The [tests](../pkg/flow/cut/momentum_cases_tests.blood) verify a uniform flow plus an alternating circulation with the exact third-order amplification 1 − x + x²/2 − x³/6 at x = γ dt. They test the two momentum sums and the loss identity on a cut blade at both placements. A translated inviscid Taylor–Green vortex on the periodic unit square checks transport, time integration and projection together at t = 0.25. Compare exact opening averages, including the sinc factor. The error below is RMS over both face components.

| Cells per side | RMS m/s at N steps | Numerical loss | Time correction | Correction at 2N steps |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 0.198645 | 0.041824 | −1.15e−4 | −1.44e−5 |
| 16 | 0.055664 | 0.006111 | −3.44e−5 | −4.31e−6 |
| 32 | 0.014273 | 0.000791 | −5.32e−6 | −6.65e−7 |
| 64 | 0.003589 | 0.000100 | −7.00e−7 | −8.75e−8 |
| 128 | 0.000899 | 0.0000125 | −8.87e−8 | −1.11e−8 |

The smooth velocity error falls by about four on the last two doublings. This checks accuracy on uncut cells. The blade introduces an additional length scale and a change of stencil.

## Pressure on the blade

In a stage let d be the signed axial drive increment, B the excluded area and W the fixed axial speed. The periodic pressure plus a body impulse on the fluid is convenient for the projection. To compare with the [full pressure convention](cascade-stations.md), restore the pressure ramp −d z. With the wall directed so fluid is on the left, the outward normal times length is (dz,−dx). Integrating the ramp on every straight side gives the extra axial impulse **on the blade** d ∮ z dx = d B and zero pitch impulse. Check B against 2P² minus the sum of the piece areas. This assumes a closed blade wholly inside the axial period.

The independently accumulated work of the drive is 2P² W d. Axial momentum is fixed, so the full axial impulse on the blade must also equal the integrated reset impulse plus the drive work divided by W. With only the periodic wall load this last identity misses d B. Use the **negative** of the full blade impulse per time for the force (X,Z) on the fluid, at unit density. For tangential inlet speed U and chord c,

```text
a = U + X/(2 W P)       V = hypot(a,W)
CL =  (a Z − W X) / (½ V³ c)
CD = −(a X + W Z) / (½ V³ c).
```

This correction changes only the reported loads. The original long runs retained the periodic wall impulse, drive work and reset for every interval. Reintegrating the geometric ramp and adding it to those records matches 96 fresh passage records across N16 and N32, both placements and the half-step controls. All 31 fields matched within 10⁻¹² absolute or 10⁻¹⁰ relative. At N128 the periodic load alone gives CD 0.0216984. Full pressure gives 0.0180263. The [full data](cascade-open-runs.csv) retain both values.

## Sixteen passages

Use CFL 0.45 at phase zero and after a half-cell pitchwise shift. Repeat phase zero at CFL 0.225. Discard passages 1–8. Average X and Z over 9–16 before resolving CL and CD. Compare 9–12 against 13–16 for drift. Numerical loss is the RK-weighted contribution of H² per second per metre of span at 1.204 kg/m³. The peak face speed spans all 16 intervals.

| N | CL | CD | Shifted CL | Shifted CD | Half-step CL | Half-step CD | Peak face m/s | Loss W/m |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 1.087752 | 0.084020 | 0.810941 | 0.069156 | 1.087752 | 0.084020 | 44.87 | 59.535 |
| 32 | 0.974226 | 0.058903 | 1.052912 | 0.052454 | 0.974226 | 0.058903 | 45.06 | 41.068 |
| 64 | 1.120679 | 0.039777 | 1.161117 | 0.033777 | 1.120679 | 0.039777 | 57.53 | 25.685 |
| 128 | 1.299043 | 0.018026 | 1.236510 | 0.016076 | 1.299043 | 0.018026 | 68.97 | 10.577 |

Peak speed and loss refer to phase zero at the larger step. Across all 12 runs the largest absolute axial impulse discrepancy after restoring the ramp was 7.772e-16 m³/s per unit density and span. The maximum absolute energy discrepancy per passage was 8.436e-15 m⁴/s² in the same normalization. The maximum normalized flux residual was 5.005e-14 and peak local divergence was 4.126e-6 s⁻¹. Very small pieces can amplify the latter.

| N | Grid CL | Grid CD | Shift CL | Shift CD | Half-step CL | Half-step CD |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | — | — | 25.448% | 17.691% | <0.001% | <0.001% |
| 32 | 11.653% | 42.641% | 8.077% | 10.949% | <0.001% | <0.001% |
| 64 | 13.068% | 48.085% | 3.608% | 15.084% | <0.001% | <0.001% |
| 128 | 13.730% | 120.659% | 4.814% | 10.822% | <0.001% | <0.001% |

The N128 grid still fails the mesh or phase screen. Keep the physical interpretation open even where half-step changes are small.

The table uses absolute differences divided by the **current unshifted** magnitude. Require changes ≤2% in lift and ≤5% in drag for grid and placement, and ≤1% in each for the time step. The [individual comparisons](cascade-open-changes.csv) are screens. They do not check wall resolution or replace the production study.

The energy and impulse checks only detect accounting errors. A filter can dissipate substantial energy and still close its budget. The [loss breakdown](open-loss.md) locates most of the filter work near the nose at N128. A separate [wall stress check](cascade-wall-shear.md) accounts for the first transverse moment of each flux. The pressure projection, merged fluxes and ramp in this note apply to the two-dimensional blade. Nothing here changes the moving-rotor model.

## Reproduction

```sh
blood test --release -k 'open momentum' pkg/flow
blood test --release -k 'cut moments' pkg/flow
```

<details>
<summary>Long runs in a separate copy with test output</summary>

The checked-in package has no I/O capabilities. Run from the repository root. The small example covers both placements and the time control. For a large run choose one N and one `row_at` call per invocation. Increase the timeout as required. The last line for each grid reports CL, CD and step count. In each passage line `fx` and `fz` are full forces on the fluid per density per span. `ramp` is signed axial impulse on the blade. The last loop also prints the vortex errors.

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/open.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/long_tests.blood <<'EOF'
namespace bw.flow

priv fn row_at(n: u64, phase: f64, cfl: f64, count: u64) needs { std.sys.Stdio } fails { Error } {
    let s = station_case(n,phase)
    let goal = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
    let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,true)?
    let u = open_start(m)?
    let sums = OpenWork {}
    let steps = 0u64
    for i in 0..count {
        let r = open_passage(m,cfl,i,mut u)?
        let a = r.work
        let (cl,cd) = open_load(s,a,r.duration)?
        let err = open_energy(a)
        let fx = -a.wall.x/r.duration
        let fz = -(a.wall.y+a.ramp)/r.duration
        steps += r.steps
        std.sys.Stdio.eprintln("passage $n $phase $cfl ${i+1} $steps ${a.grouped} $cl $cd ${a.momentum_error} ${a.loss} ${a.visc} ${a.drive} ${a.reset} ${r.least_dt} $fx $fz ${a.storage} ${a.temporal} ${a.pressure} ${a.work_error} $err ${a.residual} ${a.divergence} ${a.source.x} ${a.source.y} ${a.relative} ${a.iterations} ${a.speed} ${r.fragment_speed} ${a.central} ${a.ramp}")
        if i >= count/2 { accumulate_open(mut sums,a,1.0) }
        if i+1 == count {
            let (lift,drag) = open_load(s,sums,r.duration*(count/2).to_f64())?
            std.sys.Stdio.eprintln("average $n $phase $cfl $lift $drag $steps")
        }
    }
}

test "open row long trial" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,32] {
            row_at(n,0.0,0.45,16)?
            row_at(n,0.5,0.45,16)?
            row_at(n,0.0,0.225,16)?
        }
        for n in [8u64,16,32,64,128] {
            for steps in [n,2*n] {
                let (r,b) = test_travel(n,steps)?
                std.sys.Stdio.eprintln("vortex $n $steps $r ${b.loss} ${b.temporal}")
            }
        }
    }
}
EOF
BLOOD_THREADS=1 nice -n 14 blood test --release --timeout 25000 --show-output -k 'open row long trial' pkg/flow
)
```

</details>
