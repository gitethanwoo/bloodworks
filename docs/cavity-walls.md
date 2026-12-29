# A zero wall between spherical cavities

`bw verify` checks for a wall even when its two faces belong to different enclosed voids. Two spherical caps can meet at one point on a common cutting plane. Their faceted rims can miss one another, leaving a thin strip of material in the mesh. Iterating from one surface normal to the other converges slowly near tangency. In the nine cavity placements in the [contact samples](step-contacts.md), this used to leave an apparent 0.000074 to 0.000076 mm wall at the default mesh tolerance. A requested minimum of 0.00005 mm then passed.

## What establishes contact

For two disjoint balls of radii `r` and `s` with centre distance `d`, the line of centres attains the minimum separation `d − r − s`. Cutting a ball cannot bring the remaining surfaces closer. If both closest points survive on their respective rims, that separation is still attained.

The [wall check](../pkg/dfm/cap_walls.blood) starts with a nearby pair found by the mesh. It requires two inward spherical pieces, each closing a shell with just one planar piece. Both closest points must lie on their plane and on the trimmed pieces. The flats must face the same way in the same plane and both circular cuts must be resolved. The distance and plane residuals allow floating point roundoff of `32 × ε × (max(‖a‖, ‖b‖) + r + s)` for centres `a` and `b` and machine epsilon `ε`, capped at 10⁻¹⁰ mm. Facet error never sets the zero threshold.

A proven contact reports `thin_wall` at the common point with value zero and names both faces. A separated pair retains its positive width. In JSON, wall widths that would round to zero at six decimal places get ten places. The explicit contact message distinguishes a proven zero from a rounded measurement.

## Reproduce

After [generating the samples](step-contacts.md#reproduce-the-179-measured-exports), run

```sh
blood test --release -k 'cavity wall'
./target/bw verify target/contact-samples/cavity-1-0.step --rule min_wall_mm=0.00005 --json
```

The verification command should exit 1 with one finding. All nine cavity files gave one zero wall at mesh tolerances of 0.001, 0.002, 0.005, 0.01, 0.02, 0.05 and 0.1 mm, with minimum walls of 0.8 and 0.00005 mm. All 126 runs completed the wall check. [Independent controls](../pkg/dfm/cap_walls_tests.blood) move and rotate two hemispherical voids, keep positive widths down to 10⁻⁹ mm, and cut away the point of tangency.

The mesh still has to find a candidate. Extra trims, unresolved rims and intersecting spheres stay with the ordinary wall check. The existing 10⁻⁶ mm margin for comparing a wall to its limit still applies. The manufacturing check leaves STEP export, import and [second exact measurements](step-contacts.md#measuring-an-imported-solid-a-second-time) unchanged.
