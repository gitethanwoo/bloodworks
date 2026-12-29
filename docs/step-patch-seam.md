# Opening a closed bicubic wall along its common row

The [STEP writer](../pkg/step/seams/patch_seam.blood) can open one U-closed wall with a complete lower spline on a cylinder, an upper chain of splines and separate closed spline holes. The lower marker stays fixed. At the other end, two spans of an open edge shared with a cone must already match the upper border on either side of an interior knot. The choice follows the parameter directions and face senses.

The writer reconstructs the implicit endpoint at that double knot from the neighboring handles and the written knot intervals. It inserts the knot into the existing edge, updates the opposite use and joins the two rims by walking the common V curve both ways. No retained pole, face name, surface or existing vertex changes. The seam has two uses, the split adds one vertex, and together they add two STEP edges. The [text audit](../pkg/io/step_patch.blood) checks the directed uses, incident vertices, patch rows, knot removal, mating faces and any shared column seam before accepting the count.

## Clearance

The [local check](../pkg/step/seams/patch_clear.blood) works on the reconstructed cubic spans. Project the seam onto the chord direction A and a perpendicular side direction T. Every successive control difference d must advance along A. The largest ratio `L = |T·d| / (A·d)` bounds the slope of the T coordinate as a function of the A coordinate, since the derivative is a positive blend of these differences. Require L ≤ 1.

In the first and last strips compare every off-seam pole with the corresponding seam pole at the same V index. Take the displacement D toward the first strip or away from the last strip. Require `T·D > L |A·D| + FIT`. Blending these displacements with zero preserves the strict separation at every point off the seam. Thus neither strip can return to another point on the seam. In the same coordinate frame, the box of each remaining cell and every unrelated trim span must clear the seam box by more than FIT on at least one axis.

The two incident upper spans must match all seven border controls within 10⁻⁹ mm. Convexity gives the same bound between the controls. The complete lower edge and the upper edge being divided must also pass the existing [degree-six residual check](../pkg/step/seams/cross_cone.blood) on their respective neighbors. An ambiguous match, an obstructing aperture, a displaced closure row or a failed bound leaves the original face loops alone. The writer limits the net to `4 * PIECES` controls and the trims to `PIECES` knots.

## Closure and periodicity

In the desk fan stand the first and last rows coincide. Their maximum first derivative mismatch is 0.281795 in knot coordinates. Replacing the join with an ordinary smooth double knot would shift one implied control by 0.000122498 mm, over twelve times the STEP fit tolerance. The existing upper joint is within 5.81 × 10⁻¹¹ mm of the seam endpoint.

The [STEP spline constraint](https://www.steptools.com/docs/cislib/html/t_constraints_param_b_spline.html) requires 676 knot occurrences for this cubic U direction with 672 poles. [OCCT's spline reader](https://github.com/Open-Cascade-SAS/OCCT/blob/V7_9_3/src/StepToGeom/StepToGeom.cxx#L969-L1005) initially reads this knot count as nonperiodic. Its [face translator](https://github.com/Open-Cascade-SAS/OCCT/blob/V7_9_3/src/StepToTopoDS/StepToTopoDS_TranslateFace.cxx#L534-L543) can subsequently force periodicity. The writer preserves the clamped knot vector and the true closure flag. The periodicity diagnostic remains visible on this single-seam path. Where the geometry allows, the writer now uses [two open panels](step-panels.md) to avoid triggering periodic conversion.

## Verification

To check the original single-seam path, run `blood test --release -k "STEP patch seam"`. The [stand checks](../app/fan/patch_seam_tests.blood) cover reversed source edges, a blocked path, altered handles, a displaced joint and a counterfeit split. Native readback and retrace recovered 39 faces, 73 edges and 57 corners, with all neck controls within 10⁻⁹ mm of the originals.

Compared with the export containing the [column seam](step-column-seam.md) alone, OCCT 7.9.3.1 no longer added a missing seam to this wall. Both imports gave a single valid shell, 39 faces, 54 loops, 92 edges, 62 vertices and identical bounds. The measured volume changed by less than 2 × 10⁻¹⁰ mm³. This comparison isolates the seam change. See the [independent volume study](fan-stand-volume.md) for the stand's measurement uncertainty.
