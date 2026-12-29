# Reviewing an IC1 insert trial

**Insert purchase and actuator fabrication stay on hold.** This companion to the [PETG-CF coupon](insert-coupon.md) records a physical trial. It keeps the original IC1 kit unchanged. The M4 fixing at F4 remains 0.10 mm smaller in CAD than the supplier bore at D4. A measured bore, even one matching the drawing, cannot change that discrepancy.

## Prepare a trial

Keep the kit used for printing. For a new coupon, generate it with the first command below. Use a different run ID for each physical coupon and write it on the part. Replace `trial-001` with that ID and use the actual source revision of the print. The example assumes the current checkout supplied the kit.

```sh
export BLOOD_THREADS=2
blood run bw.samples.insert_coupon.main --release -- target/IC1
blood build bw.samples.insert_results.main -o target/insert-results
target/insert-results --forms target/IC1 trial-001 "$(git rev-parse HEAD)" target/trial-001
```

`--forms` refuses an existing output path. It checks the exact STEP, STL, 3MF and IC1.json against fresh output from this revision of the sample. Keep the original files, including formatting. An exported STEP with the same shape but a different header fails the byte check. The SHA-256 on each stage row ties the record to the STEP. This check cannot prove which physical part or print settings produced a reading.

The three new UTF-8 CSV files belong to one run. Keep the headers in order, including unit suffixes. Values in mm use a decimal point. The reader accepts LF or CRLF, an optional UTF-8 BOM and quoted cells with commas, doubled quotes or line breaks. Leave unknown values blank. The words `unknown`, `not set`, `n/a` and `pending` also count as missing. Never use zero for a missing reading.

1. In **run.csv**, record the actual printer, PETG-CF lot and conditioning, slicer and profile, orientation, scale in percent, first layer, supports, bridging, hole compensation, print settings reference, instruments and uncertainty. The PETG-CF target alone does not establish the material used.
2. In **before.csv**, match the clipped corner to the IC1 map. For each site record the measured insert length and knurl diameter, the entry and deeper pilot diameters across X and Y, the deeper probe position from the mouth, total depth, minimum radial wall, remaining plastic backing and outer spans. Use the same outer measurement locations after cooling.
3. In **after.csv**, enter the actual installation method, setting in °C, times in seconds, signed seat offset in mm (positive proud), outer spans, absolute tilt from the bore axis in degrees and measured screw engagement. For `after_cracks_bulge_spin` write `none` only if inspected and absent. Describe any observed issue. Free-form before or after observations and dispositions are retained for human review.
4. On **both snapshots**, fill `operator_date`, `evidence_ref` and `insert_sku_and_lot`. Use the actual candidate followed by a slash and lot ID, such as `TC-M3x5.7/LOT` or `TC-M4x8.1/LOT`, replacing `LOT`. A different candidate needs its own drawing review. The site, part, feature, candidate, side and mouth XYZ are prefilled. Keep those labels unchanged. Rows may be reordered.

The stage forms use the measurement field names from IC1. To transfer readings from a combined worksheet, copy the observed fields into their corresponding stage and site. Verify the original specimen, revision, lot and evidence before doing so. The original combined CSV alone lacks the stage and geometry identifiers.

## Review the two stages

```sh
kit=target/IC1
trial=target/trial-001
target/insert-results --summary "$kit" "$trial/run.csv" "$trial/before.csv" "$trial/after.csv"
target/insert-results "$kit" "$trial/run.csv" "$trial/before.csv" "$trial/after.csv" > "$trial/report.json"
```

A blank run returns 3. Substitute `-` for either stage file to report a deliberately absent stage. Missing rows and fields remain visible. A misspelled file path, invalid number, wrong unit header, repeated site, changed identity or different lots stops the comparison.

| Exit | Status | Meaning |
|---|---|---|
| 0 | RECORDED | The requested evidence fields are present and the checks raised no review item. Engineering approval is still open. |
| 1 | BELOW_MINIMUM or REVIEW | A drawing minimum was missed or a result needs human assessment. Inspect the location and the supplied evidence. |
| 2 | Input rejected | Resolve the file or identity problem. The diagnostic goes to standard error. |
| 3 | INCOMPLETE | Required data remain absent. Gather the missing observations or document why they are unavailable. |

A below-minimum value takes priority over review items, then missing data. The JSON report lists all three groups independently. A reading under the minimum stays below even if its uncertainty interval overlaps the boundary. A reading at or above the minimum is flagged for review if the supplied uncertainty extends below it.

## Read the findings

The report contains one row per site, in drawing order, with the run identity, source revision and STEP hash at its root. The location includes the part, hole family, side and mouth centre in mm. `before` and `after` contain entered values, notes and missing fields. The `derived_mm` map omits calculations that lack their inputs.

- **Pilot.** Each entry and deep diameter is compared separately with the site model and the [candidate drawing](suppliers.md#comparing-the-printed-enclosure-and-actuator-inserts). A difference from the drawing calls for review. The drawing gives no process tolerance. `d4_minus_f4_mm` compares the same X or Y measurement between the M4 control and the fixing.
- **Depth, wall and backing.** Minimum depth and radial wall are 6.7 and 1.6 mm for M3, 9.1 and 2.1 mm for M4. Margins subtract the respective minimum. Backing is solid material beyond the hole. Its 3 mm reference is a coupon design choice. Zero backing means the blind end is absent.
- **Installation.** Clearance at flush seating equals measured bore depth minus insert length. The drawing calls for at least 1 mm of extra hole depth. With matching insert identities and zero reported tilt, the axial estimate adds the signed seat offset to the flush clearance. It does not account for plastic displaced during installation. Review nonflush seating, tilt, absent or contradictory engagement, visible defects and operator notes. Outer changes are the cooled spans minus the original spans.

No approved temperature, installation time, backing tolerance, screw engagement limit, joint torque or pull-out strength is inferred. Preserve the two original snapshots and the trial evidence for engineering review. Automated tests use synthetic data only. Run `blood test --release -k "insert results"` to exercise the reader.
