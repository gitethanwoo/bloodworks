# Frictionless contact on the actuator’s two 6808 seats

**Both supported strips stayed in compression under the assumed 5 µm radial fit alone.** The front strip averaged 3.077 MPa on the shared hub, 4.9% above the isolated short-hub result at the same mesh spacing. The largest edge readings kept increasing as the mesh was refined.

The calculation addresses press-fit deformation before service loading. **The minimum support width under the actuator’s 200 N side load remains open.** There is no axial clamp force, friction, temperature difference, external force or torque in these contact solves.

## Repeat the checks

```sh
blood run actuator.main --release -- target/seat-assembly --only calculation --only fits --only tolerances
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --show-output -k "seat contact" app/actuator
```

The first command checks the [placed assembly](actuator-fit.md) and lists omitted checks. The second prints the control measurements in mm, N and MPa. Both use the default design. The contact calculation runs only in tests.

## Which surfaces can touch

Use the [free-annulus reference](seat-reference.md) and linearize at radius 20 mm. The hollow 7075-T6 hub runs from radius 10 to 20 mm (E = 71,700 MPa, ν = 0.33). Each generic steel ring runs from 20 to 21.5 mm (E = 206,000 MPa, ν = 0.30). The [bearing model](../pkg/parts/bearings.blood) estimates the 1.5 mm wall. The model omits raceways, rolling elements, bevels, the shoulder beyond the hub, holes for screws and dowels, and restraint from the spacers, flange and housing.

The [hub](../app/actuator/train.blood) runs from Z 43.1 to 60.6 mm. The rear straight bore overlaps it at 43.4–49.8 mm and the front at 54.4–60.6 mm. This leaves 0.3 mm before the first strip and 4.6 mm between strips. The front ring continues alone to Z 60.8 mm. **Unopposed surfaces have zero contact force and no defined contact gap.** The straight-bore model omits 0.005 mm of nominal engagement at each engaged bevel.

The [axisymmetric solver](../app/actuator/axial/annulus_tests.blood) integrates four-node rectangles in the radial and axial plane with a 2 × 2 Gauss rule and weight `2πr`. It includes hoop strain `u_r/r`. Each body has one axial datum. A band factorization gives radial motion under a unit force distributed around each circle. The [contact solve](../app/actuator/axial/contact_tests.blood) combines both compliances. The [two-ring calculation](../app/actuator/axial/contact_pair_tests.blood) retains coupling through the hub across the unloaded spacer span.

At each opposed station, require compressive force `q ≥ 0`, remaining gap `g = u_ring − u_hub − δ ≥ 0` and `q g = 0`. Release tensile stations and reinstate any that would penetrate, solving again after each change. Reject an unresolved set. Positions and radial movements interpolate linearly between aligned nodes. Report pressure by dividing each force by the area halfway to adjacent stations, using half widths at ends. The sum of q is a scalar integral of pressure. The radial vectors cancel around each complete circle.

## Both bearings on the continuous hub

| Axial step (mm) | Rear mean (MPa) | Front mean (MPa) | Rear at Z 49.8 (MPa) | Front at Z 54.4 (MPa) | Front at Z 60.6 (MPa) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.10 | 3.035336 | 3.077077 | 8.520 | 8.057 | 4.836 |
| 0.05 | 3.034848 | 3.076577 | 10.689 | 10.102 | 5.180 |

The scalar integrals on the finer grid were 2,441 N rear and 2,397 N front. Each mean pressure changed by less than 0.017%. The edge reading at Z 49.8 grew by 25.5%. **The edge peak remains unresolved.**

The mean bore movements were +4.170 µm rear and +4.095 µm front. The unloaded front tip at Z 60.8 moved outward 3.9685 µm. The hub averaged −0.820 µm over its whole length, including unopposed regions.

- **Unequal fits.** Use one shaft at its k6 lower diameter limit of +2 µm. Apply the [estimated 12 µm bore reduction](../app/actuator/tolerances.blood) to one bearing only. Rear/front radial fits of 1/7 µm gave mean pressures of 0.642/4.271 MPa. Reversing the fits gave 4.214/0.651 MPa. Every opposed station still carried compression. These are selected combinations of assumed dimensions.
- **Separation control.** Keep the rear fit at 5 µm and set the front fit to zero, outside the design window. On the opposed front strip, 53 of 63 stations opened on the coarse mesh and 105 of 125 on the fine mesh. The maximum modeled gap changed from 0.0753 to 0.0755 µm. The front end still carried compression. This exercises release on a surface that does have a mating part.

