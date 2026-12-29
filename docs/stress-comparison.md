# Stress checks on the bracket and sconce arm

At fixed points away from the supports, the finest 3D solutions agree with separate calculations of longitudinal stress to **1.15% on the bracket** and **4.09% on the straight part of the arm**. The arm calculation misses by **30.3% near the bend**. None of these checks establishes a converged whole-part peak or a safe working load.

Run the comparisons from the workspace root with `blood test --release -k "stress check"`. They build the native solids, mesh each size afresh and solve static linear elasticity with ten-node tetrahedra. The reference calculations are separate Blood implementations in the tests. They share the design inputs, and the arm calculation also uses the solid's section outlines. They have no dependency on the 3D stiffness assembly, linear solver or stress recovery. This is internal numerical evidence. There is no third-party solver result or physical measurement here.

For the corresponding STEP commands see [load cases](load-cases.md). Reimporting a solid can change the mesh. Both cases use the catalog's `al6061_t6` values of 68,900 MPa for Young's modulus and 0.33 for Poisson's ratio. **The arm drawing specifies brass.** Aluminium here is a numerical proxy for comparing solvers. The assumed fixture, force and material cannot establish the performance of the installed lamp.

## L-bracket

The default bracket is 50 mm wide, with an 80 mm flange, 60 mm web and 8 mm thickness. Fix the entire `bracket web_back` at y = 0. Spread 500 N in −Z over `bracket flange_tip` at y = 80 mm. Read the flange top at (25, 40, 8) mm, 32 mm from the inside corner. Both models include the web.

The [plane-stress solver](../app/bw/stress_check_plane_tests.blood) assembles nine-node square elements over the L in the yz plane, integrates each with a 3 × 3 Gauss rule, and solves the symmetric band system by direct elimination. It assumes plane stress across the width. For 4, 2 and 1 mm squares the computed Z displacements are −0.141417, −0.142744 and −0.143333 mm. All three give 37.5000 MPa of longitudinal tension, consistent with the rectangular-section estimate `6 × 500 × 40 / (50 × 8²)`. The 3D model can also carry transverse stress, which affects displacement and the equivalent stress.

| Nominal size (mm) | Tetrahedra | σyy (MPa) | von Mises (MPa) | Z movement (mm) | Whole peak (MPa) |
|---:|---:|---:|---:|---:|---:|
| 8 | 868 | 37.1380 | 35.4482 | −0.130450 | 60.86 |
| 6 | 2,562 | 37.0906 | 35.2908 | −0.133703 | 72.04 |
| 4 | 7,564 | 37.1567 | 35.3123 | −0.135553 | 77.18 |
| 3 | 18,246 | 37.0991 | 35.3159 | −0.135841 | 78.51 |
| 2 | 62,590 | 37.0687 | 35.3192 | −0.136945 | 93.17 |

The [3D test](../app/bw/stress_check_tests.blood) requires each σyy within 2% of the plane solution and the finest displacement within 5% (observed 4.46%). On the three finest meshes, σyy and von Mises must stay within 0.3% and 0.1% of their respective finest readings. The final displacement change must be below 1%. The larger peak near a sharp edge does not enter these limits.

## Sconce arm

Use the complete Y-up arm, with its bores, flutes and wire channel. Fix `spigot bore side` and spread 100 N in −Y over `arm seat`. The seat's area centroid lies at (0, 57, 162.5523) mm on the original facets. The probes are at (0, 4, z) mm, inside the lower wall. The primary probe uses z = 90 mm. The gauge measures the change in distance along Z from z = 80 to 90 mm.

The [section solver](../app/sconce/stress_check_section_tests.blood) assumes longitudinal strain varies linearly with height. It integrates area, first moment and second moment along each section boundary, subtracting holes by their winding. It solves for extension and curvature with zero axial force and bending moment `100 × (162.5523 − z)` N·mm. At z = 90 mm the net area is 1,120.856 mm², the neutral axis lies at y = 25.839 mm, and the centroidal second moment is 259,500.49 mm⁴. The calculation uses equilibrium on the free side of each cut. It cannot predict local bore restraint, shear distortion or stress redistribution at the bend.

| Nominal size (mm) | Tetrahedra | In lower wall | σzz (MPa) | von Mises (MPa) | Y movement (µm) | Gauge shortening (µm) | Whole peak (MPa) |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 25 | 38,832 | 118 | −0.586166 | 0.628331 | −0.85455 | 0.092741 | 2.270 |
| 12 | 88,418 | 154 | −0.586448 | 0.628826 | −0.85630 | 0.092783 | 3.694 |
| 4 | 98,282 | 542 | −0.584977 | 0.627590 | −0.85796 | 0.092730 | 3.384 |
| 3 | 122,795 | 1,260 | −0.585607 | 0.628668 | −0.85904 | 0.092674 | 4.247 |

The local count uses tetrahedron centroids with |x| ≤ 15, 75 ≤ z ≤ 95 and y ≤ 9 mm. Exploratory default meshes at 20 and 16 mm gave only 131 and 129 cells there. The [regression tests](../app/sconce/stress_check_tests.blood) use the default minimum edge setting at 25 and 12 mm and keep it at 1.2 mm for the 4 and 3 mm meshes. This increases local resolution while limiting refinement around small holes. On the last three meshes, the range divided by the smallest magnitude is 0.25% for σzz and 0.20% for von Mises. The changes need not be monotonic.

| Position along Z (mm) | Independent σzz (MPa) | Finest 3D σzz (MPa) | Absolute relative difference |
|---:|---:|---:|---:|
| 80 | −0.645149 | −0.650666 | 0.86% |
| 90 | −0.610578 | −0.585607 | 4.09% |
| 100 | −0.567903 | −0.395706 | 30.32% |

The 5% longitudinal stress comparison must pass at 80 and 90 mm. At 100 mm the underside starts changing slope only 2.75 mm farther out. The test preserves this counterexample by checking for a discrepancy above 20%. Integrating strain along the 10 mm gauge with 2, 4 and 8 midpoint intervals gives shortening of 0.091228, 0.091220 and 0.091218 µm. The finest 3D result differs by 1.60%, inside the 2% limit.

## What the tests measure

- Each test interpolates the **stress tensor** from the volume-averaged nodal stresses before computing von Mises. The bracket uses a six-node surface triangle. The arm uses a straight-sided ten-node tetrahedron. The test samplers require the geometric midpoints to exist and reject missed probes.
- Both cases check force and moment equilibrium about the world origin. The arm allows a 0.5 N·mm difference on roughly 16,255 N·mm because the original and remeshed seat have slightly different boundaries around the holes.
- Agreement with a reduced model applies to the signed longitudinal component. The von Mises column tests stability under refinement. Sharp corners, support rims and the loaded region require separate local modeling before using a peak in a design decision.
