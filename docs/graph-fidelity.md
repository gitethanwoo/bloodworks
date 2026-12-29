# Rational STEP rims for a round bore in curved caps

Use this opt-in export when the cylindrical wall and both Bézier caps
must agree closely along each rim. It **replaces the two fitted 3D cubic
curves** with rational curves composed from the caps. The cap surfaces,
cylinder, outer walls, vertex positions and directed edge uses stay in
place. The five direct [graph bore examples](graph-bore.md) grow from
24–51 kB to 95–97 kB each.

```blood
let plate = bw.step.bore_plate(trim, 0.005, "plate")?
let file = plate.graph_bore_step("plate")?
```

The same option works with a [checked graph bore in 3DM](graph-bore-rhino.md).
Choose new output paths.

```sh
blood run bw.samples.bores.main --release -- --pcurves target/rational
blood run bw.samples.bores.main --release -- --3dm target/archives
blood build bw.main -o target/bw
./target/bw rhino target/archives/graph.3dm --step target/from-graph.step --pcurves
blood test --release -k 'graph bore'
```

Omit `--pcurves` to keep ordinary STEP output. The separate
[`step_with_pcurves`](spline-support.md) method for ruled walls also
keeps the original space curves.

## Why a fitted edge can miss

The ordinary writer uses a cubic chain fitted to both faces under the
existing 1e-5 mm fit budget. A reader then has to recover a parameter
curve on each face. Both steps contribute error. A successful transfer
and a valid solid can coexist with an edge above the reader's tolerance.

To separate these effects, measure the master curve's radial error on the
cylinder. Project the same point along the bore axis onto the cap and
measure the axial gap there. Finally compare the master at each parameter
with each surface evaluated at its own pcurve at that parameter. A
nearest-point distance can be smaller than the axial height difference.

The table gives maxima in mm across two rims per file, using 4,097
parameters per rim. Each row covers the five plates `graph`, `round`,
`oblique`, `tilted` and `back`.

| STEP path | Cylinder radial error | Cap axial gap | Largest matched-parameter gap |
| --- | ---: | ---: | ---: |
| Ordinary | 9.37e-6 | 8.93e-6 | 4.24e-5 |
| Ordinary from 3DM | 9.42e-6 | 9.02e-6 | 4.23e-5 |
| Rational | 2.40e-14 | 1.50e-14 | 1.54e-13 |
| Rational from 3DM | 2.31e-14 | 1.60e-14 | 1.42e-13 |

## How the two representations meet

The [geometric checks](../pkg/step/graph/graph_check.blood) require the
explicit generator of `bore_plate` and two complete, oppositely used
rims. Both cubic chains must already fit their supports, turn once in
the correct sense and have separated axial ranges. The markers must lie
on one generator. Each cap is one bicubic cell and every control of the
second must be a translate of its mate by the marker displacement within
1e-7 / 32 mm. Projection perpendicular to the drill must be affine and
invertible. The writer checks the projected grid and inverts its two
basis vectors to recover the cap parameters.

The [composition](../pkg/step/graph/graph_ring.blood) divides the circle
into 16 equal angular spans. Around each span's middle direction let
`z` run linearly from `−t` to `t`, with `|t| = tan(π/32)` and sign
chosen for the original edge direction. Set `W = 1 + z²`. In the radial
and tangent directions the unit circle has coordinates
`((1 − z²)/W, 2z/W)`. The inverse affine map gives homogeneous quadratics
`U/W` and `V/W` on the cap. The three curves share one parameter interval
per span.

- The cap pcurve follows those quadratics. Every weighted control must
  stay strictly inside the cap rectangle.
- Substituting them in the tensor cubic Bernstein basis gives the space
  curve with denominator `W⁶` and degree twelve. The [STEP writer](../pkg/step/graph/graph_write.blood)
  uses this as the `.CURVE_3D.` master of a `SURFACE_CURVE`.
- The cylinder's axial coordinate is the projection of this master onto
  the axis. For the angular coordinate, add `Q(z)/W⁶` to the middle
  angle, where `Q` is the odd Taylor polynomial of `2 W⁶ atan(z)`
  through power eleven.

In real arithmetic the cap composition is exact. The angular approximation
has a uniform bound. For the coefficient `q₁₁` of `z¹¹` in `Q`,

```text
W Q′ − 12 z Q = 2 W⁶ − (2 + q₁₁) z¹²
d/dz (2 atan(z) − Q/W⁶) = (2 + q₁₁) z¹² / W⁷
```

Integrating from zero bounds the angular error by
`E = (2 + q₁₁) |t|¹³ / 13`. Pinning the angular endpoint controls at
the shared span limits adds at most another `E` by positive-weight
convexity. At radius `R` the resulting displacement is at most `2 R E`.
For a 6.25 mm radius this angular contribution is below 7e-13 mm.

The writer also lifts the ideal projected circle to the same denominator
`W⁶`. The largest difference of corresponding projected controls bounds
the whole rational span. A budget of 1e-7 / 8 mm covers angular error,
projection, joint and marker checks and a scale-dependent allowance for
floating point and decimal output. This allowance is a numerical safeguard.
The polynomial identities alone cannot certify another reader's arithmetic.

## Verification and limits

Open CASCADE 7.9.3.1 imported all ten rational files without warnings or
faulty faces. Each retained one solid, seven faces, nine loops, fifteen
edges and ten vertices. On the ten ordinary files the
[per-face check](step-face-audit.md) found 40 of 300 edge uses over
tolerance, including 28 where even the nearest point was too far away.
The rational files had zero such uses at 1,024 and 4,096 intervals. The
imported rim tolerance was 1e-7 mm. All ten independent volume and topology
replays passed. These are separate measurements, outside the automated
tests.

The tests evaluate the saved knots, weights, supports and three curves
at 1,025 common parameters per rim, including all joints. They exercise
both bore directions and reject altered caps, a reversed rim, a missing
seam use, mismatched markers and invalid references. The 3DM command
requires one supported graph bore and checks the transfer before writing.

Native reading uses the master. Retracing removes the temporary seam,
leaving fourteen physical edges. Keep the original `bore_plate` or trim
for another rational export. This method refuses a retraced plate without
the generator, a numerically uncertain projection or a cap whose arc
controls cannot be enclosed. Other kernels may reconstruct their own
pcurves or impose different spline-degree limits.
