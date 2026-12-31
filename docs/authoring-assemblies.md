# Make an assembly editable

[`parametric.Assembly`](../app/parametric/assembly.blood) shares the [single-part workflow](authoring-parameters.md) for designs with two or more named pieces. The example is a square guide plate with a flanged bushing seated in its centre. Changing the pilot diameter resizes both the bushing and the hole. Changing the plate thickness lengthens the pilot and moves the shoulder with the top of the plate.

## Try the fit

Run these commands at the workspace root. Choose fresh output names.

```sh
blood build shim.pair.show.main --release -o ./target/pair
./target/pair --params
./target/pair --check
./target/pair target/pair-default.step --step
./target/pair target/pair-bushing.step --step --part "Flanged bushing"
./target/pair target/pair-drawings --pages
./target/pair --params --set side=36 --set thickness=10 --set pilot=20 --set bore=12 --set gap=0.2 > target/pair-edited.json
./target/pair --check --from-preview target/pair-edited.json
./target/pair target/pair-edited.step --step --set side=36 --set thickness=10 --set pilot=20 --set bore=12 --set gap=0.2
blood run view.main --release -- shim.pair.show
```

All dimensions are in mm. The radial clearance `gap` is per side. The plate hole diameter is `pilot + 2 × gap`. The shoulder extends 3 mm beyond the pilot radius and the flange is 2 mm thick. This example requires at least 2 mm of guide wall and 3 mm of plate beyond the flange.

With the default 30 mm plate, `--set pilot=20` fails because the 26 mm flange leaves only 2 mm to the edge. A 12 mm guide bore also needs a pilot of at least 16 mm. The CLI applies all `--set` edits together. In **Design Dimensions**, enlarge the plate first, then the pilot, then the bore so each step is valid. A rejected edit keeps the last successful model. Save `GET /parameters` and use `--check --from-preview FILE` to check the current dimensions against today's source.

The [local viewer API](parameters.md) was exercised with a fresh catalog. It rejected the oversized pilot, then accepted the five edits above in order. The resulting model, replay report, assembly STEP and both part downloads matched their CLI counterparts byte for byte. A stale request and an attempt to shrink the plate back to 30 mm both left the model and parameters unchanged. Changing only the pilot to 18 mm, then only the thickness to 9 mm, changed both parts on each edit.

## Author another assembly

1. Declare shared controls once in `dimensions`. See the [recipe](../app/shim/pair/show.blood) for a complete example in the existing shim package.
2. Read the values with `v.get` in `build`, reject invalid combinations and add derived rows with `v.display`. Return a vector of `bw.show.Piece` in assembly order, each with a distinct name and one sound body in its installed pose. A piece's `way` points in its insertion direction. Here the plate stays fixed and the bushing enters along −Z.
3. In `measure` use the `parametric.Observed` entries in builder order. Each carries its matched name, the reimported solid in assembly coordinates and its integrated volume in mm³. Return named `parametric.Check` comparisons, including the relationships that matter to your design. The [fit measurements](../app/shim/pair/measure.blood) inspect the cylindrical and planar surfaces and compare both volumes to closed formulas.
4. Call `parametric.run_assembly` under `std.tasks.PoolTasks` with your author, exact `.show` namespace, title and arguments. Exercise the example and overlap regressions with `blood test --release -k parametric app/parametric app/shim`.

`--params` checks the inputs and builds geometry. Use `--check` for the full check. Every model, STEP and drawing export also checks the authored assembly. Missing or duplicated names, import warnings, unsound bodies and unexpected overlaps stop delivery. The wrapper runs `Solid.clearance` on every pair both before and after STEP export. The report includes the reimported pairs, their touching status and minimum gap in mm. A touching shoulder has zero minimum gap even with radial clearance around the pilot.

Budget for `n × (n − 1)` clearance calculations across both passes for `n` pieces. They use the faceted solids and the kernel's 0.001 mm contact tolerance. Treat this as a check at one assembled pose. Use the design's own measurements for precise nominal gaps. Intended interference fits are unsupported. Insertion paths, retention, operating loads and manufacturing tolerances need separate review. The example drawings flag open decisions such as material and finish.

Added library parts remain outside these checks. Replay refuses snapshots that include them. The SHA-256 in `--check` identifies the complete authored STEP. A `--part` export or a file with library additions can differ.

## Independent STEP measurements

Open CASCADE 7.9.3.1 read both full assemblies. In each file the two solids were closed and valid. No warnings, invalid faces or positive intersection volume were observed. All cylinders are centred on X = Y = 0 and parallel to Z. The pilot and plate both start at Z = 0.

| Input | Plate half-side and thickness (mm) | Plate hole, pilot, guide and flange radii (mm) | Plate and bushing volumes (mm³) | Shoulder contact area (mm²) |
| --- | --- | --- | --- | --- |
| Defaults | 15, 6 | 6.1, 6, 4, 9 | 4698.608024, 785.398163 | 137.570342 |
| Edits above | 18, 10 | 10.2, 10, 6, 13 | 9691.487003, 2846.282944 | 204.077859 |

The shoulder lies at Z = 6 or 10 mm and the flange ends at Z = 8 or 12 mm, respectively. The bounds, radii and heights matched within 10⁻⁷ mm. The maximum relative volume discrepancy was 2.89 × 10⁻¹⁵. Contact areas matched the annulus from the plate hole to the outer flange within 2 × 10⁻¹³ mm². All 3,024 point classifications per file agreed, including probes in the radial gap and on both sides of the shoulder.

| File | SHA-256 |
| --- | --- |
| `pair-default.step` | `3bc3c9950b533d3c712840a7c0eb10c298f2d6b26f9a01c0f42bf17a3a527d88` |
| `pair-edited.step` | `c721353d2aa48300b251109ef4e21884d72d078301dd647674f813efefe1797f` |
