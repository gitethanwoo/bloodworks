# Damping circulation on cut cells

**Both curl filters preserve the projected inlet to roundoff.** At 128 cells per pitch the [original filter](open-loss.md) immediately removes 33.43 W/m, or 32.33 W/m after a half-cell shift. Preserving potential flow alone does not keep the later speeds bounded. Sharing each opening’s mass among its actual loops cleared three first-passage failures without changing the safety limit. This is a test-only experiment on the [open blade](cascade-open.md).

## What the filter sees

Use the [original pressure pieces](../pkg/flow/cut/curl_tests.blood), even inside merged volumes. At each fluid grid vertex, take the four openings extending south, east, north and west. Require their four incident piece IDs to close the walk. Skip wall vertices and incomplete loops. Positive x and z are the original link orientations. The test plan supports 2 ≤ N ≤ 512 cells per pitch.

```text
Cᵣ u = (u_south − u_north) + (u_east − u_west)
mₑ = h ℓₑ                  M = diag(mₑ)
Wᵣ = 1 / Σₑ∈ᵣ (kₑ / mₑ)    K = M⁻¹ Cᵀ diag(Wᵣ) C
γ = 4 |Uin| / (3 h)        Δu = −γ dt K² u
```

- `curl_plan` uses k = 2 everywhere. Each ring contributes half its mass-orthogonal projector.
- `counted_curl_plan` uses the number of rings meeting the opening, one or two. On an isolated ring K² then damps four times as strongly. Both plans give the same stencil in the interior.

