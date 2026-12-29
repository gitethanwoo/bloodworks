# Front housing stress near the ring pins

The 6 mm / 11 mm actuator clears the body stress screen in both
support models studied here. **Local stresses at the groove lip and
fixing restraints remain unresolved.** This study uses the simplified
printed PETG-CF housing at 15 N m and 200 N along +X at the output
flange. Only the two planet widths change from the defaults.
The [load model](actuator-equilibrium.md)
uses one-sided pressure on the pin and bearing bands. It omits front
and lobe holes outside the assumed load path. The results describe that
calculation and give no hardware clearance.

## What the report counts

[The body check](../app/actuator/strength.blood) uses the largest retained
nodal von Mises stress. Its printed-layer allowance is 0.5 × 52 MPa
and it requires a factor of 2.5, equivalent to a **10.4 MPa** screen.
It also requires the fine to coarse stress ratio to lie in 0.85–1.15.
In the original full-hole model the fine value is 6.313 MPa, the
ratio 0.991 and the factor 4.12. The 11.111 MPa maximum before
filtering gives 2.34. The [test](../app/actuator/peak_tests.blood)
sets both supports explicitly to preserve the comparison.

`near_hold` discards two sets of nodes in this design.

* Within 3.55 mm of a ring-pin axis at Z below 30.4 mm, including
  1 mm of material past the groove radius of 2.55 mm.
* Within 4 mm of a fixing-hole axis at Z above 50.1 mm.

Those tests use geometry alone. The finite element solver separately
[flags a peak](../pkg/fea/reading.blood) on an edge or a tetrahedron
touching one, unless unaffected nodes reach 99% of it. The solver marks
an inward turn of at least 20° as sharp and also checks the boundaries
of supports and loads. Both original meshes flagged the inner corner
between the bore and shoulder.

## Where the stress occurs

The first groove has its axis at (39, 0). Intersect its circle with the
39.1 mm bore radius at the shoulder plane Z = 28.5. The groove lip
on the loaded side meets the shoulder at (39.017, −2.550, 28.5).
On the original fine mesh the peak is at
(39.017, −2.550, 28.335), **0.165 mm below that junction**. Its axial
tension is 11.98 MPa. The 24 mm pin spans Z = 2.2 to 26.2, so the peak
is 2.135 mm beyond the applied pressure. The retained peak is on the
outer wall at (43.474, −1.505, 10.490).

The six M4 fixing holes are 5.6 mm in diameter on a 37.95 mm radius.
The original model fixes their cylindrical walls down to the floor at
Z = 51.1. This idealization constrains 10 mm of hole, including the
1.9 mm of relief beyond the 8.1 mm example insert.

## What changes with resolution

These results use full-hole restraints. The first two columns use the
production TET10 settings. The third tightens the sizing on small curves
while coarsening the bulk. It tests sensitivity to a different mesh and
cannot establish global convergence. Tables give von Mises stress in MPa.

| All nodes unless noted | Coarse | Fine | Curves |
|---|---:|---:|---:|
| Size / finest (mm) | 2 / 0.6 | 1.4 / 0.42 | 3 / 0.30 |
| Turn (degrees) | 9 | 9 | 6.5 |
| Tetrahedra | 461347 | 820680 | 836815 |
| Maximum | 10.519 | 11.111 | 15.164 |
| Retained maximum | 6.372 | 6.313 | 6.486 |
| Excluded at pin heights | 5.186 | 5.267 | 5.432 |
| Excluded by fixing holes | 6.977 | 8.745 | 11.613 |
| At least 0.25 mm from junctions | 7.455 | 7.136 | 7.942 |
| At least 0.5 mm away | 6.563 | 6.646 | 6.688 |
| At least 1 mm away | 6.563 | 6.646 | 6.638 |
| Nodes above 10.4 MPa | 1 | 1 | 9 |

The distance scan uses the nearest of six groove lip points on the
shoulder and six circular rims at the fixing hole floors, in 3D. Every
node above 10.4 MPa lies within 0.25 mm of one of these features. Five
of the nine on the curves mesh lie at the fixings. Its maximum moves to
the next groove at (−17.300, 35.064, 28.389). These distances locate
the concentrations and do not set an allowable exclusion zone.

## Same points on each mesh

[`StressResult.at`](../pkg/fea/query.blood) interpolates the volume-averaged
nodal stress tensor at fixed coordinates in the undeformed part before
computing von Mises stress. At the first lip, step into the material on
the bisector of the outward radial directions from the bore and groove
axes. Then move down from Z = 28.5. Under fixing 1, move inward from
the hole wall on a ray at 150° in the XY plane, at Z = 51.08.

