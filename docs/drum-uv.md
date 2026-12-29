# Matching both faces of a cone cut

The drum's 14 remaining [edge-use disagreements](drum-curves.md) all involved
cubics incident to a cone. Four uses were inner sections against planes.
The other ten came from five cylinder intersections, each measured on both
walls. Two are complete stud holes and three are open arcs below the posts.

```blood
let b = bw.step.trace_with_tight_splines(solid)?
let file = b.step_with_pcurves("drum")
```

Use `bw.step.assembly_with_pcurves` for already placed parts. The ordinary
`trace`, `step` and `assembly` keep their defaults. The tight tracer returns
an error if a cubic cannot be certified. The optional writer adds both
charts only for a proven pair. Other edges keep their existing representation.
Each `SURFACE_CURVE('cone cut',…)` uses the spatial cubic as master.

## Keeping the intersection

The [tight fitter](edge-fidelity.md) checks whole spans. For a cone of
slope *s*, let *h* measure height above the apex and *D* be the radial
component. Require positive height and radius throughout the control hull.
Bound the degree-six polynomial `|D|² − (sh)²` and divide by a positive
lower bound on `|D| + sh`. The normal error is the radial error divided by
`sqrt(1+s²)`. The target stays 6 × 10⁻⁸ mm. The slope must exceed 10⁻⁶
and the conversion factor must be below two.

When a refit is necessary, leave both ends fixed. Check the source against
the ordinary fit, correct interior joints and bisect failing spans. The
supported branches have independent order checks.

* A plane parallel to the axis and clear of the apex cuts the cone once at each
  transverse coordinate. Require monotone progress in that coordinate.
* For a parallel cylinder clear of the apex, every generator has one
  positive root. For a perpendicular drill the full disk nearest the apex
  must lie inside the positive cone. Its generators have two roots. The
  derivative of the cone equation along the generator must keep its sign.
  Preserve angular direction and travel on the cylinder, including a
  complete turn for a closed bore.

Match every old cubic to a contiguous group of new spans. Compare along
its own chord by subdivision of both control hulls. The distance must
stay below 10⁻⁵ mm with a 10⁻⁷ mm reserve. The existing four refinement
passes, 256 spans per edge and 40,000 interval comparisons apply.

A tangent plane and cylinder meeting a cone may have small normal drift
along their shared strip. Replace only the normal coordinate by a linear
interpolation of the two end heights in the original parameter. This
preserves the double-knot joins. Check travel, monotone axial progress
and both surface bounds again. Reprojecting a corner at tangency could
displace it much further along the surface.

## Two parameter curves

Eligible edges are open axial cuts on single bounds, or closed cross-drills
with a circular end and established seams on both walls. Reconstruct the
omitted double-knot controls from the serialized knots. The cylinder uses
the [existing angular construction](bore-uv.md). STEP cone V is axial
height relative to the placement circle. Elevate its exact cubic to
degree six. Use the same spatial knot values on both walls.

For the cone angle, interpolate value and the first two derivatives at
each end plus the midpoint value. This only proposes a degree-six
polynomial *U*. To test it, on each normalized span bound

`(D × D′) · axis − U′ |D|²`.

The twelve Bernstein coefficients bound this degree-eleven residual.
Divide by a lower bound for `|D|²` from projection onto the initial
radius. Integration from the exact initial angle over at most one unit
of parameter bounds the angular error. Multiply by the larger radius
bound to require less than 2 × 10⁻⁸ mm of tangential error. The radial
budget is 6.2 × 10⁻⁸ mm times the conversion factor. Their combined
quadrature bound must stay below 9.2 × 10⁻⁸ mm before output rounding.

The [text audit](../pkg/io/step_rims.blood) checks both owner surfaces,
closure flags, spatial and angular knot sequences and exactly one edge
per declared pair. Numerical verification belongs to the writer. Tests
also decode the written controls with de Boor's algorithm.

## Independent checks

Run `blood test --release -k "cone cuts" pkg/step pkg/io app/fan`.
The cases include an exact parabola on a cone whose angular interpolant
misses by more than 4 × 10⁻⁷ rad between interpolation sites, an
off-branch bore, a reversed cut, a skew drill and altered STEP records.