Build once per grid. Call `curl_loss(plan,u,speed,dt,mut du)` in place of `normal_loss`. It adds the increment and returns γ dt ‖Ku‖²_M per density and span. This equals −uᵀM Δu. For a single Euler step the kinetic energy change also includes ½ ‖Δu‖²_M. Keep the existing [three-stage correction](cascade-open.md#why-check-individual-openings).

Cauchy–Schwarz bounds Wᵣ(Cᵣ u)² by Σₑ∈ᵣ mₑ uₑ²/kₑ. Summing proves 0 ≤ K ≤ I in M, so the isolated Euler update contracts for γ dt ≤ 2. The plan scales reciprocals by the smallest ring mass. It rejects unresolved intervals of width ≤ 64 N machine epsilons in grid units. The [single-ring test](../pkg/flow/cut/curl_modes_tests.blood) shrinks an opening to 2⁻³⁸ h. No area or aperture floor enters the update.

Graph gradients (φ_b − φ_a)/h telescope on the walk. Opposite sides cancel each constant component. This preserves the [projected uniform kick](cascade-moments.md). The adjoint returns a balanced flux at each pressure piece and zero total impulse along each axis. A local ring never winds around the blade or a period. This protects curl-free circulation. A path through vorticity can still change its circulation.

On a regular solenoidal wave K has eigenvalue [sin²(k_x h/2) + sin²(k_z h/2)]/2. The unresolved diagonal checkerboard therefore decays by 1 − x + x²/2 − x³/6 in one SSPRK3 step, with x = γ dt. The [tests](../pkg/flow/cut/curl_checks_tests.blood) also check weighted work, momentum, gradients on split fragments and the [local affine strain](open-loss.md#a-smooth-flow-that-activates-the-filter).

## Initial power and remaining modes

Each pair gives original and half-cell pitch placement. Use the same [starting field](../pkg/flow/cut/curl_start_tests.blood) and density 1.204 kg/m³. These are instantaneous powers before transport. Neither curl variant exceeded 3.70 × 10⁻²⁸ W/m or changed a speed by more than 7.78 × 10⁻¹⁵ m/s at γ dt = 1.

| N | H² power (W/m) | Independent rings | Openings on just one ring |
| ---: | ---: | ---: | ---: |
| 16 | 72.46 / 59.27 | 508 / 508 | 22 / 20 |
| 24 | 77.74 / 53.16 | 1,143 / 1,144 | 34 / 32 |
| 32 | 52.68 / 58.90 | 2,030 / 2,033 | 42 / 44 |
| 64 | 79.45 / 35.75 | 8,125 / 8,121 | 86 / 88 |
| 128 | 33.43 / 32.33 | 32,490 / 32,486 | 172 / 174 |

A dependence between rings requires equal coefficients across each shared opening. A nonzero coefficient would propagate to every vertex of a complete torus, since a singly used opening forces its coefficient to zero. Thus only a complete lattice loses one row. On these blades every opening belongs to a ring. With E openings and P pieces on a connected graph, the balanced kernel has dimension E − P + 1 − rank(C) = **2** in all ten cases. Two explicit traverses show these are the two throughflows. This count gives no lower bound on damping of the other modes. A separate two-port baffle has a third undamped circulation around a solid strip.

## Why the first passage can still stop

The limit is 4 |Uin| = 123.576 m/s. The table follows three small pieces near the nose at CFL 0.45. Piece speeds are magnitudes of reconstructed mean velocities in m/s. The first crossing is the fraction of a passage when the monitored piece first exceeds the limit after a step. The solver checks raw pieces at passage ends and face speeds every step. The unshifted N64 trial stops on opening 2352 at fraction 0.510. Its entry uses that rejected trial. All counted entries reach a complete passage.

| N | Shift | Piece | Initial speed | First crossing, k = 2 | x opening speed, k = 2 | Piece speed, k = 2 | Piece speed, counted |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 32 | 0.5 | 2014 | 49.48 | 0.230 | 111.23 | 147.53 | 103.12 |
| 64 | 0.5 | 8080 | 57.83 | 0.186 | 91.23 | 146.82 | 119.85 |
| 64 | 0 | 8084 | 61.69 | 0.176 | 123.72 | 164.10 | 118.98 |

Halving CFL gives the same three stops with k = 2. The N32 opening speed grows from 37.3054 to 111.2328. Its stage-weighted pressure, group and filter increments are +678.7338, −222.5101 and −382.2963 m/s. With actual counts the increments are +689.9315, −226.3780 and −423.1084 m/s, leaving 77.7505 m/s. Changing the filter also changes the other two terms.

### What the two aperture averages determine

Each piece has area A and just two perpendicular openings of lengths b and d meeting at one corner. For opposite fluxes of magnitude Q, the [midpoint reconstruction](../pkg/flow/cut/curl_corner_tests.blood) multiplies the two normal speeds by **bd/(2A)**. The factor is 1.3234 on pieces 2014 and 8084, which cover the same physical cut with different group assignments. It is 1.5917 on piece 8080. The transverse first moments of normal speed are unknown.

Let R be the shortest distance from the corner to the impermeable wall. A streamfunction changes by Q along this segment. Thus the peak speed is at least Q/R. For the three rows these bounds are **111.96, 96.89 and 124.53 m/s**. The last one exceeds the limit independently of aperture quadrature.

For a local counterexample, centre a quarter disk of radius R at the corner. Use a purely azimuthal speed (Q/R) f(r/R) inside, zero outside. Take f symmetric, flat at 32/31 and taper linearly to zero over the first and last 1/32. Its integral is one and its first moment is ½. This continuous, divergence-free field matches both aperture fluxes and has zero wall speed. Its mean velocity magnitude is QR/(√2 A). For the two shifted pieces this gives 13.81 and 28.86 m/s, with peaks 115.57 and 100.02 m/s. These are compatible local fields. The actual subcell profiles remain unknown. Keep the speed guard.

<details>
<summary>Reproduce the inlet and first-passage checks</summary>

Run `blood test --release -k 'cut curl' pkg/flow` for the controls. From the repository root the script below instruments an ignored copy. Inlet rows give N, phase, pieces, links, rank, free modes, singly used and unused links, minimum width/h, three powers and peak correction. For each piece the first two rows use k = 2 and the next two use actual counts. They report piece, CFL, multiplier, initial mean speed, crossing (2 if absent), final time fraction, initial and final x speeds, mean speed, Q/R, pressure, group and filter increments.

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/curl.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
f=pkg/flow/cut
awk '
/^priv struct OpenMotion/ { print; print "    curl: CurlPlan"; next }
/^priv struct OpenWork/ { print; print "    kick: f64 = 0.0, grad: f64 = 0.0, damp: f64 = 0.0"; next }
/^    if m.smooth / {
    print "    let i = if g.n == 32 { 600u64 } else { 2352 }"
    print "    b.kick = du[i]"
    print "    b.loss = curl_loss(m.curl,u,m.goal.norm(),dt,mut du)"
    print "    b.damp = du[i]-b.kick"
    active=1
    next
}
active { if ($0=="    }") active=0; next }
/^    let force = cut_impulse/ {
    print "    b.grad = (p.pressure[g.links[i].a]-p.pressure[g.links[i].b])/g.h"
}
{ sub("OpenMotion [{] terms:", "OpenMotion { curl: curl_plan(g)?, terms:"); print }
' "$f/momentum_tests.blood" > "$d/$f/momentum_tests.blood"
awk '/^    b.wall =/ {
    print "    b.kick += weight*a.kick"
    print "    b.grad += weight*a.grad"
    print "    b.damp += weight*a.damp"
} {print}' "$f/momentum_rk_tests.blood" > "$d/$f/momentum_rk_tests.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > "$f/report_tests.blood" <<'EOF'
namespace bw.flow

test "report corner and inlet" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,24,32,64,128] {
            for phase in [0.0f64,0.5] {
                let a = curl_start(n,phase)?
                let m = a.modes
                std.sys.Stdio.eprintln("inlet $n $phase ${a.pieces} ${a.links} ${m.rank} ${m.free} ${m.single} ${m.empty} ${a.minimum} ${a.normal} ${a.curl} ${a.counted} ${a.peak}")
            }
        }
        for (n,phase) in [(32u64,0.5f64),(64,0.5),(64,0.0)] {
            let s = station_case(n,phase)
            let goal = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
            let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,true)?
            for counted in [false,true] {
                if counted { m.curl = counted_curl_plan(m.plan.grid)? }
                for cfl in [0.45f64,0.225] {
                    let u = open_start(m)?
                    let result = try replay(m,cfl,0,mut u)
                    if counted { assert result is .Ok(_) } else { assert result is .Err(.Unstable) }
                }
            }
        }
    }
}
EOF
awk '
/^priv fn open_passage/ { on=1; sub("open_passage","replay"); sub(" fails"," needs { std.sys.Stdio } fails") }
on {
    if (/while time < target/) {
        print "    let probe = curl_corner(g,if g.n == 32 { 600 } else { 2352 })"
        print "    let start = piece_mean(g,u)?[probe.piece].norm()"
        print "    let first = u[probe.x]"
        print "    let crossing = 2.0f64"
    }
    if (/if b.speed >/) {
        print "        let v = a.velocity"
        print "        let z = piece_mean(g,v)?[probe.piece].norm()"
        print "        let t = (time+dt)/tau"
        print "        if z > 4.0*m.goal.norm() { crossing = crossing.min(t) }"
        print "        if b.speed > 4.0*m.goal.norm() || time+dt >= target {"
        print "            let bound = v[probe.x].abs()*g.links[probe.x].length/probe.radius"
        print "            assert (v[probe.x]-first-b.grad-b.kick-b.damp).abs() < 1e-10"
        print "            std.sys.Stdio.eprintln(\"piece ${probe.piece} $cfl ${probe.gain} $start $crossing $t $first ${v[probe.x]} $z $bound ${b.grad} ${b.kick} ${b.damp}\")"
        print "        }"
    }
    print
    if ($0=="}") on=0
}' "$f/momentum_rk_tests.blood" >> "$f/report_tests.blood"
BLOOD_THREADS=1 nice -n 15 blood test --release --timeout 180 --show-output -k "report corner and inlet" pkg/flow
)
```

</details>
