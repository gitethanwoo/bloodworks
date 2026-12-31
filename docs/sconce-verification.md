# Verify an edited sconce

Use the same `--set key=value` arguments with both commands. The verifier does not read unsaved viewer state. Discover the six editable sizes, their units and bounds with `--params`. The [viewer guide](parameters.md) explains how to choose a plate size.

```sh
blood build sconce.main --release -o ./target/sconce
blood build sconce.show.main --release -o ./target/show
./target/sconce --params --set plate_grown=1.0
./target/show target/plate.step --step --part plate --set plate_grown=1.0
./target/sconce target/as-drawn --set plate_grown=1.0
cmp target/plate.step target/as-drawn/step/plate.step
```

The last build deliberately exits 1. The engineering checks still enforce the enlarged reference model. Without `--photos DIR`, the three photograph checks are also left open. A photo comparison reads `front.bmp`, `side.bmp` and `angle.bmp` from that directory. Use `--pictures` only if the output may include copies of the photos.

## Export tighter STEP curves

Use separate fresh directories for the enlarged and as-drawn plates.

```sh
./target/sconce target/sconce-curves --step-curves
./target/sconce target/drawn-curves --step-curves --set plate_grown=1.0
```

`--step-curves` traces each of the 26 placed Y-up solids with tighter cubic splines. It writes supported face curves into the usual `step/*.step` part files and `step/wall-sconce.step`. Other edges keep their usual representation. A refused trace or writer stops before any STEP files are replaced. Check the mode in `report.txt` and look for `NOT COMPLETE - exports pending` if a build stops. Omit the flag for the original exports.

The two assemblies matched the files in the [assembly comparison](step-assembly-curves.md#combine-the-tighter-trace-and-cylinder-paths) and [lamp pole audit](step-poles.md) byte for byte.

| Plate | SHA-256 of `step/wall-sconce.step` with `--step-curves` |
| --- | --- |
| Enlarged | `942f000e97827312baf492da2d9d6ec0da50befb51557e5025926c5009d43b6b` |
| As drawn | `1cab7f0530586c4171154fd962d18f9d4b3a6b0d6c284ec5e8c89bc0e7b06dba` |

The command performs no external CAD measurement. Use fresh [replay records](step-pcurves.md) for different bytes. Both examples still exit 1 without photos. The as-drawn plate also retains all three fixed-baseline faults.

## Identify a bundle

`parameters.json` is the same snapshot as `sconce.show --params` with those edits. The header in `report.txt` repeats the six effective settings, including defaults, and the finished plate dimension. If a build stops before all exports finish, look for `NOT COMPLETE`. Use a fresh output directory for comparisons.

The verifier checks 26 parts. Its Y-up exports include the two wall-box screws and the flex. The viewer omits those three and uses the same geometry for the other 23. Extra library placements added through `--with` are outside the verification model.

## Two different questions about the plate

**Does it match the requested size?** On a plate edit, the verifier checks its position, extents and volume against formulas independent of the solid measurement. For a square taper of depth `h` between side lengths `a` and `b`, the volume is `h(a² + ab + b²)/3`. Sum the three plate sections, then subtract the rounded rectangular pocket and five cylindrical holes through the front wall. The checks use the existing 0.05 mm and 1% limits.

**Does it match the fixed baseline?** The starting factor of 1.30 gives a 159.9 mm side at the 123 mm reference width. A factor of 1.00 restores the drawn 123 mm side. Its plate and overall bounding boxes differ from the baseline by 18.45 mm and its plate volume is 97.875 cm³ against 158.301–161.499 cm³. These three failures keep exit 1. They are marked `fixed baseline` on edited designs, even when the separate `requested plate` checks pass.

At 123 mm and 1.00, the plate measured 4.057 mm at its thinnest against a 4.020 mm minimum. The bracket gap was 1.000 mm against a 0.800 mm minimum. All three silhouette comparisons met their thresholds. Arm and glass outlines and obscured parts behind frosted glass still differed from estimates. A photo match alone cannot establish physical fit.

[Regression tests](../app/sconce/verification_tests.blood) cover factors 1.00 through 1.09 at all five reference widths. Each plate was a single sound body with five holes and traceable STEP faces. At **121 mm reference width** the wall thickness check fails even with the 1.30 starting factor. Retain the failure when comparing edits.

```sh
blood test --release -k "sconce verification"
```