| Point (mm) | Coarse | Fine | Curves |
|---|---:|---:|---:|
| Lip, 0.02 in, 0.125 down | 8.964 | 10.588 | 12.590 |
| Lip, 0.08 in, 0.125 down | 8.207 | 9.403 | 10.652 |
| Lip, 0.08 in, 0.25 down | 8.312 | 7.626 | 6.306 |
| Lip, 0.08 in, 0.5 down | 5.300 | 4.343 | 4.162 |
| Lip, 0.08 in, 1 down | 2.834 | 2.806 | 2.767 |
| Lip, 0.08 in, 2 down | 1.682 | 1.656 | 1.611 |
| Fixing 1, 0.125 inward | 3.595 | 4.714 | 7.004 |
| Fixing 1, 1 inward | 1.199 | 1.037 | 0.907 |
| Wall, X = 41.6 | 1.429 | 1.388 | 1.397 |
| Wall, X = 42.525 | 3.261 | 3.129 | 3.123 |
| Wall, X = 43.45 | 4.039 | 4.055 | 4.012 |
| Outer surface vicinity, (43.424, −1.5, 10.5) | 5.897 | 6.104 | 5.947 |

The 1.95 mm wall behind the pin spans X = 41.55 to 43.5 at Y = 0,
Z = 10.5. The exclusion reaches its midpoint. The wall readings and the
scan of all excluded nodes between the pin ends show no broad overload
there. At the lip even a fixed interior point crosses 10.4 MPa on the
fine mesh. The smallest offsets are below the element size and that
local stress has yet to converge.

## Comparison with the 8 mm / 11 mm design

With full-hole restraints and fine settings the retained maximum is
5.793 MPa and one node reaches 10.654 MPa at (39.009, −2.673, 30.359).
Here the solver flags the edge of the applied load. The longer 28 mm
stock pin ends just 0.3 mm below the shoulder, compared with 2.3 mm
in the 6 mm / 11 mm design. The highest value at least 0.25 mm from the junctions is
8.252 MPa. At 0.5 mm it is 6.696 MPa.

## Sensitivity to fixing length

The current 6 mm / 11 mm check (`24b74ea`) constrains only wall nodes
within the example insert length, Z = 53.0 to 61.1. The floor beyond
that length is free. The load and mesh are unchanged. This still
idealizes the joint as perfectly rigid in that band.

The fine mesh now peaks at (36.367, −2.310, 52.904), **0.096 mm
below the first insert**. The solver flags the restraint edge. Twelve
fixing nodes exceed 10.4 MPa, up from zero on this mesh with full
restraint. The retained stress rises just 0.77%, giving a factor of
4.09 and a fine to coarse ratio of 0.991. The peak gives a factor of
2.11. The scan below adds the six insert ends to the distance test.
The probes run 0.05 mm inside the wall of fixing 1 at 235°, through
X = 36.315, Y = −2.335.

| Insert-length support | Coarse | Fine | Curves |
|---|---:|---:|---:|
| Maximum | 10.512 | 12.330 | 15.152 |
| Retained maximum | 6.418 | 6.362 | 6.534 |
| Excluded at pin heights | 5.300 | 5.397 | 5.539 |
| Excluded by fixing holes | 9.149 | 12.330 | 13.775 |
| Nodes above 10.4 MPa | 1 | 13 | 34 |
| At least 0.25 mm from junctions | 7.477 | 9.198 | 7.938 |
| At least 0.5 mm away | 6.672 | 6.774 | 6.751 |
| Fixing 1, 0.5 mm below insert end | 3.316 | 3.029 | 3.368 |
| Fixing 1, 0.125 mm below | 7.418 | 10.362 | 8.779 |
| Fixing 1, at end | 7.968 | 9.638 | 10.278 |
| Fixing 1, 0.125 mm above | 7.841 | 9.108 | 8.239 |
| Fixing 1, 0.5 mm above | 5.485 | 5.730 | 5.623 |

All three meshes put the first reaction within 0.001 mm above
Z = 53. Their summed forces agree with (−200, 0, 0) N within
0.000001 N. Their moments are within 0.015 N mm of (0, 0, 15000)
N mm about the flange centre. Balance checks the load path but
cannot determine local restraint stiffness.

## What the formulas cover

The [individual fixing checks](fixing-reactions.md) use the simulated force on each restraint. Compare the [compliance study](actuator-compliance.md), [edge warning](elastic-edge.md) and [torque over two finite gauges](elastic-transfer.md) before interpreting the stress at a restraint termination.

The [calculations](../app/actuator/calculation.blood) check projected
pressure, backing thickness, fixing load and pullout. For example,
15000 / (3 × 39) gives 128.205 N tangentially per pin. The original
6 mm / 11 mm calculation used 26.3 mm of available length and a
projected width of 2.5 mm, giving 1.950 MPa. The
[stock pin](../app/actuator/pieces.blood) spans 24 mm. Using that length now gives
2.137 MPa and a factor of 24.34 against 52 MPa. For 8 mm / 11 mm
the analogous lengths are 28.3 and 28 mm, giving 1.812 and 1.832 MPa.
These averages do not bound axial stress at the lip. To judge
those local stresses, measure the as-made corner radius, across-layer
strength, insert engagement and joint compliance, then check convergence
with those features represented.

## Repeat the study

Routine tests check the landmarks, supports and a synthetic overload
hidden halfway through the loaded wall. The following runs each large
solve separately. `control` is the 8 mm / 11 mm comparison.

```sh
(
  set -e
  export BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1
  for mode in coarse fine curves control insert insert-fine insert-curves; do
    BW_PEAK_STUDY="$mode" nice -n 14 blood test --release --show-output \
      --timeout 500 -k "actuator peak location and fixed probes" app/actuator
  done
)
```
