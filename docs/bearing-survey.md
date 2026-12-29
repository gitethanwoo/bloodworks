# Bearing face survey for the R3 turntable

> **R3 HOLD. Do not buy or machine.** This offline program checks whether new shoulder diameters could satisfy a limited set of inequalities for one oriented pair of SKF 61801-2Z bearings. The R3 shoulders fail the [manufacturer’s limits](turntable-bearing.md). No survey changes that decision.

## Make a blank record

From the workspace root, run the following commands. The template command creates one new file and refuses to overwrite an existing record.

```sh
blood build turntable.survey.main --release -o target/turntable-survey
target/turntable-survey --template target/bearing-survey.json
```

The two records name the bearing, revision and installed positions. All 24 dimensional observations start as `null`. The provenance fields start empty. Keep the records in order, lower then upper. Top faces point toward the platter (+Z) and bottom faces toward the motor (−Z). Retain the original evidence, the completed JSON and the report together.

| Fields for each bearing | What to record |
| --- | --- |
| `basis` | `measured` for a specimen or `controlled` for guaranteed drawing limits. Approximate catalogue shoulder diameters and the simplified CAD body cannot establish flat extents. |
| `specimen` | A distinct bearing identifier. For controlled limits, use two distinct planned position IDs and identify the governing part and lot in the evidence. |
| `evidence` | Measurement report ID, date, instrument and temperature, or the controlled drawing number, revision and section covering both faces. |
| `allowances` | Describe the uncertainty and form allowances included in the supplied limits. For controlled limits, identify the tolerances used. The program checks that provenance is present. It cannot authenticate it or apply an unstated allowance. |
| `bore_min_mm`, `bore_max_mm`, `od_min_mm`, `od_max_mm` | Conservative local diameter extrema over the mating surfaces. Include uncertainty outwards. Mid-range diameter classes alone do not give local extrema. |
| `top_*_r_mm` and `bottom_*_r_mm` | Radii of the uninterrupted flat annulus on each inner and outer ring, guaranteed around the full circumference. Use the largest start radius and smallest end radius after allowances. Include any encroachment by shields or moving parts. |

Use positive JSON numbers in mm on the 0.0001 mm grid. When reducing precision, expand the diameter ranges and shrink the flat spans. The program rejects off-grid values. Instrument uncertainty still belongs in the allowances. Each face must have strictly increasing radii from inner start through outer end. This screen accepts bore and OD upper bounds up to the nominal 12 and 21 mm respectively. The guaranteed inner start must clear half the maximum bore by at least 0.30 mm. The outer end must be at least 0.30 mm inside half the minimum OD. These checks apply the [SKF minimum radial chamfer](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268) and do not establish the actual flat boundaries.

## Interpret a check

```sh
target/turntable-survey --check target/bearing-survey.json
```

For valid input, stdout contains one JSON report with the supplied evidence. Exit 0 means all six mathematical intervals are nonempty. Exit 1 means one or more are empty. Exit 2 means the command, file or evidence is invalid, including an untouched blank form. Read diagnostics on stderr. The command writes no files in check mode.

`status` remains `HOLD` and both permissions remain false, including at exit 0. The normal `turntable --release-check` continues to return 3. No survey is read by the turntable or drawing exporters.

For each interval, take the largest lower bound and smallest upper bound. The report identifies all ties in `governing_minimum` and `governing_maximum`. A negative `signed_width_mm` is the shortfall. Zero means one exact point with no remaining latitude. Treat the bounds as evidence for a review, never as selected dimensions.

### Shoulder nominal diameters

The three intervals include ±0.02 mm diameter tolerance, 0.10 mm radial clearance to the shield and 0.50 mm radial contact. They preserve the full R3 radial shifts even when a particular pair would allow a closer fit. Let `a` and `b` be the guaranteed start and end radii of an active ring face, and `s` the radial shift. The following are limits on finished diameters. Increase lower limits and decrease upper limits by 0.02 mm for the nominal intervals.

| Interface and active face | Shift (mm) | Finished minimum (mm) | Finished maximum (mm) |
| --- | --- | --- | --- |
| Spindle, upper bearing top inner ring | 0.0125 | Larger of SKF da 14 and `2(a + 0.50 + s)` | Smaller of SKF da 14.7 and `2(b − 0.10 − s)` |
| Housing, lower bearing bottom outer ring | 0.0150 | `2(a + 0.10 + s)` | Smaller of SKF Da 19 and `2(b − 0.50 − s)` |
| Spacer, lower top and upper bottom outer rings | 0.0525 | Apply the housing formula to both faces | Intersect both bounds and the remaining spacer material. Da 19 is provisional by analogy. |

For the spacer, cap each outer end at the minimum spacer outer radius minus its shift before checking support. SKF specifies Da for a housing. Obtain separate confirmation for the spacer. Swapping or flipping rings needs a new record with the correct face assignments.

### Matched finished diameters

The common fit intervals describe actual finished sizes within the R3 drawings. Intersect the housing drawing with `[maximum OD + 0.010, minimum OD + 0.030]` across both bearings. Intersect the spindle journal and temporary mandrel drawings separately with `[maximum bore − 0.025, minimum bore − 0.010]`. An empty common fit rules out the surveyed pairing even if the shoulder intervals overlap.

This screen leaves axial seating, pitch, runout, radial movement, fillet compatibility, real contact, retention, loading, lubrication and bench performance open. The [bearing review](turntable-bearing.md) records the remaining checks. All synthetic cases are confined to automated tests. Run them with `blood test --release -k 'bearing survey'`.
