# How much of the 6808 seat carries load?

**The front journal has 6.2 mm of straight overlap. At 1 µm radial interference the model loses about 0.05 mm on the weakest line under a distributed load, and 0.11 mm under a centre-plane load. At 5 µm every opposed node stays in compression.** The axial shoulder has 144.1 mm² available on the drawing. How much of it actually carries pressure remains unknown.

## Front journal under 200 N

Use the [same actuator and reactions](seat-lateral.md) and [smooth annuli](seat-contact.md). The hollow 7075-T6 hub spans radii 10–20 mm and each steel ring 20–21.5 mm. The ring wall is estimated. Against nominal bores the k6 lower limit gives 1 µm radial interference and its midpoint gives 5 µm. Both bearings take the same fit. Assume small elastic motions without friction, thermal strain or axial preload.

The 200 N load at Z 71.6 mm acts in +X. Applying it at Z 60.6 with +2,200 N·mm about Y preserves the lever. The hub exerts −254.545 N on the rear ring and +454.545 N on the front. Apply the opposing forces on the rings’ outer surfaces as a compressive half-cosine, either spread uniformly along Z or concentrated on each ring’s centre plane. These are two sensitivity cases.

The [straight front bore](actuator-fit.md) spans Z 54.4–60.8 mm. Its last 0.2 mm has no opposing hub. Count additional loss only on the opposed 6.2 mm. The rear has 6.4 mm supported throughout. Each tabulated 3D case checks for nonnegative gaps and normal forces with zero product, and verifies signed force and first moment to 10⁻⁷ N and 10⁻⁷ N·mm.

### Resolved width at 1 µm fit

At each sampled angle, add the lengths of cells with both ends open. Sum again including cells with one end open. Subtract each worst loss from 6.2 mm. For area, sum cells with all four corners open, then cells with any open corner. Divide by the opposed area. These ranges classify transition cells. **They describe mesh resolution and give no error bound for the continuum or hardware.** The mesh has 3n/2 radial layers in the hub and 3n/4 in each ring.

| Load on ring | n | Sectors | Edge step (µm) | Largest gap (nm) | Least width (mm) | Open cells (% of area) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Distributed | 12 | 192 | 6.250 | 0.435 | 6.1500–6.1563 | 0.114–0.152 |
| Distributed | 16 | 384 | 4.167 | 0.457 | 6.1458–6.1500 | 0.127–0.152 |
| Distributed | 20 | 384 | 3.125 | 0.471 | 6.1469–6.1500 | 0.131–0.151 |
| Centre plane | 12 | 192 | 6.250 | 1.129 | 6.0813–6.0875 | 0.415–0.499 |
| Centre plane | 16 | 384 | 4.167 | 1.143 | 6.0833–6.0875 | 0.437–0.489 |
| Centre plane | 20 | 384 | 3.125 | 1.142 | 6.0844–6.0875 | 0.444–0.486 |

With distributed loading the strip opens at Z 60.6 on the −X side. The centre-plane load also opens the +X side at Z 54.4, which becomes the weakest line. Contact forms a single axial interval on every sampled line. On the final grid the front mean pressures are 1.2067 and 1.2063 MPa at 1 µm, and 3.6680 and 3.6676 MPa at 5 µm, respectively.

### Force near the two edges

Use bands 0.1 mm wide at each edge, matching the offset between bearing and strip centres. Distances are Z coordinates in mm. Sum the normal force magnitudes Q and their signed X components separately. Allow any fraction of each nodal force at the cut to belong to the band. These are [discrete force ranges](../app/actuator/axial/resolution_limit_tests.blood) on the final grid, rounded to 0.01 N.

| Load | Fit | Q at 54.4–54.5 | X at 54.4–54.5 | Q at 60.5–60.6 | X at 60.5–60.6 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Distributed | 1 µm | 28.98–29.60 | 15.52–15.97 | 20.82–21.29 | 13.35–13.69 |
| Distributed | 5 µm | 86.95–88.81 | 15.13–16.36 | 63.77–65.21 | 13.06–14.02 |
| Centre plane | 1 µm | 6.15–6.31 | −2.19 to −2.10 | 6.45–6.60 | 2.02–2.12 |
| Centre plane | 5 µm | 63.89–65.30 | −2.80 to −1.92 | 49.40–50.53 | 1.72–2.44 |

