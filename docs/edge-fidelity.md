# Tighter 3D cubic edges

Use `trace_with_tight_splines` for a solid whose cubic edges must stay within
10⁻⁷ mm of **each supporting surface**. The ordinary tracer and the STEP writer
retain their defaults.

```blood
let b = bw.step.trace_with_tight_splines(solid, slack: 0.2)?
let file = b.step("arm")
```

`slack` is the maximum travel of a facet corner in mm. The cubic distance limit
is fixed. The operation first runs `trace`. It can return `bw.solid.Error` for
any ordinary trace failure, an unsupported surface, a failed or inconclusive
bound, or an exhausted work limit. It never substitutes the original loose
curve after a failed bound.

This is a one-sided distance from the 3D curve to each underlying surface.
The finite knot rectangle counts for patches. The test leaves face trims
and topology to the ordinary audits. It gives no distance to an exact
intersection curve at a grazing angle and no guarantee for an importer's
2D path. Lines, circles and ellipses keep their existing checks.

[Cone cuts](drum-uv.md) extend this option to a bounded family of conical
sections, cross-drilled openings and adjoining tangent strips. The same
note shows how to request both charts on a cylinder meeting a cone.

## How the bound works

The working target is 6 × 10⁻⁸ mm. The margin covers arithmetic, the small
departure of a straight ruling from the stored patch, and omitted Bézier
joints. Recovering the latter from the written double knots must move each
control less than 10⁻⁹ mm on both curves and patches. Over each unit span the
polynomial moves by at most that amount. The checks also limit amplification
when dividing by a ruling length or a sum of radii.

* For planes, check the signed offsets of all cubic controls. For cylinders,
  bound the degree-six polynomial for squared radius error. Divide by a
  positive lower bound on the sum of the two radii.
* For an existing patch rim, try both parameter directions. Compare all four
  controls of each cubic against a restricted boundary span.
* A ruled patch has one V span with controls at thirds of every straight
  ruling, within 10⁻¹⁰ mm. Write it as `A(u) + v D(u)`, with V normalized
  to [0,1] and `D = B − A`. For a cubic `C`, the distance to that finite
  segment is the norm of the cross product `(C − A) × D` combined with the
  positive overrun `max(0, (A − C) · D, (C − B) · D)`, divided by `|D|`.
  Bound the numerator using all seven degree-six Bernstein coefficients.
  Convexity bounds the norm and the positive overrun together. The minimum
  projection of the four D controls onto the first ruling bounds the
  denominator below. This catches excursions beyond a patch end even when
  the continuation fits perfectly.

A transverse plane cut of a ruled patch has an explicit height
`v = (offset − normal · A) / (normal · D)`. The denominator must keep a
single, well-separated sign. Use the cut and its derivative at profile
knots to construct cubic Hermite pieces, then bisect until the bounds pass.
Constant D gives the exact cubic plane slice up to rounding. Both old and
new paths must advance along their chord. Split them at matching projected
distances and bound each pair's difference by its control hull, below the
ordinary 10⁻⁵ mm fitting allowance.

To refit an edge shared by two cylinders, every generator of the smaller
one must cut the larger one twice. Require the same derivative sign along the generator and the
same monotone angular travel before and after. Keep the endpoints, correct
interior joints and bisect only spans missing the bound. Closed rims still
require one complete turn. A split rim keeps its original edges.

A shared corner can move only at an isolated meeting of two planes and a
ruled patch, with two open cubic edges and a line identifying the same raw
vertex. The correction must be less than 2 × 10⁻⁶ mm, finish within 10⁻¹⁰ mm
of all three surfaces and respect `slack`. The trace repeats the solid,
band and plane-cut checks after fitting.

The scope is deliberately small. An edge or patch direction may have at most
256 spans. A trace permits at most 40,000 cubic pieces and 40,000 interval
comparisons. Controls, plane offsets, cylinder origins and radii must be
within 10,000 mm of zero. Other cubic cases, including a general free-form
intersection without a supported rim, may be refused.

