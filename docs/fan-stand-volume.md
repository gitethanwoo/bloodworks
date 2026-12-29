# Why the original fan stand failed STEP volume replay

**Keep the original replay marked `FAILED`.** Open CASCADE's adaptive Gauss integration overestimated the volume. A separate gap between an edge and its supporting surface is present in the source STEP. Changing the integration method leaves that gap and the import warnings unresolved.

## Reproduce the measurement

The default [stand](../app/fan/stand.blood) at revision `2cd34ce14c07583b1ea643cef9a65b29a278963e` produced `stand.step` with SHA-256 `41ee70ca4cf51aae07950c52a71becaa82592c0d535a4f1e0c0b983e1a8fe9f0`. Check the digest before using the entity numbers below.

```sh
blood run fan.main --release -- target/fan --fresh --no-pictures
shasum -a 256 target/fan/step/stand.step
blood build bw.main -o ./target/bw
./target/bw inspect target/fan/step/stand.step --json
```

The fresh build passed all 143 internal checks. Open those bytes with the Open CASCADE STEP reader (OCP 7.9.3.1). Use a fresh `GProp_GProps` named `p` for each call on the same transferred shape `s` and read `p.Mass()`. The original [STEP replay](step-oracle.md) used the first method. All three measurements use mm³.

| `BRepGProp` method | Volume | Relative difference from Bloodworks |
| --- | ---: | ---: |
| `VolumeProperties_s(s,p,1e-9,True,False)` | 269331.141463 | 2.804 × 10⁻⁴ |
| `VolumePropertiesGK_s(s,p,1e-9,True,True)` | 269253.842889 | 6.721 × 10⁻⁶ |
| `VolumePropertiesGK_s(s,p,gp_Pln(0,0,1,0),1e-9,True,True)` | 269255.640460 | 4.446 × 10⁻⁸ |

Bloodworks measured 269255.652433 mm³. The original relative difference exceeds the strict 10⁻⁴ limit. With the Gauss tolerance reduced to 10⁻¹² the result was still 269331.141409 mm³. The import produced one valid solid with 39 faces. The reader made one surface periodic and added nine missing seam edges.

## Isolate the integration error

On `#14629`, the column cylinder of radius 45.6 mm, call each integrator with `BRepGProp_Face(face,True)`, `BRepGProp_Domain(face)`, `gp_Pnt(0,45,30)` and tolerance `1e-9`. `BRepGProp_Vinert` gave 172030.770968 mm³ and `BRepGProp_VinertGK` gave 171932.864431 mm³. The individual contributions depend on the chosen origin.

Independently, the radial flux density in angle and height is `R²/3`. For each oriented trim in these coordinates integrate `−R²/3 × z dθ`, splitting at every spline knot. Four, eight and twelve Gauss points per span all give 171932.866802 mm³. Using the 3D edge curves gives 171932.866800 mm³. The added vertical seams contribute zero. This isolates the large error in the Gauss face integral. The horizontal reference plane in the third measurement makes the entire vertical cylinder contribute zero.

## Bound the source gap

Evaluate the original closed cubic `#2899` of edge `#2900` at parameter `13.790152030740572`. The point (43.9767244969261, 57.05851510651135, 49.959535704975245) mm lies within 0.000001 mm of the cylinder. Its distance to the **entire untrimmed neck surface** `#14613` of face `#14614` is greater than 0.00607 mm and less than 0.006075 mm. STEP entry `#6` declares 0.00001 mm uncertainty.

To reproduce the bound, treat the STEP decimals as exact fractions and evaluate the point without rounding. A surface witness at (u,v) = (356.323049170218,0) gives the upper bound. Check the 335 × 7 nonempty knot cells. Reject a control hull if its bounding box is farther than 0.00607 mm or if every control point projects farther than that along the direction from the edge point to the witness. For undecided cells, convert to bicubic Bézier controls and bisect in both directions. All 2,345 cells separate after at most seven subdivisions. This test uses the original file before transfer.

An independent boundary integral of the 39 transferred faces about (0,45,30) mm gives 269253.827864 mm³. Integrating the narrow strips between their surface trims and the shared 3D edges adds 1.824569 mm³, including 1.818745 mm³ on the long neck trim. This accounts for the smaller difference to Bloodworks. The strips are a diagnostic calculation only.

## Check the replacement edge separately

In the prototype with SHA-256 `14ad955f3252e20784da520ab409f9141b846ea999c91d1b69ab2f1ec461e1df`, edge `#2034` uses spline `#2033`. All 672 poles and 676 expanded knots agree exactly with surface `#13747` at `(u,v) = (−t,0)` after reversing the pole order and negating the reversed knots.

For each of the 335 cubic spans, form the degree-six Bernstein coefficients of `x² + (y−45)²`. Every coefficient lies strictly between `(45.6−δ)²` and `(45.6+δ)²` for δ = 0.000000287 mm. The Bernstein weights are nonnegative and sum to one, so this bounds the radial error on the entire edge.

For the new column face `#13763`, the two face integrators and the knot-by-knot boundary integral now all give 171933.034937 mm³ at the same origin.

On the whole prototype, Bloodworks measured 269255.652433 mm³. At the same 10⁻⁹ integration tolerance, Gauss gave 269255.647122 mm³ and Gauss–Kronrod gave 269255.647131 mm³. The original volume check passed with relative difference 1.97 × 10⁻⁸. **The replay remained `INCOMPLETE`** because the reader still reported one periodic conversion and nine added seams. Repeat the independent replay for each new export.
