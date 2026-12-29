# Twisted strips cut by a cylinder or cone

Use both STEP options for these cuts.

```blood
let b = bw.step.trace_with_tight_splines(part)?
let text = b.step_with_pcurves("stator")
```

A twisted vane has a bicubic surface. Its cylinder intersection moves
slightly in U as it climbs the vane. The rotor bevel also crosses four
interior U knots. A fixed U rim or a ruling of the surface cannot describe
these intersections. The ordinary trace and `step` retain their output.
The tight trace refuses an unproved spatial cubic. As in
[other paired exports](drum-uv.md), a separate opt-in writer adds
charts only where it can certify both against the written master.

## Scope of the proof

For a point P, let D be its offset from the cylinder origin or cone apex,
A the unit axis and r = R + slope times D·A. The implicit function is

    F(P) = |D × A|² − r².

Work on an open strip with r positive. On each visited row, products
of all pairs of end controls bound F with strictly opposite signs on
the two sides. Its gradient is affine in P. Test every gradient control
against every U derivative control in each cell. Their dot products
must have one sign and magnitude above 0.1 times the product of their
lengths. By convexity this bounds F_u away from zero. Each V has one
root U(V). The axial projection of U motion is below 1e−10 of its
length. The V motion advances along one axis direction by more than
0.1 of its length. The correction −P_u F_v/F_u can therefore change
that axial progress by at most 1e−9 of the V speed.

Bisection proposes roots, including crossings of intermediate U knots.
Split also at V knots. Use U′ = −F_v/F_u to interpolate two cubics,
one spatial and one in U with V affine. Keep both original vertices.
Each chart control hull must fit in one closed knot cell. Compose
the bicubic with this path in Bernstein form, of degree at most
3 × 3 + 3 × 1 = 12. Subtract the elevated spatial cubic. Every
difference control must have norm below 6e−8 mm. This bounds every
point on the span, including between samples. The analytic side uses
the existing squared-radius bound on each cubic. The original and
proposed cuts must advance along their chord and satisfy the existing
two-way [path check](edge-fidelity.md).

This scope excludes folded, tangent and ambiguous sections. Even a
valid crossing can be declined if the proposed subdivision cannot
isolate it. Limits include 256 cells, 256 fitted spans, at most 64
subdivisions per interval, knot gaps above 1e−6 on the patch and
partial derivative bounds below 64 mm per parameter unit. The grid
and refinement charge the existing trace work budget. The chart
writer examines at most 16,384 cells and curve knots per part.

The writer reconstructs the omitted double-knot joints and repeats
the composition check on the actual master. A constant-U rim can
pass directly. It degree-elevates the strip chart and pairs it with
the existing [cylinder](bore-uv.md) or [cone](drum-uv.md) path.
Both charts have degree six and the master's knots. The STEP text
audit checks open paths, ownership by the actual opposite faces,
knots, use counts and the existing seam rules. It checks structure.
The numerical checks run in the writer.

## Independent check

OCCT 7.9.3.1 XDE imports of the default standalone parts, with the
[refined face-use check](step-face-retest.md). Counts compare each
imported edge on each face against that edge's own tolerance.

| Part | Tight | Paired | Uses over tolerance | Peak distance (mm) |
|---|---|---|---:|---:|
| Stator | no | no | 45 / 436 | 7.810e−6 |
| Stator | no | yes | 27 / 436 | 3.942e−6 |
| Stator | yes | no | 36 / 436 | 7.810e−6 |
| Stator | yes | yes | 0 / 436 | 6.168e−8 |
| Rotor | no | either | 56 / 268 | 4.882e−6 |
| Rotor | yes | no | 42 / 268 | 4.623e−5 |
| Rotor | yes | yes | 0 / 268 | 3.010e−8 |

A tighter 3D fit alone still leaves the importer to reconstruct surface
coordinates. Its largest rotor mismatch increased in that control.
Without refitting, only 18 stator tip rims qualified for paired paths.
With both options, 54 stator and 42 rotor edges qualified, including
14 bevel cuts.

Repeated both options in the original and installed poses, after a
37° rotation about (1,2,3) and translation (−7.25,11,13.5) mm, and
after reflection normal to (1,2,3). For each pose, checked the direct
file and three successive native read, retrace and write cycles.

* All 32 imports gave one valid body and shell, zero warnings,
  errors or faulty faces. Stator counts were 69 faces, 93 wires and
  218 edges. Rotor counts were 58 faces, 77 wires and 134 edges.
* All 11,264 edge uses were tested. None exceeded tolerance. The
  peak over all poses was 6.168e−8 mm. Every imported edge tolerance
  was at most 1e−7 mm.
* All 3,072 degree-six paths retained matching knots, range and
  parameterization in OCCT. Adding the paths left all imported 3D
  spline controls and knots identical to the tight-only files.
* All 32 measurement replays passed. The largest absolute volume
  difference between native readback and OCCT was 1.033e−6 mm³ on
  the stator and 3.762e−9 mm³ on the rotor. Interference checks do
  not apply to these single parts.

The ordinary standalone file SHA-256 prefixes remained
`5afa2316af2e` (stator) and `1bb2592bca31` (rotor). The paired
tight files were `08ed0dffc488` and `b3a1d8efb1f2`. Run the Blood
regressions with `blood test --release --timeout 10 -k "radial cuts" pkg/step app/fan`.
