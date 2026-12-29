# Generate the actuator’s STEP fit declarations

Run `actuator.schedule.main` on an existing actuator STEP assembly with the parameters used to export it. The command writes a [`bw.step.fits.v1` declaration](step-oracle.md#explaining-expected-interference) to standard output. It reads only the named STEP file. It takes no interference report or measurements.

For example, given the [four-screw 6807 export](actuator-6807.md), run the following from the workspace root. Use a new destination for the JSON. The shell opens it before running the command.

```sh
blood run actuator.schedule.main --release -- target/6807/actuator.step \
  --set output_bearing=6807 --set housing_screws=4 --set second_width=8 \
  > target/6807/actuator.fits.json
```

If the command exits 2 it reports the problem on standard error. Use the declaration only after a successful run. The normal actuator export and viewer do not run this command.

## Supported designs

All other [parameters](../app/actuator/params.blood) keep their defaults, including the NEMA 17, printed housing and 0.005 mm drawing tolerance. Widths are in mm. The last column counts the radial fits checked against independent imports of these assemblies.

| Bearing | Housing screws | First / second width | Overrides after the filename | Solids | Fits |
| --- | ---: | --- | --- | ---: | ---: |
| 6808 | 6 | 8 / 12 | None | 100 | 35 |
| 6808 | 6 | 6 / 11 | `--set first_width=6 --set second_width=11` | 100 | 35 |
| 6807 | 6 | 8 / 8 | `--set output_bearing=6807 --set second_width=8` | 100 | 35 |
| 6807 | 4 | 8 / 8 | `--set output_bearing=6807 --set second_width=8 --set housing_screws=4` | 92 | 34 |

The [schedule](../app/actuator/schedule/intent.blood) expands the ten [design rules](../app/actuator/fits.blood) into exact pairs before checking the geometry. Each output bearing receives the same carrier. Each planet pin belongs to its own stage. The [cap pattern](../app/actuator/housing.blood) gives three cap inserts with four housing screws and four with six. The six M4 fixing inserts remain in both versions.

The radial minimum and maximum come from the design rules, with the midpoint as nominal. These designs use whole micrometres. The command removes binary arithmetic residue below 10⁻¹⁵ mm when writing those dimensions. A finer limit outside that allowance stops the command. See [fit evidence](fit-evidence.md) for the underlying press fits, threads and insert dimensions.

The command rebuilds the nominal pose and checks [axial engagement](actuator-fit.md). It uses the [same assembly export](../app/actuator/files.blood) to check the occurrence names and every byte of the supplied file before computing its SHA-256. A missing part, repeated name, ambiguous pair, incomplete trace or mismatched export stops the declaration. Keep the original STEP bytes, including line endings. An edited file with identical occurrence names will still fail.

## Compare with an independent reader

Collect [measurements](step-oracle.md#comparing-penetration-depth) separately for the same STEP digest. Replay them with the declaration.

```sh
./target/bw oracle --step target/6807/actuator.step \
  --replay target/6807/measurements.json --fits target/6807/actuator.fits.json
```

**Positive overlap still fails replay.** All four recorded comparisons returned exit 1 with `SAME_PAIRS`. The independent measurements put all 139 depths within the declared limits. Replaying only volumes for the six-screw 6807 gave 35 unavailable depths. Declaring a fit supplies no measured depth.

The two 6807 declaration files matched independently prepared schedules byte for byte. The earlier 6808 declarations matched on digest, unordered pairs, depth kind, nominal and both limits. Their explanations and ordering differ. As negative controls, swapping the 6808 builds, selecting the wrong 6807 screw count and adding one byte each produced no declaration.

The six-screw 6807 assembly had SHA-256 `9024cb61c544bc2b964afb9a68f5afda3a015831cea6c07cf1e3a37be242cb9f`. Open CASCADE 7.9.3.1 found 100 valid solids with no transfer warnings. Of 4,950 pairs, 312 needed Boolean intersection. All resolved. The 35 positive intersections had opposed parent walls and the expected depths. The largest relative difference from a section integral was below 1.8 × 10⁻⁸. As in the [four-screw review](actuator-6807.md), direct face classification alone missed six points on the first sun’s tap. The surface coordinates and solid checks confirmed all six. The same limits on bearing support and fabrication apply.

Run `blood test --release -k 'actuator fit schedule'` for the focused tests.
