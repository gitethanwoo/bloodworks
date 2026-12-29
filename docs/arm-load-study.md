# Signed stress in the sconce arm after STEP export

At z = 100 mm the imported arm's longitudinal stress differs from the native result by **1.84%** on the 12 mm mesh and from simple bending by **30.58%**. The discrepancy with the beam model is already present before export. The underside changes slope just 2.75 mm beyond the probe.

## Repeat the STEP measurements

Use the [export and assumed C87860 M01 brass](load-cases.md#try-a-specific-cast-brass) from the load examples. Check the arm's SHA-256 against the value beside the aluminum table. Each command fixes the bore and distributes a total force uniformly over the seat. Coordinates are in mm with Y up. Read `refinement.levels[].stress.zz_mpa`. Negative values mean compression.

```sh
blood build bw.main --release -o ./target/bw
arm=target/sconce/step/arm.step
arm_probe() {
  ./target/bw pick "$arm" "$1" --hold "spigot bore side" --push "arm seat=$2" \
    --material brass_c87860_m01 --meshes 16,12 --clear-of 15 --json
}
for z in 80 90 100; do arm_probe "0,4,$z" 0,-100,0; done
for x in 12 -12; do arm_probe "$x,4,90" 100,0,0; done
```

## Compare signed σzz in MPa

The [native test](../app/sconce/stress_check_tests.blood) gives the construction and independent ten-node interpolation. For this study we repeated its solve on `oriented(arm(Params {})?, true)?` with `Material.brass_c87860_m01()` and the forces below. We also read the STEP solid at 0.01 mm tolerance and repeated the interpolation on its mesh. Both routes use the same 3D solver. The independent sampler agreed with the CLI to six decimals at all ten STEP measurements.

| Seat force | Probe (x, y, z) | Section | Native 16 | STEP 16 | Native 12 | STEP 12 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 100 N down | (0, 4, 80) | −0.645149 | −0.650817 | −0.651286 | −0.652536 | −0.651578 |
| 100 N down | (0, 4, 90) | −0.610578 | −0.586285 | −0.583022 | −0.586448 | −0.585740 |
| 100 N down | (0, 4, 100) | −0.567903 | −0.398295 | −0.399751 | −0.401598 | −0.394218 |
| 100 N in +X | (12, 4, 90) | −0.283016 | −0.284994 | −0.284886 | −0.284878 | −0.284115 |
| 100 N in +X | (−12, 4, 90) | +0.283016 | +0.285595 | +0.283767 | +0.285576 | +0.284131 |

The [section calculation](../app/sconce/stress_check_section_tests.blood) uses the native outline, independent of the 3D solve. Under the downward load the 12 mm STEP stresses at z = 80 and 90 differ from the section values by 1.00% and 4.07%. The 10 mm gauge between them shortens by 0.061012 µm from the difference in Z displacements. Integrating the section stress divided by the brass modulus over eight midpoint intervals predicts 0.059970 µm.

For the side pull, the symmetric section at z = 90 has centroid x = 0 and `Iyy = ∫x² dA = 307625.20 mm⁴` including the holes. Bending predicts `σzz = −100 × (162.5523 − 90) × x / Iyy`. Both 12 mm STEP readings are within 0.40% of that prediction. This checks the sign reversal across the arm. The offset force also twists the arm, which the section estimate omits.

## Check refinement and load handling

- **Local resolution.** The 16 and 12 mm STEP meshes both had just 13 tetrahedron centroids within 5 mm of (0, 4, 90). Near (0, 4, 100) the counts rose from 140 to 222. In a separate library run we used [the native test's settings](stress-comparison.md#sconce-arm) for `TetMesh.fill` with `finest: .Some(1.2)` at nominal 4 and 3 mm. Counts rose to 54 and 106 near z = 90, but only to 233 and 246 near z = 100. At z = 100, σzz stayed near −0.4 MPa (−0.396748 and −0.400259). These counts describe local sampling, with no guarantee of convergence.
- **Balance.** On both CLI meshes and for each force, imbalance was below 2 × 10⁻⁹ N. The support moment about the origin, `centre_mm × reaction_n + torque_n_mm`, agreed with `−(0, 57, 162.5523) × force_n` to within 0.02 N·mm.
- **Combined load.** At (12, 4, 90) on the 12 mm mesh, (40, −100, 0) N gave σzz = −0.724768 MPa. Adding the downward tensor and 0.4 times the lateral tensor at that same point reproduced all six components within 5 × 10⁻¹² MPa. Von Mises stress is nonlinear.
- **Unresolved peak.** The 100 N downward case returns `INCOMPLETE` from `verify` at 12 mm. Replacing the force with (0, −5000, 0) N as a diagnostic gives 31.46 MPa von Mises at (0, 4, 90) and 38.51 MPa beyond 15 mm. The full peak of 183.60 MPa exceeds the assumed 139.96 MPa yield. `verify` reports a yield fault and an unresolved support edge. `pick` still exits 0 for a measured point and includes the peak warning.

These are numerical checks on an isolated, linearly elastic arm. The alloy, support and loads are assumptions. No physical test, converged peak or safe working load follows from this comparison.
