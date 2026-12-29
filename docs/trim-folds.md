# Crossings between two curved faces

[`sew_trimmed`](trim-sew.md) can report `crossing between base and lid` before meshing even when every boundary agrees and both curved faces pass their individual projection checks. This complements the [curved face against a plate](trim-crossings.md) check. Both use the same 0.000008 mm clearance.

## A closed shell that passed mesh inspection

The [regression](../pkg/solid/sewing/fold_tests.blood) has four straight walls around a 60 mm square. The base and lid are bicubics with respective heights `1 - h/2` and `1 + h/2` in mm. For the polynomial case,

```
G(t) = 3t(1 - t)(1 - 5t/8)
h(u,v) = 2 - (2 + dip) G(u) G(v) / 0.54²
```

The boundary separation is 2 mm. The maximum of G is 0.54 at t = 0.4, so at (0.4, 0.4) the base rises above the lid by exactly `dip`. For a 0.000020 mm dip every base mesh vertex stays below 1 mm and every lid vertex stays above 1 mm at 0.1 mm tolerance. Sewing previously returned a sound six-face solid with no touches. It now names both crossing faces at 0.1 and 0.02 mm. Cutting away the crossing and adding four ruled inner walls gives a sound ten-face solid with one through-hole.

## Why the surfaces meet

The [frame calculation](../pkg/solid/sewing/fold_frame.blood) maps both knot domains to unit squares. Matching corners selects a swap or reversal on B and suggests three independent coordinate directions x, y and z. Agreement at the corners is unnecessary. A change of height sign at matching UVs alone can occur even on two disjoint faces whose lateral speeds differ.

For the two original surfaces A and B, let D project onto x and y by dot products. Bound the following quantities over the whole square using Bernstein coefficients.

- `d` bounds the largest component in absolute value of `D(A(p) - B(p))`.
- `m > 0` is a lower bound on each diagonal entry of the Jacobian of `D A` minus the absolute value of the other entry in its row.
- `L` bounds the sum of the absolute partial derivatives of `z · A`.

The [search](../pkg/solid/sewing/fold.blood) needs two points with `z · (A - B)` beyond opposite signs of `0.000008 |z| + L r`, where `r = 2d/m`. It checks that the rectangle joining them, expanded by r in both directions on A, lies strictly inside each retained region in its own knot domain. A corner must be inside and no trim edge may meet the rectangle. This also excludes holes between the points.

Let p traverse the straight segment between the points. For a correction vector q in the square of radius r define

```
F(q) = D(A(p + q) - B(p))
T(q) = q - F(q)/K
```

Choose K above all diagonal derivatives. The largest absolute row sum of the derivative of T is at most `1 - m/K`. Since `|T(0)|∞ ≤ d/K`, T maps the square into itself and contracts there. Iterating from zero converges uniformly along the segment, giving a continuous correction q with `F(q) = 0`. The corrected height changes by at most `L r`. Its endpoint signs remain opposite, so it vanishes somewhere along that segment. All three independent coordinates then agree at an interior point of both faces.

## Numerical and work limits

Each face needs one clamped span per direction of degree 1–3 and closed straight trim loops of at most 64 edges in total. Each weight must be at least half the largest on its face. The largest must lie strictly between 10⁻⁶⁰ and 10⁶⁰. After normalization the product of the two weight functions and the squared weight of A both lie in [1/4, 1]. Products of homogeneous coordinates bound differences and derivatives without dividing by small weights. A signed height numerator beyond the threshold suffices because the denominator is positive and at most one.

The calculation subtracts a local origin before projection. Let S be the larger of 1 mm and the farthest control distance from this origin, and ε be machine epsilon. The numerical allowance is 4,096 ε S. It increases the drift and required height and decreases the derivative margin. UV rectangles have a separate rounding pad.

- Each axis has length at most two. A weighted projection has magnitude at most 2 S. Allowing 16 ε S for subtraction, the three-term dot product and weighting gives under 128 ε S after taking a control difference and multiplying by degree at most three.
- Each product coefficient is a convex combination of at most 16 products. The binomial coefficients are exact small integers. Allowing 32 ε times the largest product magnitude for arithmetic within each combination covers the factors and summation. In a derivative numerator the two product magnitudes are bounded by 12 S and 3 S since normalized weight derivatives have magnitude at most 1.5.
- The signed height numerator has magnitude at most 4 S. Up to 32 half-splits each use at most six successive averages. Midpoint evaluation combines at most 49 terms with exact dyadic basis values. These operations propagate existing absolute errors by convex averaging and add less than 1,100 ε S of their own.

The search visits up to 2,048 cells per pair, 32,768 per shell and 256 pairs with intersecting control boxes. It can miss small or poorly aligned crossings, paths around holes, tangencies and penetrations within the clearance. Unresolved or unsupported pairs proceed to the usual mesh checks. Passing these tests cannot establish global nonintersection.

Run `blood test --release -k "trim fold" pkg/solid` for the closed shells, moved and scaled rational cases, displaced trims, a slot blocking the whole zero line, a lateral speed change, invalid weights and a work limit with 64 distant faces.
