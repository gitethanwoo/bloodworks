# The clipped drum in STEP case 29

**The source sketch gives about 16.981614 mm³.** Open CASCADE’s Gauss result for this export is low by 0.00207246 mm³, or 0.01220% of that estimate. Its Gauss–Kronrod result and the original solid both agree with direct sections to within 0.0000003 mm³. The two integration rules differ on the same imported body.

Run the [section test](../app/bw/contact_samples/clipped_drum_tests.blood) from the workspace root.

```sh
BLOOD_THREADS=1 blood test --release -k 'case 29'
```

The reference uses only the [placement](../app/bw/contact_samples/placements.blood) and the [primitive definitions and order of motions](../app/bw/contact_samples/pairs.blood). It needs no facets, tracing, STEP file or mass report. The test compares against `bw.mass.weigh` after integrating.

## Section geometry

The drum turns about z. Scale both radius and height by D = 5.7433153607226615 mm. The [cubic interpolation](../pkg/solid/shape/shapes_outline.blood) through the three sketch points gives two spans, each with 0 ≤ t ≤ 1.

| Span | Radius / D | Height / D |
| --- | --- | --- |
| Lower | 0.6 + 0.5t + 0.45t² − 0.45t³ | −1 + 0.8t − 0.2t² + 0.2t³ |
| Upper | 1.1 + 0.05t − 0.9t² + 0.45t³ | −0.2 + t + 0.4t² − 0.2t³ |

Height increases on each span. Inverting the appropriate cubic gives the disk radius r at any height z between the caps. The test checks the normalized height residual at every inversion.

The torus has major radius R = 2.694217060525352 mm and tube radius b = R/2. Apply the two rotations, first `align`, then `twist`, to its axis and its center relative to `at`. Keep z vertical and point x along the horizontal projection of the rotated axis. With y completing the right-handed frame, the center C is approximately (5.742090436, −0.263655154, 0.181483152) mm and the axis is (h, 0, v) ≈ (0.895415771, 0, −0.445230949).

At axial distance u between −b and b the torus section is an annulus with radii R ± q, where q = √(b² − u²). Let k measure distance in the perpendicular direction (v, 0, −h). The area scale from (u, k) to (x, z) is one.

```text
x = Cx + hu + vk
z = Cz + vu − hk
√max(0, (R − q)² − k²) ≤ |y − Cy| ≤ √((R + q)² − k²)
```

Split k at −(R + q), −(R − q), R − q and R + q. Intersect each y interval with the disk chord x² + y² ≤ r².

The cutter removes the points where both A·(P − at) ≥ 0 and B·(P − at) ≥ 0. Here A and B are the original world x and z directions after the saw rotation. Their y components in this frame have opposite signs, about 0.65245 and −0.19509. The inequalities give lower and upper y bounds. If the lower exceeds the upper, retain the entire chord. The other cutter planes are at least 40 mm from `at`, while even |at| + 2D is below 40 mm.

## Convergence and controls

Integrate the retained length over u and each k interval. On every interval map sample i to the fraction (1 − cos θ)/2, where θ = π(i + f)/N and i runs from 0 through N − 1. The weight is the interval length times π sin θ / (2N). The paired columns average two grids with f = 1/2 ± 1/√12 in the outer variable and 1 − f in the inner one. The midpoint column uses f = 1/2 throughout.

A separate calculation integrated over the two drum spans with weight dz/dt and then over x. It evaluated the cubic directly and subtracted the common interval of the saw and the two solids. The x bounds came from |x| ≤ r and |u| ≤ b. It split the interval where the torus meets y = Cy, the two circles of radius b centered at (Cx ± vR, Cz ∓ hR).

| N per interval | Torus midpoint, mm³ | Torus paired, mm³ | Drum paired, mm³ |
| ---: | ---: | ---: | ---: |
| 1,024 | 16.981619644 | 16.981614373 | 16.981608112 |
| 2,048 | 16.981615502 | 16.981614113 | 16.981617269 |
| 4,096 | 16.981614472 | 16.981614125 | 16.981614093 |
| 8,192 | 16.981614214 | 16.981614128 | 16.981614094 |

The two finest paired estimates differ by 0.000000034 mm³. This is empirical convergence. It does not certify the last digits. As a control, the test also integrates the uncut torus and checks 2π²Rb² = 96.5089288370 mm³.

For the shifted controls, change only the final torus translation by `gap × twist.axis`. This moves the ring relative to both the drum and cutter. Each shifted volume differs from the nominal one by more than 0.0018 mm³.

| Gap, mm | Torus paired at 4,096, mm³ | Drum paired at 4,096, mm³ | Original solid, mm³ |
| ---: | ---: | ---: | ---: |
| −0.01 | 16.979290292 | 16.979290048 | 16.979290513 |
| 0 | 16.981614125 | 16.981614093 | 16.981614424 |
| +0.01 | 16.979727841 | 16.979728211 | 16.979728080 |

The regression uses N = 1,024. It checks both torus grids within 10⁻⁶ mm³ of the finer estimates and the original solid within 10⁻⁶ mm³ of their mean. The original measurement must use true faces and meet its requested tolerance.

## Comparison with the export

The [recorded STEP file](step-contact-results.csv) has SHA-256 `94199401c75cb8cede7aabe915078d24fe4e02f68a4b61342109925395fa90f2`. Open CASCADE 7.9.3.1 reported one valid solid, six faces, no faulty faces and three transfer warnings. It made two surfaces periodic and added one seam edge.

| Requested tolerance | Gauss, mm³ | Gauss–Kronrod, mm³ |
| ---: | ---: | ---: |
| 10⁻⁶ | 16.979541660 | 16.981628265 |
| 10⁻⁹ | 16.979541664 | 16.981614016 |
| 10⁻¹² | 16.979541664 | 16.981613983 |

Tightening the Gauss tolerance alone barely changes its result. The comparison supports integration sensitivity in this file. It does not bound the error of any particular trimmed face.

The reference assumes circular revolution. The [drum patch](../pkg/solid/shape/patch.blood) uses 24 cubic arcs around the axis. For one unit arc of angle π/12, the endpoint tangent handles have length 4 tan(π/48)/3. Expanding its Bézier polynomial gives squared radius excess A t²(1 − t)²(1 − 2t)², where A is one quarter of the squared length of the cubic coefficient. Here A < 1.258 × 10⁻⁶ and the polynomial factor peaks at 1/108. Since the profile radius stays below 1.125D, even the entire drum gains less than 2D π(1.125D)² A/108 < 0.000018 mm³ from this approximation. Intersection and subtraction can only reduce that excess. This bound covers the angular approximation alone.
