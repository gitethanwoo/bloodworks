# When a cut corner reaches a curved wall

Five [STEP samples](step-contacts.md#measuring-an-imported-solid-a-second-time) have a block cut that ends on a smooth outside face. The cut reaches that face from inside the same solid. Its tip and the outside surface meet at one point, so the wall there has **zero thickness**. A separate body in three of the files also touches the part and can distract from this defect.

## Independent geometry check

The [placements](../app/bw/contact_samples/placements.blood) put the cutting corner at `at`. In [primitive coordinates](../app/bw/contact_samples/pairs.blood) this is `at` for the first shape and `at − shift` for the second. Each rotation fixes the corner and all five gaps are zero. Write ρ = √(x² + y²) and take r from the chosen primitive. Its signed distance is

- (ρ + z/2 − r)/√1.25 for the cone
- √(ρ² + z²) − r for the sphere
- √((ρ − r)² + z²) − r/2 for the torus
- ρ − r for the cylinder.

In all five cases the absolute distance was below 2.23 × 10⁻¹⁶ mm. Rotate the outward unit gradient into part coordinates and dot it with each positive coordinate axis rotated by the saw rotation. Even the largest dot product is strictly negative. Every cut edge therefore heads into the material at the tip.

| File | Curved face | Largest dot | Default `verify` before this check |
| --- | --- | ---: | --- |
| found-693 | second, cone | −0.454117 | two bodies |
| found-1407 | second, sphere | −0.288368 | clean |
| found-1838 | first, cone | −0.322694 | 0.780762 mm wall elsewhere |
| found-3226 | second, torus | −0.171266 | two bodies |
| found-3560 | second, cylinder | −0.077469 | two bodies |

## Verification

Ordinary wall measurements can miss a line of zero length. The [additional check](../pkg/dfm/cut_walls.blood) looks for three perpendicular, reentrant planes at a corner. It requires a vertex inside a single curved piece on the same connected shell and checks the direction above. In the five readbacks this vertex and the corner are distinct in the mesh but have exactly equal coordinates. The nearest boundary of the curved piece at 0.01 mm faceting is at least 0.56 mm away.

The coordinates must also satisfy all four surface equations within roundoff. The bound uses 32 machine epsilons times the largest vertex distance from the origin, with a minimum scale of 1 mm and a maximum error of 10⁻¹⁰ mm. It never merges vertices. If the facets coincide but the equations disagree, the thickness is reported as uncertain. A distinct pair gives a positive measurement only when the true normal projection lands on the smooth vertex and the material is uninterrupted. Oblique cuts, trimmed edges, free forms and projections without a mesh vertex remain outside this check. The existing 10⁻⁶ mm margin for comparison with the requested minimum still applies.

After [generating the samples](step-contacts.md#reproduce-the-179-measured-exports), run

```sh
blood test --release -k 'inside cut corner'
./target/bw verify target/contact-samples/found-1407.step --json
./target/bw verify target/contact-samples/found-693.step --bodies 2 --rule min_wall_mm=0.00005 --json
```

Both verification commands should return 1 with a zero `thin_wall`. Before the correction, allowing two bodies and setting that minimum let all five pass. Only `found-1407` changed its default verdict. Compared with `fdc4538`, the 174 unrelated JSON reports were byte-identical. STEP export and exact retracing are unchanged.

Across all five files, the print wall check at 0.00005 mm found the expected contact in 140 trials. Mesh tolerances were 0.001, 0.002, 0.005, 0.01, 0.02, 0.05 and 0.1 mm. After import each part was checked as read, rotated 71° around (0.3, 0.7, −0.4), rotated and then moved by (1200, −500, 700) mm, and translated to put the tip at the origin. The largest location error was below 2.23 × 10⁻¹⁴ mm.
