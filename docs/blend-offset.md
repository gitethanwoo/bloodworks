# A four-way fillet with unequal slopes

Use `bw.blend.fillet_sized` for a [saddle](blend-turns.md) where one ridge rises more steeply than the opposite ridge. Both ridges get the same **projected contact width**, so the steeper one needs a larger radius. Both valleys take one common radius. Reversing the material side gives the same construction with the unequal radii on the valleys.

## Choose the radii

Place the origin at the sharp corner. In perpendicular coordinates the four planes must form `z = max(p x, −q x) − b |y|` with positive slopes. Choose a scale `t` in mm. For each ridge of slope `a` in `{p,q}`, set its radius to `t √(1 + a² + b²)`. Both half-widths in the y direction are then `Y = bt`.

The first [test roof](../pkg/blend/saddle_offset_tests.blood) has `p = 1`, `q = b = 0.5` and `t = 0.75` mm. Its four faces use the same names as the symmetric example. The two ridge cylinders have radii 1.125 and about 0.918559 mm. Use the formula at full precision.

```blood
let at = bw.solid.ORIGIN
let part = bw.blend.fillet_sized(roof, edges: [
    bw.blend.Sized { between: ("slope 10","slope 11"), sizes: [(at,1.125)] },
    bw.blend.Sized { between: ("slope 00","slope 01"), sizes: [(at,0.75*1.5f64.sqrt())] },
    bw.blend.Sized { between: ("slope 10","slope 00"), sizes: [(at,1.0)] },
    bw.blend.Sized { between: ("slope 11","slope 01"), sizes: [(at,1.0)] }
], tolerance: 0.002)?
```

Select all four edges. Each radius must stay constant along its edge. The two computed scales must agree to within 10⁻¹² relative, with the equivalent radius error below 10⁻¹⁰ mm. The engine keeps both requested radii. It checks the four rays, the outward normals of the four planes, the endpoint positions and the slopes. This construction requires perpendicular axes and exactly one asymmetric pair. For oblique axes with two independently asymmetric pairs see [fully skew saddles](blend-skew.md).

## How the four cylinders meet

Let `V` be the valley radius. For each slope `a`, define the drop of its rounded ridge in a vertical section. Use `|y| ≤ Y`.

```text
ca = √(1 + a²)       Da = √(ca² + b²)       Ra = t Da
Ga(y) = Da Ra − ca √(Ra² − y²)
cy = √(1 + b²)
X = V(q − p) / (Dp + Dq)       Z = V Dp + p X
```

The patch is the sum of an elliptic section and a translation that varies with y.

```text
A(θ) = (X + V sin θ, 0, Z − cy V cos θ)
B(y) = ((Gp − Gq)/(p+q), y, −(q Gp + p Gq)/(p+q))
P(θ,y) = A(θ) + B(y)       −atan(q/cy) ≤ θ ≤ atan(p/cy)
```

The end tangents of A run along the ridges. The two identities `Bz − p Bx = −Gp` and `Bz + q Bx = −Gq` put those ends on their respective cylinders for every y. At `y = ±Y`, both drops equal `bY` and both derivatives equal `±b`. The other two sides are therefore translated copies of A, with transverse tangents along the valley axes. The sideways shift inside the patch matters even though it vanishes at both ends.

The engine bounds the projection of each entire contact onto its sharp edge before making facets. It includes the interior extremum of the ellipse and checks the sign of the ridge projection derivative using the monotone ratio of its two square roots. Both ends of every edge must clear the contact by more than 10⁻⁶ mm plus the patch fit allowance. For the first roof the zero-clearance limits for `V` are about 0.194034 and 1.940338 mm. The tests reject both limits and accept radii 0.00001 mm inside them.

## Accuracy and verification

The four cylinders remain analytic. The centre is a bicubic patch formed by adding the Hermite controls of A and B. For fourth derivative bound `M` and step `h`, the interpolation errors in position and derivative are bounded by `Mh⁴/384` and `Mh³/24`. Each curve gets at most half the 0.0000002 mm position budget. The fit also limits tangent error and rejects more than 128 spans along either direction. The projected control differences and the mesh triangles must preserve orientation. The existing 500-step mesh limit applies.

For the roof spanning `−12 ≤ x ≤ 12`, `−8 ≤ y ≤ 8` with the vertex 14 mm above a flat base, the following volume check uses section areas in mm² and angles in radians.

```text
α = (atan(p/cy) + atan(q/cy))/2
E = cy V² (tan α − α)
Ia = ca Ra² (b/ca − atan(b/ca))
volume = 384 (14 + 3(p+q) − 4b) + 16 E − 12 (Ip + Iq)
         + ∫[0,Y] (Gp(y) − Gq(y))² / (p+q) dy
```

The last integral accounts for the sideways shift. The tests bound midpoint quadrature error using the second derivative. For a recess, subtract the roof volume from the enclosing block volume. Run `blood test --release -k "offset saddle"` to check contact limits, signed normals, graph height, closedness, volume and STEP round trips across 12 poses of four examples.

Open CASCADE 7.9.3.1 imported 42 STEP files covering those examples and ten more, each in three poses. All 36 roofs and six recesses yielded one valid solid with one shell, no faulty faces, warnings or errors, and passed STEP replay. Roof topology was 14 faces, 14 loops, 32 edges and 20 vertices. Recesses had 19 faces, 20 loops, 44 edges and 28 vertices. The largest absolute difference between imported and reference volume was below 0.0000035 mm³. The independent calculation used 65,536 midpoint intervals with truncation error below 0.000000005 mm³. The 21 previously checked symmetric test exports stayed byte-identical.