**The X reaction reverses at the first edge** when the load moves to the centre plane. Compression on the −X side outweighs the +X side. The independent 0.05 mm meridian calculation at 5 µm gives +15.89 and +13.54 N for the two bands under distributed loading, −2.37 and +2.05 N under centre-plane loading, assigning half the cut station to each side.

### Where full contact begins

In a closed trial at fixed load, each nodal force has the form q = kδ + b for common interference δ. Check that every slope k is positive. The largest zero −b/k across all nodes gives the first δ that allows full contact. Repeat the unilateral 3D solve at 99.99% and 100.01% of this value. The limiting node opens below it, and every node carries compression above it.

| Model and refinement | Distributed (µm) | Centre plane (µm) |
| --- | ---: | ---: |
| Meridian, 0.10 → 0.05 mm, order 12 | 1.041 → 1.192 | 1.265 → 1.324 |
| 3D, n = 12 → 16 → 20 | 1.586 → 1.653 → 1.700 | 1.574 → 1.642 → 1.689 |

Both models separate at 1 µm and close at 5 µm. **The transition still shifts with refinement.** The calculation cannot set an installed fit requirement.

## Shoulder and stack geometry

In the [stack test](../app/actuator/axial/resolution_shoulder_tests.blood), let H be hub length from the stop, S spacer width, R and F the rear and front bearing widths and c the 0.3 mm bevel. The ring projects past the hub by `P = R + S + F − H`. Straight overlap is `min(F−2c, H−R−S−c)`. Uncovered width is `max(0,P−c)`.

Use the [existing estimates](../app/actuator/tolerances.blood). Allow each 7 mm bearing to narrow by up to 0.12 mm and assume symmetric errors on H (17.5 ± 0.015 mm) and S (4 ± 0.010 mm). The expressions are monotone in each dimension. Checking the 16 corners gives **6.175–6.345 mm** available overlap and 0–0.225 mm uncovered. Adding nominal load losses to an extreme stack would ignore changes in both support and lever.

The [carrier stop, spacer and flange](../app/actuator/train.blood) meet [ring faces](../pkg/parts/bearings.blood) over nominal radii 20.3–21.4 mm. Each available annulus has area A = 144.105 mm² and second moment I = 31,344.6 mm⁴ about Y. Intersecting the four pairs of triangulated faces gives 143.356–143.509 mm². The default [facets](../pkg/solid/shape/shapes.blood) place flats on bores and corners on outside diameters. Independent regular-polygon formulas match the intersections within 10⁻⁸ mm² and 10⁻⁶ mm⁴. Moving the flange 0.001 mm away removes its overlap.

If axial pressure transmits moment M with compressive resultant C, `|M| ≤ 21.4 C` by the outer radius. For linear pressure `C/A ± M x/I`, compression or zero everywhere needs `|M|/C ≤ I/(21.4 A) = 10.164 mm`. **Only if the shoulder carried the entire overturning moment** at Z 61.1, `200 × (71.6−61.1) = 2,100 N·mm`, would these tests imply at least 98.1 and 206.6 N respectively. Bolt load sharing, clamp force and shear path are unknown. Neither value specifies preload.

Even a known C and M would leave contact area undetermined by statics. Set `e = |M|/C`. Place two equal circular patches at `x = ±r` inside the annulus with `r > e`. Give them forces `C(1 ± e/r)/2`. The forces are positive and recover C and the moment magnitude. Both patches can shrink as pressure rises. This argument tests equilibrium alone. Elastic compatibility and material limits would add constraints.

## Independent 3D calculation

