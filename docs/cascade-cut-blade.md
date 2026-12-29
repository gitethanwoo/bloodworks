# Open cells around the 189 mm cascade section

**A single Cartesian square can contain three separate fluid regions.** At 24 cells per pitch the pressure square (7, 18) does. On the N512 axial-velocity grid the [trailing-edge face](cascade-traces.md#a-closed-blade-needs-more-geometry-and-a-pressure-solve) has two separate openings onto one neighboring region. Treating the whole square as one pressure or velocity would join fluid across the blade.

## Build the geometry

The [test helper](../pkg/flow/cut/blade_curve_tests.blood) `open_blade(s)` returns an [OpenGrid](../pkg/flow/cut/graph_tests.blood) for the pressure squares of `station_case(N, phase)`. The default is 32 subdivisions per Hermite segment. Use `open_blade_offset(s, parts, shift)` to control refinement and placement. A shift of (½, 0) cells centres squares on the pitch velocities v. A shift of (0, ½) centres them on axial velocities w. Coordinates are in metres, x along pitch and z downstream. For pitch P and h = P/N the lower left corner is

```text
x₀ = (min x + max x − P)/2 − phase h + shift.x h
z₀ = min z − 3P/4 + shift.y h
```

Minima and maxima here use the input knots. As in the MAC solver, both directions wrap, with N by 2N squares indexed j + Nk. The box contains one blade, clear of both seams.

1. Use the [original Hermite curve](../pkg/flow/cascade_panels.blood) with cumulative chord lengths and one-sided end tangents. Close the two trailing corners with a straight segment. Follow the skin clockwise, with fluid to the left.
2. Split at both coordinates' stationary points and at uniform parameter intervals. Bisect every transverse grid-line crossing on the monotone subarcs. This catches two crossings between samples. Join those vertices by chords for the area and wall geometry.
3. [Sweep the grid lines](../pkg/flow/cut/blade_grid_tests.blood) from outside the blade. Check alternating entry and exit against the wall direction. Store every open interval once on the positive face of its lower or left neighbor, with a link to the other side.
4. Around each touched square follow the wall chords and open intervals with fluid on the left. Each closed counterclockwise cycle gives one fluid piece. Compute its area and centroid using signed triangles relative to a local vertex. Assign both links and wall sides to **piece indices**. An untouched square has either four full openings or none.

The helper accepts N from 16 through 512 and 1 to 128 subdivisions per segment. It requires a simple clockwise section with 5 to 129 knots, a finite base and more than one cell of seam clearance. It rejects corner hits, tangencies on grid lines, coincident edges, ambiguous crossings and inconsistent cycles. It checks the chords for self-intersection inside each square. A whole blade contained in just one cell is unsupported. The separation guard is 10⁻¹¹ in cell coordinates. There is no small-area merge or deletion.

## Independent checks

Run `blood test --release -k "cut blade"`. The [adversarial cases](../pkg/flow/cut/blade_cases_tests.blood) include a U-shaped solid. Three strips on one face open onto a single piece above. Below, just the two outer strips connect. The tests also cover a short dip through one face, an exact knot crossing on the actual blade, reversed winding, crossed chords and ambiguous contacts.

The [geometry checks](../pkg/flow/cut/blade_check_tests.blood) recover the excluded area and both first moments by subtracting all fluid pieces from the box. An independent five-point Gauss rule integrates the original clockwise curve, including its base. The integrands have degree at most eight.

```text
A  =  ∮ z dx         =   299.186971251 mm²
Mx = −∮ x² dz / 2   =    34.238539107 mm³
Mz =  ∮ z² dx / 2   = 14819.449061685 mm³
```

Errors below are absolute differences divided by the respective exact magnitude, in parts per million. The last column sums **absolute** area changes over matching fragments from the preceding refinement and divides by A, also in parts per million. This catches local changes that cancel in total area.

| Grid | Subdivisions | A | Mx | Mz | Sum of area changes |
| --- | ---: | ---: | ---: | ---: | ---: |
| N32 pressure | 4 | 104.307 | 9456.84 | 89.555 | — |
| N32 pressure | 8 | 27.403 | 2493.19 | 23.496 | 100.264 |
| N32 pressure | 16 | 7.098 | 638.52 | 6.100 | 26.799 |
| N32 pressure | 32 | 1.787 | 159.78 | 1.536 | 6.958 |
| N32 pressure | 64 | 0.450 | 40.07 | 0.387 | 1.760 |
| N512 w | 16 | 4.711 | 475.92 | 4.004 | — |
| N512 w | 32 | 1.476 | 139.82 | 1.262 | 4.219 |
| N512 w | 64 | 0.411 | 37.95 | 0.352 | 1.421 |

At N32 on all three grids, doubling the subdivisions reduced each integral error to at most 30% of its previous value. The checks require unchanged connections and opening lengths and centres within 10⁻¹⁴ m. At N512 the largest individual area change from 32 to 64 subdivisions was 4.9645 × 10⁻⁵ h². Relative to each fragment's finer area, the largest change was 0.138%.

For **every fragment**, sum outward normals times edge length, including the solid wall. The sum must vanish. With coordinates centred on the reported centroid and scaled by h, integrate x and z against those normals to recover the area times the identity matrix. The integrals of x² against the x normal and z² against the z normal must vanish. These checks include both periodic seams. The largest residual at N512 was below 2.5 × 10⁻¹³ in cell units.

## The split at N512

The pressure grid itself also has split cells. With phase zero and 32 subdivisions, N384 happens to miss this case entirely.

| Pressure grid | Squares with multiple pieces | Faces with multiple openings | Minimum fluid area / h² |
| ---: | ---: | ---: | ---: |
| 128 | 2 | 0 | 3.33 × 10⁻⁷ |
| 256 | 2 | 1 | 5.67 × 10⁻⁸ |
| 384 | 0 | 0 | 3.00 × 10⁻⁶ |
| 512 | 1 | 1 | 2.27 × 10⁻⁷ |

On the phase-zero N512 w grid, j = 365, k = 504, the upper face lies at 68.954416 mm. Its open x intervals in mm are **[31.807806, 31.886075]** and **[31.950777, 32.065515]**. The left interval ends on the final Hermite segment. The right interval starts on the straight base. Separate lower pieces with 0.02748 and 0.15233 of a square connect to the same upper piece at 32 subdivisions.

This w grid has 520,129 fluid pieces and 1,039,917 openings. The smallest piece covers 6.068 × 10⁻⁸ h² and the shortest opening spans 2.441 × 10⁻⁴ h. The geometry retains both. Small masses may restrict an explicit time step. This trial checks geometry alone. It cannot establish pressure accuracy, transport stability or blade forces.

<details>
<summary>Repeat the pressure checks and N512 split</summary>

Run this bounded check from the workspace root with Blood on PATH. It copies the two packages under `target` and enables test output only in the copy. The first four records cover pressure grids. The rest cover the N512 w grid, comparing the two inner opening endpoints with a separate bisection on the original skin and interpolation of the base. In the output, `total`, `worst` and `relative` give the summed area change divided by A, maximum change divided by h² and maximum change relative to each finer area. The numbers are fractions.

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
mkdir -p target
d=$(mktemp -d "$PWD/target/cut.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/tail_tests.blood <<'EOF'
namespace bw.flow
test "report split face" {
    provide { std.sys.SystemStdio } {
        let exact = blade_exact(station_case(512,0.0).section)
        for n in [128u64,256,384,512] {
            let grid = open_blade(station_case(n,0.0))?
            let pressure = blade_check(grid,exact,32)
            std.sys.Stdio.eprintln(std.json.encode(pressure))
        }
        let (coarse,start) = blade_dual_check(512,16)?
        std.sys.Stdio.eprintln(std.json.encode(start))
        for parts in [32u64,64] {
            let (g,stats) = blade_dual_check(512,parts)?
            assert stats.split_cells == 1 && stats.split_faces == 1
            std.sys.Stdio.eprintln(std.json.encode(stats))
            std.sys.Stdio.eprintln(std.json.encode(blade_change(coarse,g,exact.area)))
            coarse = move g
        }
    }
}
EOF
nice -n 13 blood test --release -k "report split face" --timeout 20 --show-output
)
```

</details>
