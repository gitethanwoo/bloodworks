# Cut and sew trimmed faces

Use `Trimmed.split` for a polyline in surface parameters, `Trimmed.split_by` for an [intersection curve](intersections.md), and `sew_trimmed` for a closed shell of independently [trimmed surfaces](trimming.md). The cutting and sewing operations use the original knot domains.

## Pick a side of an open cut

The following example uses names in `bw.solid`. It divides a face with an existing hole and retains the region west of the cut.

```blood
let k = Knots.uniform(1,2)?
let skin = Nurbs { u: k.clone(), v: k, net: [
    v3(0.0,0.0,0.0), v3(0.0,10.0,0.0)
    v3(10.0,0.0,0.0), v3(10.0,10.0,2.0)
] }
let rim = Sketch.rect(width: 1.0, depth: 1.0, at: (0.5,0.5))
    .hole(Sketch.circle(radius: 0.08, at: (0.2,0.5)))
let face = skin.trim(rim)?
let (west,east) = face.split([(0.5,0.0),(0.4,0.45),(0.5,1.0)])?
```

The first result lies to the left as you follow the cut in UV. Reversing the points swaps the results. The west face keeps the hole, so `west.contains(0.2,0.5)` is false. Both results contain the new boundary. Test an interior point away from that boundary when selecting a side.

For `let curves = wall.intersections(cap,0.01)?`, check the number of curves and use `wall_face.split_by(curves[0],.First)?` on the wall. Use `.Second` on the cap. Intersection directions are arbitrary. The [saddle plate example](../pkg/step/trim_sew_tests.blood) finds the wall region that contains a known point between the two skins. It performs two open cuts on each of eight walls.

- A polyline must start and end on the outer rim. Intersection curves can overhang that rim when there is just one transverse crossing of the face. The operation clips the two ends. Separate multiple crossings before proceeding.
- The path between the ends must stay inside the material. The operation rejects self-crossings, contacts with a hole and boundary overlaps. It assigns each hole to one side and checks the resulting loops again. Use `outline` and `Sketch.hole` for a closed cut.
- Use segments at least 0.0001 parameter units long. A landing within 10⁻¹¹ parameter units of a boundary accommodates roundoff. An intersection sample must also be within 10⁻⁸ mm of the selected surface. The cut follows the UV polyline between samples.

## Join the retained surfaces

In a tasks context, call `bw.solid.sew_trimmed(faces,0.001)?` with a vector of `(name, trimmed_face)` pairs. Supply one connected shell, including the walls of all through-holes. Use a unique, nonempty name for each of the 1 to 256 faces. Input order and surface normal direction may vary.

The mesh tolerance is in mm and defaults to 0.02. The separate seam limit is **0.00001 mm**. Making the mesh coarser cannot close a gap. In particular, two polygonal UV traces of a curved intersection can agree at every sample but depart between samples. Refine the cut or supply more accurate trim edges if the operation refuses that seam.

1. Split edges at patch knots and sketch spans. Map the UV lines, arcs and cubics through each bicubic cell in rational Bézier form. Subdivide until the chord and mesh step limits hold. Check for overlapping retained faces before joining nearby corners.
2. Insert neighboring corners into the shared boundary. Compare each pair of complete mapped spans using a Bernstein bound on the difference of the two rational curves. Different parameter speeds can require further subdivision. The cubic conversion uses up to 0.000001 mm per surface, leaving 0.000008 mm for the mapped pair.
3. Require two distinct incident faces per edge. Orient the faces consistently and check for crossings of a retained plane as described below. Give adjacent triangulations shared vertex indices. Inspect the closed mesh for crossings, touches, folds, slivers and pinched vertices.

The projection check covers the complete underlying patch along its middle normal. Split a surface first if that projection might fold. The algorithm can also refuse very small features, ill-conditioned knots and dense overlaps. It limits the shell to 100,000 initial boundary spans and 500,000 mesh vertices.

## Overlapping faces