The earlier [TET10 replay](seat-lateral.md#independent-3d-replay) transferred a signed pressure component between meshes. Its 2.68 nm front mismatch exceeded the apparent openings. Here each grid **solves its own contact forces**, sharing the [band factorization](../app/actuator/axial/annulus_tests.blood) and material inputs with the meridian study.

- [Eight-node bricks](../app/actuator/axial/resolution_brick_tests.blood) fill polygonal annuli. Use Cartesian interpolation and 2 × 2 × 2 Gauss integration. Check work under dilation, rigid motion, a traceless linear field and alternating axial motion.
- The [mesh](../app/actuator/axial/resolution_grid_tests.blood) grades layer positions toward the interface with a power of 2.5. The edge step applies over the first 0.2 mm and last 0.1 mm. Reflection symmetry permits cosine modes for radial and axial motion and sine modes for circumferential motion. For S sectors, modes 0 through S/2 include every discrete frequency.
- In the [bending solve](../app/actuator/axial/resolution_system_tests.blood), remove rigid translation and tilt locally before computing internal forces. Apply the transpose to preserve work and solve the residual twice. This addresses cancellation that gave a moment error of 2.06 × 10⁻⁷ N·mm on one mesh.
- The [contact solve](../app/actuator/axial/resolution_contact_tests.blood) shares only opposed radial motion plus the specified fit and unknown gaps. It updates both rings’ tractions when nodes open or reclose. Allow release within 0.2 mm of each front edge. Refuse any remaining tension anywhere. A replay prescribes the solved gaps and recovers all angular force moments. Scaling both fit and load fivefold from 1 µm and 200 N preserves the open nodes as a numerical control.

### Check between angular nodes

For adjacent directions separated by h, let `e₀,e₁` be their radial unit vectors, a and b the gaps and `v₀,v₁` the ring’s tangential movements relative to the hub. At fraction t along the chord, take `d = (1−t)e₀ + te₁`. The [projected radial opening](../app/actuator/axial/resolution_tests.blood) times `|d|` is

`a(1−t)² + b t² + C t(1−t)`, where `C = (a+b) cos h + (v₀−v₁) sin h`.

Since `|d| ≥ cos(h/2)`, the sliding contribution is bounded by `|v₀−v₁| sin(h/2)/2`. This also bounds any intersample penetration. For a and b positive, completing the square shows that `C + 2√(ab) > 0` guarantees positive gap throughout. Check both axial ends because motion varies linearly along Z.

On the final grid the bound is below 0.053 nm. At 1 µm fit the distributed and centre-plane cases have strictly positive projected gap over entire cells covering 0.130% and 0.410% of the opposed area.

The result depends on the surface normal. Project the **same displacement** onto a flat mesh face instead. At the two angular endpoints the gaps become `a cos(h/2) + v₀ sin(h/2)` and `b cos(h/2) − v₁ sin(h/2)`. This diagnostic gives apparent overlaps up to 4.23 and 4.08 nm, larger than either opening. Entire cells covering 0.088% and 0.128% remain separated by both measures. Tangential motion vanishes on the ±X symmetry lines. These checks use the original radial solution and cannot establish contact equilibrium for flat faces.

### Check against the meridian

Compare mode 1 under the distributed load at the nominal fit. Project radial motion onto cos θ and subtract the average of the end displacements from the strip midpoint. This removes translation and tilt. Use graded grids all the way to each end and 384 angular sectors.

| Strip | 3D bow for n = 8 / 16 / 24 (nm) | [Meridian](seat-lateral.md) (nm) | Final difference (nm) |
| --- | ---: | ---: | ---: |
| Rear | +10.487 / +10.716 / +10.762 | +10.811 | 0.049 |
| Front | −12.504 / −12.724 / −12.768 | −12.826 | 0.058 |

This checks the bending response alone. The difference gives no error bound for local opening.

## What remains unknown

Radial contact supplies no axial restraint. Each ring has an arbitrary axial datum. If a single shoulder applied compressive pressure to an otherwise axially free ring, the net axial force could vanish only with zero shoulder pressure. Predicting shoulder contact requires the installed stack, clamp force and actual shoulder geometry. The radial model omits the raceway, bevel engagement, rolling elements, spacer contact, holes, heat and [loads associated with torque](actuator-equilibrium.md). It cannot certify a minimum support width or edge pressure.

## Reproduce

The first command runs the routine controls. The second adds all three fine grids serially. It took about 5 minutes and 1 GiB on the validation machine.

```sh
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --show-output --timeout 10 -k "seat resolution" app/actuator

BW_SEAT_RESOLUTION=1 BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --show-output --timeout 720 -k "seat resolution refined width" app/actuator
```
