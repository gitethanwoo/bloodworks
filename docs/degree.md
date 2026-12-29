# Higher-degree NURBS

Use degree elevation when an existing profile or surface needs more editable controls without changing its shape. Use knot insertion for local detail. Both operations preserve the parameter domain. A higher degree extends the influence of a control and increases the cost of evaluating each point.

Bloodworks accepts clamped degrees 1 through 11, independently in u and v. Use the full knot convention in [Freeform surfaces](freeform.md). A single degree-five Bézier curve requires six controls. Positive weights are optional.

## Editing a profile

In the `bw.solid` namespace, this quadratic is a quarter-circle of radius 10 mm. It keeps that shape through elevation, insertion and splitting. The final edit changes the left piece only.

```blood
let arc = Spline {
    knots: Knots.uniform(2,3)?
    points: [v3(10.0,0.0,0.0), v3(10.0,10.0,0.0), v3(0.0,10.0,0.0)]
    weights: [1.0, 0.5f64.sqrt(), 1.0]
}
let profile = arc.elevated(5)?.insert(0.4)?
let (left,right) = profile.split(0.4)?
let changed = left.edited(1, v3(10.0,1.0,0.0), .Some(0.95))?
```

Use `panel.elevated(.U,5)?.elevated(.V,4)?` on a surface, then `edited`, `insert`, `split`, `isocurve` and `at` as usual. Elevating a curve or surface by one adds one copy of each distinct knot, preserving the continuity available at each join. Asking for a lower degree returns an error. Reducing the degree of a general spline requires a separate approximation policy. [McNeel’s ChangeDegree documentation](https://docs.mcneel.com/rhino/mac/help/en-us/commands/changedegree.htm) describes the distinction.

## Conversion to solids and STEP

Keep the original definition for editing. The solid kernel uses bicubic surfaces. Polynomial spans through degree three in each direction convert exactly up to floating-point roundoff. For higher degrees or varying weights, `patch(tolerance)` subdivides the knot intervals as needed. The default positional tolerance is 0.000001 mm. The mesh tolerance passed to `extrude` is separate. A discontinuity in the first derivative requires a split before forming a single STEP face.

For a rational cell X/W of bidegree (p,q) and a bicubic fit P, the position error is (X − WP)/W. Bloodworks uses [blossom evaluation](https://www.cs.cmu.edu/afs/cs/academic/class/15456-f15/Handouts/CAGD-chapter8.pdf#page=5) to obtain the exact Bernstein controls of X and W on each subinterval. Both numerator and denominator of the error are expressed at bidegree (p+3,q+3). All denominator controls are positive. By the [convex hull property](https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/node17.html), the largest norm of a numerator control divided by its matching denominator control bounds the error across the cell. This check includes the interior even if all four corners agree.

The bound concerns position in exact arithmetic. Derivative error, floating-point error and STEP serialization are outside it. The converter refuses nonfinite results, intervals too small to bisect or grids with more than 16,384 knot intersections. Split the source surface or choose a coarser patch tolerance in those cases.

## Verification

Run `blood test --release -k NURBS`. Tests check both orders of derivatives against the monomial uⁿvⁿ for degrees 4 through 11, rational degree elevation across repeated knots, and a quartic hump with zero endpoint values and slopes. The STEP test sweeps a degree-five bowed panel over a 10 × 6 mm footprint by 2 mm. It checks six faces, twelve edges and one sound body of volume 120 mm³ after reading the file with Bloodworks.