For curved edges see [lines and circular arcs](curved-overlap.md) and [complete cubic spans](cubic-overlap.md). These checks search for a point strictly inside both retained regions before nearby boundaries can be joined.

Two retained faces can cover a strip twice even when the shared mesh looks sound. For example, on a 6 mm lid, ending one panel at U = 0.5 and starting the next at U = 0.4999995 duplicates a 0.000003 mm strip. Sewing names both faces in the overlap error. Cut them at a common boundary. An exact shared edge or a matching insert in a hole is valid.

The check handles three cases.

- **Trims of the same surface.** The polynomial surfaces must have matching knots and controls, allowing a swap of U and V. The check accepts degrees through three, up to 128 controls per surface and up to 64 straight trim edges per face including holes. A vertex strictly inside the other retained region, a transverse edge crossing, or a shared span with material on the same side proves positive area in common.
- **[Circular trims on the same support](curved-overlap.md).** For up to 64 lines or circular arcs on each face, test interior points against both complete outlines. A circular plug extending 0.000003 mm into a surrounding lid now fails even if the sewing tolerance would absorb the difference.
- **Complete affine plates.** The four straight edges of each plate must retain its whole knot domain. The check requires exact coplanarity of the original corners. In projection, a separating line along any side rules out overlap, including edge or corner contact.

The overlap test uses no seam allowance. The existing edge and mesh checks still run when this limited search finds no proof, including for unsupported outlines and differing parameterizations.

## Crossings between mesh vertices

The [curved face pair check](trim-folds.md) finds an interior crossing on two bicubics even when the boundary and triangle mesh look sound. Its closed test shell has a 20 nm reversal of the gap between lid and base.

A shallow dip can pass through a plane even when every mesh vertex stays above it. The first check before meshing covers single-span, unweighted Bézier faces of degree at most three in each direction with polygonal trims. The opposing face must be an affine patch whose four straight sides retain the whole knot domain.

The check samples the original surface at interior Bernstein grid points and interval midpoints, excluding trim boundaries and holes. It reports a crossing only when two retained samples lie on opposite sides by more than 0.000008 mm each and the entire control hull projects inside the opposing face. The retained region is connected, so some path between those samples must cross the finite face. Overlapping control hulls alone do not establish a crossing.

An [adaptive second check](trim-crossings.md) subdivides rational Bézier spans, including multi-span faces. It seeks samples with the same signed clearances and checks every cell that could meet the opposing plate. That plate must be exactly affine. Polygonal holes can prevent a false crossing report if the surface passes through the opening. The regression detects a 0.000020 mm dip between samples on four lid variants.

Both searches have limits. They can miss a tangency, a dip within the clearance or a crossing outside their supported families. Unresolved pairs still rely on mesh inspection. Refine the mesh for features below its resolution.

## Reproduce the checks

Run `blood test --release -k "trim split"` and `blood test --release -k "trim sewing"`. The [geometry tests](../pkg/solid/shape/trim_sew_tests.blood) cover two adjacent notched panels sharing a through-hole, a circular bore with rational walls, a hidden cubic gap, a pinched corner and two skins that cross away from their boundaries.

The [crossing tests](../pkg/solid/shape/trim_cross_tests.blood) use a cubic lid that dips 0.000079 mm below a flat base. They also check a small positive clearance, a tilted and translated shell, and an opening through which the dip can pass.

The [overlap tests](../pkg/solid/shape/trim_overlap_tests.blood) cover adjoining lid panels, reversed inserts in polygonal holes, crossing strips on a saddle, moved and rotated parts, and independent plates with a small offset.

The [STEP test](../pkg/step/trim_sew_tests.blood) uses a saddle at z = 2 + xy/24 mm above a flat base. The plate spans x = ±4 mm and y = ±3 mm, with a centered 2 × 2 mm through-hole. Symmetry cancels the xy term on both rectangles, giving **88 mm³**. Before export and after import, the test checks one body, one hole, 10 faces, 12 loops, 24 edges and 16 vertices. It checks that each edge lies on its two faces and that they traverse it in opposite directions.