## Independent checks on the mean

With equal full-width annuli, Lamé’s solution gives **2.862422 MPa**. At axial steps of 0.20, 0.10 and 0.05 mm the contact solver gives 2.864246, 2.862910 and 2.862547 MPa. Starting at four radial layers in the ring and eight in the hub, each refinement doubles all divisions. Exchanging unit load and probe gives the same compliance to within 10⁻¹⁴ mm/N. Reciprocal work with a uniform pressure also checks each whole-surface mean. For a surface of area A and inward or outward compliance magnitude C, its mean movement magnitude is `C Σq/A`.

There is a separate bound for a common positive fit δ. Let L be the total opposed length, H the whole hub length and W the sum of straight ring widths. With hub and ring compliance magnitudes `Ch = 0.372850` and `Cr = 1.373923` µm/MPa from the full-width solution,

`δ/(Ch + Cr) ≤ mean pressure ≤ δ/[L (Ch/H + Cr/W)]`.

The equilibrium strain energy is `δ Σq/2` by contact compatibility. Cutting away unopposed material and allowing the loaded strips to move independently can only lower the minimum energy. That gives the full-width lower bound. For the upper bound, take the uniform free-cylinder displacement fields on each whole body. Choose equal integrated pressure magnitudes on the hub and the combined rings, with relative movement δ. These trial displacements satisfy every gap constraint, so their energy bounds the minimum from above. The paired result of 3.055381 MPa lies between 2.862422 and 3.084692 MPa.

For the isolated front seat, shorten the free hub to 6.2 mm and retain a 6.4 mm ring. The upper bound becomes 2.934552 MPa. **The coarsest mesh exceeds it** by 0.000050 MPa. A displacement grid can be too stiff. The three finer means fall inside the bounds.

| Axial step (mm) | Mean (MPa) | Mean over final 0.2 mm of support (MPa) | Last station (MPa) | Free ring end movement (µm) |
| ---: | ---: | ---: | ---: | ---: |
| 0.200 | 2.934602 | 3.820989 | 4.225 | 3.802515 |
| 0.100 | 2.933212 | 3.781047 | 4.495 | 3.800968 |
| 0.050 | 2.932832 | 3.770800 | 4.815 | 3.800415 |
| 0.025 | 2.932734 | 3.768353 | 5.180 | 3.800266 |

## Transfer to independent 3D meshes

The [transfer tests](../app/actuator/axial/contact_transfer_tests.blood) integrate the 0.05 mm station forces onto the pressure panels of separate curved TET10 quadrants. They preserve the force resultants within 10⁻⁶ N and solve each body independently with free ends. The prescribed pressures come from the axisymmetric solve. This checks displacement compatibility with another discretization. It does not independently solve for the contact pressures.

For the isolated seat the largest absolute mismatch among the two ends and midpoint falls from 0.02171 to 0.00936 µm. The [best uniform-pressure trial](seat-reference.md) left at least 0.358 µm at one end. With two rings, the hub mesh grows from 1,152 to 9,216 tetrahedra and each ring from 324 to 2,592. Signed mismatch is the circumferential mean of `u_ring − u_hub − δ`. Positive means excess separation.

| Assembly Z (mm) | Coarse mismatch (µm) | Fine mismatch (µm) |
| ---: | ---: | ---: |
| 43.4 | −0.00816 | −0.00961 |
| 46.6 | +0.00038 | +0.00142 |
| 49.8 | −0.02960 | −0.01752 |
| 54.4 | −0.03428 | −0.02075 |
| 57.5 | +0.00078 | +0.00110 |
| 60.6 | −0.00007 | −0.00075 |

The largest absolute mismatch falls to 0.415% of the fit. Some individual readings worsen. Determining actual support under load still requires the real ring section, installed fits and internal clearances, material properties, preload, and a model or measurement that includes circumferential load variation and the clamp path.
