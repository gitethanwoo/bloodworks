# Rounding the 6 / 11 housing groove

**Keep fabrication on hold.** A 0.30 mm shoulder radius clears the nominal pin and ring but leaves only 0.024 mm radial clearance at the ring rim. All three trial radii reduce the largest stresses sampled close to the original junction. At some fixed points they raise stress. The result depends on the housing mesh, and a second concentration appears where the round ends.

## What fits

Use the [6 mm / 11 mm drive](actuator-peaks.md) with the printed front housing, six housing screws and 6808 bearings. The [geometry check](../app/actuator/lip_shape_tests.blood) measures the first groove and bore on the housing and the matching notch on the ring. All coordinates are mm.

- The bore radius is 39.1. The 2.55 radius groove is centred at (39, 0). They end together at Z 28.5. On the loaded side they meet at P = (39.016763, −2.549945, 28.5).
- The [stock pin](../app/actuator/pieces.blood) has radius 2.5 and spans Z 2.2–26.2. Its 2.3 axial clearance keeps the round clear of the loaded length. The nominal radial gaps to the housing groove and ring notch are 0.05 and 0.02.
- The [ring](../app/actuator/train.blood) has radius 39 and reaches Z 28.4. Its unnotched rim controls the allowable shoulder radius. The [8 / 11 arrangement](actuator-peaks.md#comparison-with-the-8-mm--11-mm-design) has a different pin length.

Round the shoulder into both vertical walls with tangent circular sections. At depth d below the shoulder a radius R adds `R − √(2Rd − d²)` radially inside each cavity for `0 ≤ d < R` and zero beyond. This profile keeps the sharp vertical intersection farther down. The 0.10 radial and 0.10 axial gaps to the ring rim give first touch at `R = 0.10 + 0.10 + √(2 × 0.10 × 0.10) = 0.341421` mm when both gaps are nominal.

| Trial radius (mm) | Radial gap at ring top (mm) | Normal gap to arc (mm) |
| ---: | ---: | ---: |
| 0.10 | 0.1000 | 0.1000 |
| 0.20 | 0.0732 | 0.0586 |
| 0.30 | 0.0236 | 0.0172 |
| 0.40 | −0.0354 | −0.0243 |

The 0.40 mm trial clashes even with no pin. A point at radius 38.99, distance 2.75 from the groove axis and Z 28.395 lies in the ring wall beyond its notch and inside the added housing material.

The [process estimate](../app/actuator/params.blood) allows a surface to shift by 0.05 mm either way. Two separate sensitivity checks leave the ring dimensions unchanged.

* With a 0.05 mm inward normal offset of the arc, solve `R − √((R−0.10)² + (R−0.10)²) = 0.05`. First touch occurs at R = 0.22071 mm.
* If the bore and shoulder each shift 0.05 mm toward the ring, the two remaining 0.05 mm gaps give first touch at R = 0.17071 mm.

An inward groove-wall error of 0.05 mm alone consumes all nominal pin clearance. These are illustrative offsets. Confirm the finished profile, concentricity, stack and pin tolerances before choosing a radius.

## Local stress at the same material points

Keep the [production loads](actuator-equilibrium.md) of 200 N along +X at the flange and 15 N·m. Each of three pin grooves carries 128.205 N tangentially and 82.303 N radially. The first groove receives (+82.303, −128.205, 0) N over the stock pin length. The two bearing loads are +454.545 N front and −254.545 N rear along X. The [whole housing](../app/actuator/strength.blood) has rigid fixing bands at Z 53–61.1. The PETG-CF model is isotropic and linear elastic with E = 5,200 MPa and ν = 0.38.

Use the [existing probe direction](../app/actuator/peak_tests.blood) from P along the bisector (0.686056, −0.727549, 0) into material. Each column gives **inward distance / depth below P** in mm. The largest housing mesh in this study drives the local mesh with n = 24 and L = 1 mm. Values are recovered von Mises stress in MPa.

| Radius (mm) | 0.02 / 0.125 | 0.08 / 0.125 | 0.08 / 0.25 | 0.08 / 0.50 |
| ---: | ---: | ---: | ---: | ---: |
| Sharp | 8.162 | 8.658 | 5.788 | 3.821 |
| 0.10 | 13.070 | 10.204 | 6.925 | 4.198 |
| 0.20 | 14.571 | 9.577 | 8.559 | 4.735 |
| 0.30 | 10.527 | 8.090 | 9.507 | 5.507 |

The first point stays at (39.030484, −2.564496, 28.375) even as the free surface moves. Its axial stress is tensile in all four cases, at 8.139, 13.257, 13.273 and 8.529 MPa. Using the local displacement gradient directly gives von Mises values 8.322, 13.771, 14.394 and 10.611 MPa. The raw whole-housing sharp solution at this point gives 5.638 MPa on this mesh. Transferred displacements do not validate its under-resolved stresses.

### Change the whole-housing mesh

The [transfer](../app/actuator/lip_boundary_tests.blood) uses three curved TET10 meshes of the same sharp housing. All three are coarser than the production meshes. Reaction errors stay below 10⁻⁶ N and 0.15 N·mm about the flange centre. Each of the last four columns gives the first probe in MPa at n = 24 and L = 1 mm.

| Housing edge / finest (mm) | Turn | Tetrahedra | Sharp | R0.10 | R0.20 | R0.30 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 5 / 1.25 | 24° | 75,468 | 7.882 | 12.577 | 13.988 | 10.102 |
| 3 / 0.9 | 16° | 162,473 | 8.056 | 12.895 | 14.373 | 10.385 |
| 2.5 / 0.75 | 12° | 267,229 | 8.162 | 13.070 | 14.571 | 10.527 |

**The R0.30 result crosses the existing 10.4 MPa screen.** Even on the middle mesh the recovered and direct readings are 10.385 and 10.468 MPa. The [body screen](actuator-peaks.md#what-the-report-counts) excludes this region. Comparing local results with its threshold illustrates sensitivity only.

### Change the local mesh and cuts

Each entry below is the highest von Mises stress at any integration point within 0.30 mm of P, in MPa. This fixed region distinguishes the junction from the artificial ends of the model. The full maxima follow below. Use the 267,229-tetrahedron housing throughout.

| n | L (mm) | Sharp | R0.10 | R0.20 | R0.30 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1 | 36.45 | 26.44 | 19.84 | 17.26 |
| 12 | 1 | 51.11 | 28.06 | 21.09 | 17.81 |
| 16 | 1 | 64.17 | 29.42 | 21.62 | 17.89 |
| 20 | 1 | 76.03 | 30.20 | 21.63 | 18.18 |
| 24 | 1 | 86.96 | 30.69 | 21.97 | 18.27 |
| 24 | 0.75 | 101.06 | 30.94 | 22.26 | 18.65 |

At L = 1, the first probe for R0.30 changes from 10.163 to 10.349, 10.431, 10.489 and 10.527 MPa with refinement. At L = 0.75 and n = 24 it reaches 10.746 MPa. Changing L moves the prescribed boundaries and the end of the round and changes element sizes.

### Where the largest stress moves

Use all integration points in the patch at n = 24. Positions below are global (X, Y, Z) coordinates in mm.

| Radius (mm) | L = 1 maximum (MPa) | Position at L = 1 | L = 0.75 maximum (MPa) | Position at L = 0.75 |
| ---: | ---: | --- | ---: | --- |
| Sharp | 86.96 | (39.018, −2.551, 28.499) | 101.06 | (39.018, −2.551, 28.499) |
| 0.10 | 30.69 | (39.011, −2.544, 28.437) | 30.94 | (39.011, −2.544, 28.436) |
| 0.20 | 25.17 | (38.938, −3.319, 28.477) | 29.51 | (38.954, −3.122, 28.477) |
| 0.30 | 25.53 | (38.928, −3.308, 28.466) | 30.20 | (38.944, −3.110, 28.466) |

At R0.10 the peak moves down from the sharp junction. At R0.20 and R0.30 it moves along the bore to the artificial taper, shifting almost 0.20 mm when the cut moves. The full R0.30 peak at L = 1 rises from 17.26 to 25.53 MPa over the five levels. The sharp maximum keeps rising too. These results cannot select an optimum radius, bound the stress in a continuous production fillet or resolve the [fixing restraint](actuator-compliance.md).

## Model and controls

Use local coordinates x and y equal to the signed distances from the bore and groove cylinders, positive into material, and d positive downward. With all three coordinates between −L and L, keep d ≤ 0 or both x ≥ 0 and y ≥ 0. Map back to the negative-Y intersection of the two circles. The pin ends and all applied loads lie outside this patch.

- [Move the mesh](../app/actuator/lip_shape_tests.blood) by (−a, −a, +a). Write m = min(x,y) and v = √(m² + d²). For v < R use `a = R − (v + √(2R²−v²))/2`, zero outside. On the original free surfaces m or d vanishes and this places the nodes on the tangent arc. To preserve the original cuts multiply a by `1 − 3t² + 2t³` with `t = max(0, 2 max(x,y)/L − 1)`. The radius is local to the junction.
- Use [5n³ bricks](../app/actuator/lip_grid_tests.blood) with stations ±L t(0.1 + 0.9t) for t = 0, 1/n, …, 1 on each coordinate. Prescribe identical three-component displacements on identical cut nodes for every radius. Leave the remaining surfaces free. The sharp housing never receives feedback from the changed patch. Pin contact and support compliance remain prescribed by the housing study.
- Check the quadratic displacement interpolation against the whole solver’s point query. On the smaller two meshes up to six of 8,761 cut nodes missed the skin. Use linear extrapolation from two interior samples spaced at most 0.0001 mm apart there. All cut nodes located directly on the largest housing mesh.
- [Integrate the bricks](../app/actuator/lip_brick_tests.blood) at eight Gauss points. Require a positive Jacobian determinant over each whole cell using its triquadratic Bernstein coefficients. This caught a fold between Gauss points in an early mesh. The [negative control](../app/actuator/lip_patch_tests.blood) moves the far unit-cube corner to (0.6, 0.6, 0.6). All eight sampled determinants exceed 0.25 but the far determinant is −0.2.
- Verify rigid motion and uniaxial tension in a distorted column. Check cut reaction balance and compare displacement work with the volume integral of σ:ε. [Recover nodal tensors](../app/actuator/lip_reading_tests.blood) by weighting each stress sample with its volume and node shape function, then interpolate the tensor before calculating von Mises stress.

## Reproduce

The first command runs eight controls. Each opt-in run solves one housing and reuses its displacements for each local grid. The largest took about 83 seconds, with roughly 3 GiB combined resident memory for the compiler and solver.

```sh
(
  set -e
  export BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1
  nice -n 14 blood test --release --timeout 10 -k "lip study" app/actuator
  for mode in small middle large; do
    BW_LIP_STUDY="$mode" nice -n 14 blood test --release --show-output \
      --timeout 550 -k "lip study refined" app/actuator
  done
)
```
