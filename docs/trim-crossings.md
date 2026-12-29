# Crossings between trim samples

[`sew_trimmed`](trim-sew.md) checks for a curved face crossing a finite affine plate after pairing edges and before triangulating the faces. A proven crossing names both faces. The check uses the same **0.000008 mm** clearance on each side at every mesh tolerance.

## A crossing missed by both the grid and the mesh

The [regression shell](../pkg/solid/sewing/crossing_tests.blood) has a 60 mm square base at zero and four straight lid edges at 2 mm. Write `G(t) = 3t(1-t)(1-5t/8)`, the cubic Bézier polynomial with controls `[0, 1, 3/8, 0]`. Its maximum is 0.54 at `t = 0.4`. For `g = G(u)G(v)`, the lid height is

```
z = (2 - D g) / (1 + a g)
D = (2 + dip (1 + a × 0.54²)) / 0.54²
```

The minimum is `-dip` at `(0.4, 0.4)`. With `dip = 0.000020` mm, all 25 interior sixth-grid points are over 0.08 mm above the base. Every lid mesh vertex stays above zero at 0.1 mm tolerance. Before the adaptive check all four variants sewed as sound shells at that tolerance. They use `a = 0` or `0.002`, each with and without two insertions of knot 0.27 in U and one of 0.61 in V.

All four now report `crossing between lid and base` at 0.1 and 0.02 mm, including after rotation, translation and face reordering. A minimum of +0.000020 mm still produces a sound shell.

## How the check works

The fast single-span Bézier test still uses its interior grid and checks the whole control hull against a complete plate. The [adaptive check](../pkg/solid/sewing/crossing.blood) also handles positive rational weights, multiple spans and polygonal openings.

1. Reject distant or one-sided control hulls. Extract rational Bézier spans and bisect their homogeneous controls. The positive weights bound the signed height on each child.
2. Evaluate the original NURBS at candidate points strictly inside its retained trim. Require a point farther than the clearance on **each** side.
3. The retained region is connected, so a path between those points meets the infinite plane. For every cell that could contain a zero, project its hull onto the coordinate plane where the plate has greatest area. The projected bounding rectangle, padded by the clearance, must lie inside the plate without touching an outer edge or hole. Subdivide undecided cells.

A horizontal edge excludes points on its segment. A regression puts a distant hole edge on the same horizontal line as the centre of the only span containing the dip. Discarding that centre as a boundary point used to skip the whole span.

A slot test puts the entire zero line along a repeated knot inside a 1.2 × 36 mm opening. The two witness points project onto solid material on opposite sides of the slot. Checking the whole possible crossing keeps that example clear.

## Limits

The adaptive path requires an exactly affine, unweighted bilinear plate and closed, straight trim loops inside both knot domains, with at most 64 edges per face. It shares the projection code's weight, knot-spacing and 24,000-control extraction limits. Each pair has a budget of 4,096 cell visits and 32 levels of subdivision. Coverage includes the entire untrimmed source, so another possible zero outside the plate can prevent a diagnosis. Rounding a plate's corners out of exact affine alignment can also exclude it.

Tangencies, dips within the clearance, curved trim edges, two curved supports and unresolved cells can escape this test. Mesh inspection still runs when the check finds no crossing. A coarse mesh can miss a small feature.

Run `blood test --release -k "trim crossing"` for the fixtures, including a work limit with 64 distant coplanar plates. Run `blood test --release -k "trim sewing"` for the surrounding shell checks.
