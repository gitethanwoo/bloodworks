# How a trimmed face chooses its mesh

`Trimmed.mesh`, `Trimmed.extrude` and `sew_trimmed` use the same interior subdivision test. The caller supplies a positional tolerance in mm. For a [trimmed face](trimming.md), 0.000001 mm goes to fitting the original rational surface with bicubic pieces. [Sewing](trim-sew.md) reserves 0.00001 mm for fitting and joining. The remainder, τ, limits the distance between each triangle and the bicubic surface at corresponding UV points.

## A bound on one triangle

Normalize u and v separately to [0,1] over the entire surface. For a bicubic cell of normalized widths h and k, take three maxima over the control net of that cell.

| Partial derivative | Upper bound on its length |
| --- | --- |
| A for uu | 6 times the largest second difference along u, divided by h² |
| B for vv | 6 times the largest second difference along v, divided by k² |
| C for uv | 9 times the largest mixed difference, divided by hk |

Each derivative is a convex combination of the scaled differences. Scaling **inside** each cell keeps a small span introduced by fitting or knot insertion from magnifying the differences of a distant, wider span.

Let x and y be the normalized widths of a UV triangle. At any point in the triangle use its barycentric coordinates as weights on the three corners. The weighted mean of the displacements to the corners is zero, so the first-order Taylor terms cancel. The two coordinate variances are at most x²/4 and y²/4. From 2|du dv| ≤ du² + dv², the second-order error is bounded by (M x² + N y²)/8, where M and N are the largest values of A + C and B + C respectively over the cells that the triangle can meet.

The bicubics share positions at a knot. Across a u knot the v tangent agrees exactly in the mathematical patch, while the u slopes can differ slightly. The difference is a piecewise cubic in v. Take the largest norm of its control differences at each knot and sum those bounds to obtain Jᵤ. Define Jᵥ similarly. Each segment from the weighted mean to a corner crosses any given knot at most once. A change in slope contributes at most the jump times the remaining coordinate displacement. The weighted mean absolute u displacement is at most x/2, and likewise for v. This gives the sufficient condition

**M x² + 4 Jᵤ x + N y² + 4 Jᵥ y ≤ 8 τ.**

Assign half the budget to each direction. When a direction uses less than half even at full width over the entire patch, give the remainder to the other direction. A ruled wall can then keep its straight direction in one piece. The budgets stay fixed across cells, so taking the smallest permitted width in each direction over a triangle’s UV bounding box satisfies both inequalities even when their maxima occur in different cells.

## Shared edges and limits

Boundary segments satisfy the strictest widths of the entire patch before triangulation. Two neighboring triangles can request different refinements. Each round collects all requests first and inserts a single midpoint shared by both sides of every requested edge. A triangle overlapping more than 64 cells uses the conservative whole-patch widths to bound search cost. The existing per-patch work check, 32 rounds and 500,000 vertex limit remain in force. Sewing checks its own total vertex limit as well.

The bound concerns interpolation over the polygonal UV mesh in exact arithmetic. The arithmetic uses double precision. The [boundary fits](trimming.md) for ordinary extrusion use separate sample checks. The bound does not certify their maximum error, topology, or the accuracy of downstream STEP tessellation. Very narrow spans, abrupt curvature or numerous trim vertices may still require splitting a face.

Run `blood test --release -k "trim mesh"` for the [regressions](../pkg/solid/shape/trim_mesh_tests.blood). They include a local bend next to flat cells, a tiny slope mismatch, and a rational triangular panel with a triangular opening. At 0.001 mm the last case joins two caps to six independently constructed ruled walls. A separate integration of x dy − y dx around the projected loops gives the reference volume for the 2 mm extrusion.
