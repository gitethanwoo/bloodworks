# Coordinates for elliptical rims on a cylinder

An oblique section of a circular cylinder is an ellipse. A kernel that
receives just that space curve must recover its coordinates on each
neighbouring face. In six oblique plate examples, OCCT marked the two
representations as having the same parameter and reported a 1e-7 mm edge
tolerance. Yet on the cylinder the two representations disagreed by up to
0.000345 mm. The plane and the 3D ellipse agreed to about 2e-14 mm.

## What the writer supplies

For each qualifying rim the [SURFACE_CURVE](https://www.steptools.com/stds/stp_aim/html/t_surface_curve.html)
has the analytic `ELLIPSE` as its `.CURVE_3D.` master. Its one
[PCURVE](https://www.steptools.com/stds/stp_aim/html/t_pcurve.html) refers
to the very same `CYLINDRICAL_SURFACE` as the wall and to a spline in a
two-dimensional parametric representation. Only these auxiliary coordinates
contain an approximation. The plane still gets its coordinates from the
space curve. Bloodworks reads the master and reconstructs two analytic
ellipses, one cylinder and six planes on the example plates.

The writer in `pkg/step/seams/cylinder_uv.blood` requires an inward wall
with two complete, parallel elliptical sections related by translation
along the cylinder. One straight generator must connect their existing
markers, traversed both ways in the same loop. Each ellipse must also
appear alone in the opposite direction on its planar neighbour. The
writer checks the marker degrees, section geometry and orientation before
emitting either representation. It leaves both curves alone on failure.
This excludes partial arcs, mixed spline and ellipse rims, windows, shared
junctions and the circular control.

## Matching parameters

Write the ellipse as `E(t) = C + X cos(t) + Y sin(t)`. Let `O` and `D`
be the cylinder origin and unit axis. With `p` the angular parameter at
the marker and `s` the sign of the ellipse normal dotted with `D`, the
coordinates over `p ≤ t ≤ p + 2π` are

```text
u(t) = start + s (t - p)
v(t) = height + a cos(t) + b sin(t)
height = (C - O) · D
a = X · D
b = Y · D
```

Both rims occupy the same unwrapped angular interval. The starting end
depends on the sense. Choosing the equivalent sign of the major reference
direction puts `p` between π/2 and 3π/2. This keeps decimal rounding of a
marker near zero from making a reader start at the wrong turn. Neither
the vertex nor the direction of travel changes.

Mapping these functions back through the cylinder gives another constant,
cosine and sine coefficient. The sum of the norms of the three differences
bounds the geometric discrepancy for every parameter. The writer includes
the marker and axis residuals as well.

The spline represents `u` linearly. On each of 24 equal spans of width
`h = 2π/24`, a polynomial of degree seven matches the value of `v` and its
first three derivatives at both ends. The Hermite remainder contains
`(t - left)^4 (t - right)^4 / 8!`. Its absolute value times the largest
eighth derivative is bounded by `hypot(a,b) (h/2)^8 / 40320` mm. The
knots have multiplicity seven inside and eight at the ends, for 169
two-dimensional poles per rim. Adjacent spans share an endpoint.

The geometric residuals, interpolation bound and a numerical allowance
of `1e-12 (1 + |C| + |O| + |X|)` must total less than `SAME / 8`
(1.25e-8 mm). The allowance covers ordinary floating-point arithmetic and
decimal formatting in the tested range. The interpolation proof assumes
real arithmetic. Readers may ignore or rebuild the auxiliary spline.

## Checks

```sh
blood test --release -k 'STEP cylinder UV'
blood test --release -k 'ellipse trim'
blood run bw.samples.ellipses.main --release -- target/cylinder-uv
```

Use a fresh output directory. The automated tests read the saved knots,
poles, cylinder and master curve. They compare points at 1,025 matched
parameters per rim, including both endpoints, and try markers on either
side of zero. Reversing the seam incorrectly, moving only one marker,
changing the minor radius while keeping the major endpoint fixed, adding
a junction or removing the planar neighbour disqualifies the pair.

An independent OCCT 7.9.3.1 check on the six rotated oblique plates and
one round control transferred all seven without warnings. Each contained
one solid, seven faces, nine loops, fifteen edges and ten vertices. In
1,024 samples per rim the largest discrepancy was 3.35e-12 mm or less,
with edge tolerance still 1e-7 mm. The largest volume error was below
1.1e-12 mm³ and the largest centre of mass error below 6.4e-14 mm.
These measurements are a separate experiment outside the automated tests.