Open CASCADE 7.9.3.1 imported each drum as one valid body with 187 faces,
one shell, 268 wires, 524 edges and 348 vertices. There were no transfer
warnings. The [face check](step-face-audit.md) used 4,096 intervals
on spline paths plus knot probes. Each test covered 1,048 edge uses.
These are sampled measurements of the imported curves.

| Standalone drum | Above tolerance at equal parameter | Off the entire edge | Peak separation (mm) |
| --- | ---: | ---: | ---: |
| Ordinary trace, either writer | 14 | 9 | 1.297 × 10⁻⁵ |
| Tight trace, ordinary writer | 10 | 0 | 5.130 × 10⁻⁷ |
| Tight trace, both charts | 0 | 0 | 5.853 × 10⁻⁸ |

The same counts held at the installed pose. Open CASCADE retained all
20 new degree-six paths across these two poses, with the same knots
and spatial controls as the tight trace alone. No edge tolerance
increased. The maximum imported edge tolerance in each pose fell
from 3.56 × 10⁻⁶ to 10⁻⁷ mm.

Tight trace with both charts
passed in four poses including a 37° rotation about (1,2,3) followed by
translation (7,−13,23) mm, and reflection across the plane normal to
(1,2,3). All four passed again after each of three native reads at
0.01 mm and tight re-exports. The largest observed separation over these
16 files was below 5.872 × 10⁻⁸ mm. Tight re-export after reading the
ordinary standalone and placed files also passed. The two-part assembly
with an independent reference block passed all 1,072 uses and the
interference check. Six additional section and bore files passed in
original and transformed poses.

For the full native fan, place the parts with `f.put(f.poses()?)?`, use
the tight tracer only for the drum and export with
`assembly_with_pcurves("desk fan", items)`. All 31 bodies, bounds,
topology counts and eight measured overlap volumes were preserved.
The installed drum's measured volume changed from 95936.880144 to
95936.880222 mm³. Native boundary integration gave 95936.880226 mm³.
The drum cleared 14 uses. **161 other uses still exceeded tolerance**
out of 2,764 total, with 137 off the whole edge and three unresolved.
The other components' discrepancy rows were unchanged.

| SHA-256 | Ordinary | Both options |
| --- | --- | --- |
| Drum | `e76a8b49a1997f1439818fed794ac0aebea34d428138ca6943036e3f80d6dffb` | `edbe01dfee5d72ded34cf887402c2aa0319b3f918dd06560c019c2b2247377bb` |
| Fan | `f8092fba1a9d10f45d1bf191a2a208768e6be61b984d611affc167ed252bb4e5` | `1fb98b020b98687a94a7164f35612885a9078520e73ece65f3200849392bcf89` |

Two deliberate fallbacks retain four sampled disagreements each. A
drill blocking the host generator retains one added seam on import.
A through-drill keeps the existing end treatment. The tighter spatial
bound alone cannot guarantee how a reader reconstructs either chart.
## Separate shape error from mismatched parameters

Each assembly below uses the same 31 parts. The direct Blood fan export
and the independently substituted drum yielded identical STEP bytes.
The [surface replay](step-pcurves.md) compares 2,764 uses. Of those,
1,048 belong to the drum.

| Drum in assembly | Above tolerance | Off the whole edge | Near at a different parameter | Unresolved |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 175 | 146 | 26 | 3 |
| Tight trace | 171 | 137 | 31 | 3 |
| Tight trace with both charts | 161 | 137 | 21 | 3 |

All remaining discrepancies came from the stator (45), rotor (56) and
stand (60). The [tight tracer](edge-fidelity.md) refused these three
components. They retained the ordinary trace. No other component changed
its measured bounds, volume or placement.

A second distance check on stator edges 58, 70 and 82 found admissible
nearby parameters for all 786 flagged probes in each assembly. The largest
adjustment was below 5.77 × 10⁻⁸ in the spatial curve parameter. The
parameters remain ordered between the original endpoints. Both the evaluated
reader point and an exact evaluation of the stored spline at each checked
point were within tolerance of the new witness. This moves three uses per
file from unresolved to near in a separate record. **All three still fail
at equal parameters.** No tolerance was increased. Probes alone cannot
bound the entire interval.
