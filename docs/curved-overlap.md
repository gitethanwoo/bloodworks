# Overlap across circular trim edges

[`sew_trimmed`](trim-sew.md) checks for shared area before joining nearby corners. When two retained regions overlap, it reports both face names. An exact shared arc, a tangent point or an insert that fills a hole exactly has no shared interior.

## A circular insert

Take a 6 × 6 × 2 mm box. On its lid, cut a circle of radius 0.125 at (0.375, 0.625) in the unit UV square. Swap U and V on a copy of the lid. Trim that copy to a disk at (0.625, 0.375).

| Disk radius in UV | Radial fit in mm | Result |
|---|---|---|
| 0.1249995 | 0.000003 clearance | Sews within the existing seam limit |
| 0.125 | Exact | Sews |
| 0.1250005 | 0.000003 interference | Reports overlap between the lid and insert |

Before the curved check, all three gave seven faces, no mesh crossings and a volume of 72 mm³. Joining nearby corners hid the duplicated annular strip. A larger gap still fails the separate edge check.

## What proves an overlap

The search requires the same polynomial surface, with matching controls and knots in the same or transposed order. This includes a saddle whose circular UV trims are curved in space. A point strictly inside both retained regions proves they share an open neighborhood. The existing projection check rules out a fold in the surface.

The search tries points between nearby boundaries and near crossings of the supporting lines and circles. For narrow crossing strips, it probes a quarter of the sketch contact threshold into the material. All candidates are checked against the **original** loops of both faces, including their holes.

The point test counts crossings of the straight edges and arc chords. Replacing an arc by a chord changes parity for exactly the circular segment between them. For a positive sweep that segment is the part of the disk on the right of the directed chord, even for an arc longer than a semicircle. A full circle contributes its disk. Uncertain circle or chord comparisons supply no evidence.

## Scope

This search covers degrees up to three, up to 128 controls per surface and up to 64 line or circular edges per face across all loops. It requires closed endpoint chains and consistent angular endpoints. A [separate test for cubic edges](cubic-overlap.md) handles full uniform Catmull–Rom spans. Different surface parameterizations beyond swapping axes and uncertain endpoints fall outside this check. The separate polygon and complete affine plate tests still apply to their original inputs.

The search can miss overlaps. It tries a finite set of points and spends at most five million membership and edge checks per shell. Ordinary seam and mesh checks still run if no common interior point is found.

Run `blood test --release -k "trim sewing curved" pkg/solid` for the [examples and controls](../pkg/solid/sewing/curved_overlap_tests.blood). They include rotated solids, a saddle divided by an arc, crossing annuli, circular and straight tangencies, complementary major and minor arcs, and an analytic slot test.
