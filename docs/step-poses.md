# A seam around drilled openings on a cone

The [desk fan stand](../app/fan/pose_tests.blood) exposes a dependence on pose. Rotate it by −67° about (1, 2, 3) and translate by (41, −72, 5) mm. The ordinary starts of the two roof circles line up, but their generator crosses the plug opening. The [original round-trip check](step-retrace.md) recorded one Open CASCADE repair each time.

## Which starts can move

The [writer](../pkg/step/seams/cone_window.blood) keeps a clear generator. It tries another direction only after the existing cone, bore, spline and orientation checks pass and the original generator fails the [clearance check](../pkg/step/seams/cone_clear.blood).

One cone rim must meet a plane. The other must meet a complete coaxial cylinder with an existing straight seam and a planar far end. Each of the three circles must be a complete loop on both neighbours, used in opposite directions. Its start can belong to no other edge. Both planar faces must contain their circles. A cut on a fillet, another opening on the cylinder, a shared corner or a missing cylinder seam prevents the move.

Try the opposite ray, then the two quarter turns about the cone axis. For each candidate, construct three points on the original circles and recheck both straight generators. The cylinder line must be parallel to its axis within `SAME` (10⁻⁷ mm) and span more than `FIT` (10⁻⁵ mm). Keep the first candidate whose cone generator clears **every** opening. Change all three markers together or leave all three alone. This search can miss a clear direction. No spline, surface, circle or bore start is changed.

For unit radial direction D, cone slope s and a control P relative to the apex, let h be its height along the axis. The signed distance to the generator's tangent plane is `(s h − P · D) / √(1 + s²)`. This distance and the clearance to both rim heights must each exceed `FIT`. They are affine in P, so checking all spline controls bounds every cubic by its convex hull. At −67° the least tangent-plane clearance changed from −0.00004515 mm to 29.8097 mm.

## Checks

Run `blood test --release -k "STEP pose"`. A [drilled taper](../pkg/step/seams/cone_window_tests.blood) needs a quarter turn to pass both openings. A second drill blocks both quarter turns. Other controls displace either end plane, share a marker or invalidate the cylinder cut. The [stand test](../app/fan/pose_tests.blood) reads, traces and exports the rotated solid three times at the default 0.01 mm read tolerance, checking topology and the STEP text audit each time.

Open CASCADE 7.9.3.1 read the direct export and three re-exports at nine rotations about the axis above, with the same translation. All 36 imports were valid single bodies with one shell and no faulty faces. The table counts transfer warnings in order from the direct export through the third re-export.

| Rotation | Before | With the movable generator |
| --- | --- | --- |
| −90°, −70°, −67°, −65° | 1, 1, 1, 1 | 0, 0, 0, 0 |
| −95°, −64° | 1, 2, 2, 2 | 0, 2, 2, 2 |
| −100° | 1, 3, 3, 3 | 0, 3, 3, 3 |
| 37°, 103° | 0, 0, 0, 0 | 0, 0, 0, 0 |

At −67° each import had 40 faces, 55 loops, 95 edges and 64 vertices. The four volumes were 269255.647017, 269255.647120, 269255.646083 and 269255.647062 mm³. Across all 36 comparisons of Open CASCADE imports before and after the writer change, the measured bounds agreed and volume changed by less than 0.0004 mm³. Re-exporting can still lose a bore seam when a sampled spline start misses the cylinder. The roof depends on every bore seam.

The [STEP oracle](step-oracle.md) also compares each import against Bloodworks. All four replays passed at −67°, 37° and 103°. At −95° and −100° the direct replay passed and the re-exports were incomplete due to the transfer warnings. **Bounds failed on all four replays** at −64°, −65°, −70° and −90°, both before and after the change. The maximum X reported by `BRepBndLib.AddOptimal` exceeded the native value by 3.337, 3.635, 5.043 and 9.448 mm respectively. The limit is 0.01 mm. All volume checks passed.

All 179 [contact files](step-contacts.md), the 31 default fan parts and their assembly matched the preceding writer byte for byte on initial export.
