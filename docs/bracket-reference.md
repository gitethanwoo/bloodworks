# Independent 3D check of the M1 L-bracket

The finest brick and TET10 solutions differ by **0.087% in longitudinal stress, 0.084% in vertical movement and 0.055% in energy**. These comparisons use a fixed point and an integral over the load face. They give no converged maximum stress at the sharp corner.

## Reproduce

Run the short tests with `blood test --release -k "brick reference" app/bw`. They include two intermediate brick meshes and the 4 mm tetrahedral solve. The following command adds the full refinement study and prints each reading. It disables cached verdicts for that run.

```sh
BW_BRICK_STUDY=1 BLOOD_THREADS=1 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --timeout 180 --show-output -k "brick reference refinement" app/bw
```

Both models use the default 50 mm wide bracket with an 80 mm flange, 60 mm web and 8 mm walls. Clamp all translations over the web back at y = 0. Distribute 500 N in −Z uniformly over the 400 mm² flange tip at y = 80. Use small-strain, isotropic linear elasticity with E = 68,900 MPa and ν = 0.33. The probe is at (25, 40, 8) mm on the top of the flange. Positive σyy denotes tension.

## Results

All movements are in mm, stresses in MPa and energies in N·mm. The brick count covers the modeled half. The through-wall counts 1, 2, 3 and 4 also give the number across the half-width. Above the flange the web has 7, 13, 20 and 26 layers respectively. Every element conforms to the inside corner. The full-body volume is 52,800 mm³.

| Bricks | σyy | von Mises | Y movement | Z movement | Strain energy | Largest vertex sample |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 17 | 36.7746 | 35.1663 | 0.025185 | −0.131402 | 115.8979 | 62.75 |
| 132 | 37.1391 | 35.2766 | 0.025805 | −0.135313 | 118.2561 | 86.79 |
| 450 | 37.1161 | 35.3089 | 0.025952 | −0.136375 | 118.8510 | 104.21 |
| 1,056 | 37.1010 | 35.3201 | 0.026014 | −0.136830 | 119.1017 | 118.47 |

| TET10 size | Elements | σyy | von Mises | Y movement | Z movement | Applied work | Largest nodal sample |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 868 | 37.1380 | 35.4482 | 0.025137 | −0.130450 | 115.5383 | 60.86 |
| 6 | 2,562 | 37.0906 | 35.2908 | 0.025594 | −0.133703 | 117.3739 | 72.04 |
| 4 | 7,564 | 37.1567 | 35.3123 | 0.025836 | −0.135553 | 118.4020 | 77.18 |
| 3 | 18,246 | 37.0991 | 35.3159 | 0.025883 | −0.135841 | 118.5707 | 78.51 |
| 2 | 62,590 | 37.0687 | 35.3192 | 0.026029 | −0.136945 | 119.1667 | 93.17 |

The tests compare the absolute difference divided by the magnitude of the brick result. They require all five quantities within 1% for 450 bricks against 4 mm TET10, and within 0.2% for 1,056 bricks against 2 mm TET10. At the finest pair the differences in von Mises and Y movement are 0.00245% and 0.0570%.

Agreement at the finest pair can understate discretization error. The final refinement changed the magnitude of the vertical displacement by 0.33% for bricks and 0.81% for tetrahedra. Both exceed the 0.084% difference between the two finest solutions. These runs give no bound on the error relative to the continuum solution.

**Peak counterexample.** On the last three brick grids the largest vertex sample is always at the same re-entrant edge point (25, 8, 8) mm. It rises by 20% and then 14%, while the two probe stresses change by less than 0.1% per step. The TET10 nodal maximum also grows by over 20% between 4 and 2 mm nominal size. Brick samples are one-sided vertex limits. The production solver averages tetrahedral stress tensors at shared nodes. Their respective maxima sample different fields, and the ideal sharp corner can be singular. A design decision based on local peak stress needs a physical corner radius, fixture model and local convergence study.

## Independent checks

- The [brick mesh](../app/bw/brick_mesh_tests.blood) covers x = 25 to 50 mm. Only the normal displacement is held on the mirror plane at x = 25. This is exact symmetry of the geometry, supports, material and load. All three displacement components vary through the width. A tensor product of Simpson weights distributes the half-load. The only solver reused is the [test-only direct band elimination](../app/bw/stress_check_plane_tests.blood). The production solver uses a separate tetrahedral mesh, stiffness assembly, boundary treatment, iterative solver and stress recovery.
- Each [27-node brick](../app/bw/brick_cell_tests.blood) interpolates three displacements by quadratic Lagrange polynomials in x, y and z. The element stiffness integrates the isotropic elastic bilinear form with 3 × 3 × 3 Gauss points. This integrates all terms exactly on the rectangular cells. An affine patch test adds translation and rotation to uniform extension and transverse contraction, checking 70 MPa, stored energy and stiffness symmetry.
- [Recovery](../app/bw/brick_recovery_tests.blood) directly differentiates the displacement field, averages the two limits at y = 40 and reflects across x = 25 before computing von Mises. It integrates half the stress–strain contraction for strain energy. Across all four meshes the relative difference from half the final force–displacement product is below 5 × 10⁻¹⁰. Integrating the stress against shape gradients gives the nodal forces by virtual work. The clamp and the y = 40 cut of the free end each balance 500 N within 10⁻⁶ N. Moments about X at the respective sections are 40,000 and 20,000 N·mm within 10⁻⁴ N·mm.
- The [comparison](../app/bw/brick_reference_tests.blood) uses the production TET10 point query. On each flat quadratic tip triangle the three vertex shape functions integrate to zero and each midside shape function integrates to one third of its area. The test reconstructs the work from those displacements and verifies the complete 400 mm² load face. For a linearly ramped load, this work equals the stored elastic energy.

This is an internal comparison between independent numerical formulations. The same idealized dimensions, load, restraint and material assumptions enter both. See the [reduced-model comparison](stress-comparison.md) for the effect of allowing transverse stress. Neither comparison verifies a physical fixture, alloy condition or safe working load.