## Sconce arm measurements

Run `blood test --release -k "tight splines" pkg/step app/sconce`. The tests
include a rational plane cut, a finite overrun between passing quarter samples,
a change of crossing branch and an independent de Boor evaluation of written
bore edges. The arm fixture uses `sconce.arm(sconce.Params {})` rotated −90°
about X then 180° about Y.

The table compares both traces using `b.step("arm")` on the `a8bad9e`
base with this option added. Open CASCADE 7.9.3.1 read one valid shell with 96 faces, 110 wires, 241 edges
and 155 vertices in both cases, with no warnings. The native solid retained
all 231 edges, their directions and loop membership.

| Measure | Ordinary | Tighter |
|---|---:|---:|
| Cubic edges / spans | 64 / 1,332 | 64 / 1,398 |
| STEP bytes | 832,784 | 845,596 |
| 3D uses above 10⁻⁷ mm | 12 / 128 | 0 / 128 |
| Largest 3D gap, mm | 6.3391 × 10⁻⁶ | 5.9622 × 10⁻⁸ |
| Lifted 2D paths above imported tolerance | 42 / 482 | 38 / 482 |
| Volume, mm³ | 217046.676498 | 217046.676463 |
| Median trace time, ms | 23.9 | 39.8 |

The timing used one thread, a release build, one warm-up and seven alternating
runs per mode, excluding file output. Fourteen edges and four corners changed.
The two roof cuts went from 64 spans to two each, the four chamfer slices
from two or four to 16 each, and each bore from 48 to 118.

| Support | Uses | Ordinary peak, mm | Tighter peak, mm |
|---|---:|---:|---:|
| Channel roof | 2 | 6.34 × 10⁻⁶ | 5.77 × 10⁻¹⁴ |
| Chamfer slices | 4 | 4.66 × 10⁻⁶ | 3.35 × 10⁻⁹ |
| Adjacent chamfer rims | 2 | 1.75 × 10⁻⁶ | 8.56 × 10⁻¹⁴ |
| Spigot bore | 2 | 1.07 × 10⁻⁶ | 5.96 × 10⁻⁸ |
| Grub screw bores | 2 | 2.19 × 10⁻⁷ | 1.38 × 10⁻⁸ |

Independent checks sampled 1,025 positions per imported cubic use plus knot
eighths and near-end points, then refined local maxima. Plane and cylinder
distances used their equations. Patch checks projected onto the bounded
surface with a second Open CASCADE projector at the measured maxima.
Of twelve ordinary gaps above 10⁻⁷ mm, ten exceeded the imported tolerance.
Two of those ten escaped the lift check. On face/edge pairs 50/144 and
55/156 the imported V reached 1.0000012493, outside the patch. The closest
point at V = 1 was 1.74887 × 10⁻⁶ mm away.

The controls used the arm as drawn, the rotated arm above, a further
39.25° rotation about (1, 2, −3) and a reflection with the same normal.
The latter two were translated by (−161, 73.5, 39.125) mm. A fifth pose
translated the unrotated arm by ten times this vector. All five and four
additional unrotated plate widths (121, 122, 124 and 125 mm) read back
without notes and retraced tightly in Bloodworks. Independent
transfer found no gap above 10⁻⁷ mm among 1,168 direct and 1,154 rewritten
cubic uses. The tilted and reflected cases each needed two existing seam
repairs on direct import, and the 121 mm variant needed one. The tilted and
reflected splits recombined on native retrace.

A separate trial with the extrusion parameter curves from `f6ecef2` reduced
the tighter arm's lifted-path flags to six of 482. Four cylinder uses missed
by up to 2.173 × 10⁻⁷ mm and two ellipse uses by about 9.11 × 10⁻⁶ mm.
Tighter 3D edges alone cannot resolve those 2D reconstruction errors.
