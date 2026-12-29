# Surface coordinates for a drilled opening

Use both options to give a STEP reader a tighter 3D edge and matching
cylinder coordinates. Either option can also be used independently.

```blood
let b = bw.step.trace_with_tight_splines(solid)?
let file = b.step_with_pcurves("arm")
```

The [tight trace](edge-fidelity.md) can fail when it cannot bound an edge.
The writer adds these paths only for qualifying openings. Other edges keep
their existing representation. `b.step("arm")` is unchanged.

## Which openings qualify

An inward cylinder has an isolated planar ellipse at one end. Its other
end crosses a larger cylinder, forming a separate loop on that wall. The
loop must have one closed cubic B-spline or two open ones. Each edge needs
opposite uses on the same two faces and fixed, exact endpoint markers.
A single closed spline also needs the existing mouth seam. The angle around
the bore must advance monotonically through one turn. All controls must
stay on the same branch of the crossing and clear of the planar end.

Each spline can have up to 256 cubic spans. The search stops after 4,096
candidate knot values per part. Discontinuous hidden joints, excessive
radial error or too rapid angular travel leave the whole opening unchanged.
The ellipse uses the existing degree-seven cylinder path. Its equivalent
major reference direction can flip to keep the start clear of the parameter
break. Both the ellipse and the original cubic remain primary 3D geometry.
Each cubic has two `PCURVE` references, one for each incident cylinder.

## Error bound on a cubic span

Recover the Bézier joints from the two neighbouring handles and the
actual STEP knot values. Use a local parameter from zero to one. Let
`a` be the unit cylinder axis, `R` its radius and `r` the radial vector
of the 3D cubic. The height V is a projection of the cubic. For U,

```text
U′ = (r × r′) · a / |r|²
```

Use the degree-five Bernstein product in the numerator, divide by
`R²`, integrate and add a linear correction to hit the two endpoint
angles. Elevate V to degree six. The same knot values as the master curve
give both 2D paths the same parameter, including after decimal rounding.

The squared-radius Bernstein check bounds `||r| − R|` by
`g = 6.2 × 10⁻⁸ mm`. Each radial derivative control has length below
`(R − g)/4`, so `|U′| < 1/4` and each endpoint unwrap is unambiguous.
The derivative substitution costs at most `(2 + g/R)g/(4R)` radians.
After pinning both ends, integration multiplies this by at most
`2t(1 − t) ≤ 1/2`. The radial and tangential bounds sum to less than
`7.8 × 10⁻⁸ mm`, leaving margin for arithmetic and rounded coordinates.
The same size limits as the tight trace apply. Imported results depend
on the reader's handling of the paths.

## Sconce arm check

Starting at `ded895c`, use the default arm, the world pose from
[edge fidelity](edge-fidelity.md) and the name `arm`. Tilt by 39.25°
about (1, 2, −3), or reflect in a plane with that normal. Translate these
two variants by (−161, 73.5, 39.125) mm. For each file read the part back
in Bloodworks, repeat the tight trace and write with the same option.

Open CASCADE 7.9.3.1 imported every file as one valid shell with 96 faces
and 110 wires. Counts below are face uses above their imported tolerance
before and after this change. The peak is the largest new lifted distance.

| Pose | Direct | After read and rewrite | Peak across both, mm |
|---|---:|---:|---:|
| World | 6 → 0 of 482 | 6 → 0 of 482 | 5.963 × 10⁻⁸ |
| Tilted | 6 → 0 of 488 | 7 → 0 of 482 | 5.963 × 10⁻⁸ |
| Reflected | 6 → 0 of 488 | 6 → 0 of 482 | 5.963 × 10⁻⁸ |

In the original world file the four crossing uses missed by up to
2.173 × 10⁻⁷ mm and the two elliptical openings by 9.105 × 10⁻⁶ mm.
The additional tilted replay discrepancy was on the crook extrusion.
Its first knot was slightly negative but encoded as zero. The
[extrusion check](spline-support.md) now retries an out-of-domain row
with the encoded knots and the same domain, joint and polynomial tests.

Check each 3D point against its lifted surface path at 1,025 uniform
parameters, all knot intervals in quarters and positions near both ends.
For the cylinder crossings and ellipses also sample 64 subdivisions per
interval. Separately project the imported cubic edges onto their supports
as in the tight trace study. No projected gap exceeded 10⁻⁷ mm.
Gauss–Kronrod volumes at requested precision 10⁻¹⁰ ranged from
217046.6764608 to 217046.6764732 mm³.

Both transformed direct imports still required two missing seam repairs
each, as before. The other four transfers were warning-free. The world
file grew from 1,006,314 to 1,248,093 bytes. The three ordinary traces
written with the optional writer stayed byte-identical. The text audit
checks the structure of the paired paths when validating a mouth seam.
The geometric checks above are separate.
