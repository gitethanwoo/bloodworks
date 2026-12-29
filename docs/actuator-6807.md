# STEP fits of the 6807 actuator

**All 34 expected fits were present and within their depth limits. STEP replay still failed on all 34 positive overlaps.** The [selected design](actuator-roots.md) uses the printed housing, NEMA 17 motor, 6807 output bearings, four housing screws and 8 mm planets in both stages. Keep fabrication on hold. These checks cover geometry at rest and cannot establish preload, deformation or strength.

Use the [parameters](../app/actuator/params.blood) at `5bd3810` with these three overrides.

```sh
blood run actuator.main --release -- target/6807 --set output_bearing=6807 --set housing_screws=4 --set second_width=8
```

## Expected pairs

The [radial rules](../app/actuator/fits.blood) specify kinds. The [occurrences](../app/actuator/pieces.blood) determine how many individual fits to expect. With four housing screws the [cap pattern](../app/actuator/housing.blood) has three locations at 0°, 90° and 270°. The six M4 inserts in the front face are a separate pattern. The two output bearings have a 35 mm bore. All depths below are radial in mm.

| Pair | Count | Min | Drawn | Max |
| --- | ---: | ---: | ---: | ---: |
| Output bearing and second carrier, 35 k6 | 2 | 0.001 | 0.005 | 0.009 |
| Planet pins and their respective carriers, 6 P7 | 6 | 0.004 | 0.007 | 0.010 |
| M3 motor screws and motor | 4 | 0.23 | 0.25 | 0.27 |
| M3 set screw and first sun | 1 | 0.23 | 0.25 | 0.27 |
| M4 flange screws and second carrier | 4 | 0.33 | 0.35 | 0.37 |
| M3 retainer inserts and front housing | 4 | 0.25 | 0.30 | 0.35 |
| M3 cap inserts and rear housing | 3 | 0.25 | 0.30 | 0.35 |
| M3 board inserts and encoder cap | 4 | 0.25 | 0.30 | 0.35 |
| M4 fixing inserts and front housing | 6 | 0.30 | 0.35 | 0.40 |

Apply the [fit limits](../pkg/parts/limits.blood) to nominal mates. For the 35 mm shaft the diameter deviations are +0.002 to +0.018 mm. For the pin holes they are −0.020 to −0.008 mm. The model draws pins at 6 mm despite the m6 purchase specification. The simplified threads overlap by half their pitch. The printed pockets use [example inserts](../pkg/parts/inserts.blood). Screws through nuts or inserts have a separate [grip check](../app/actuator/threads.blood).

## Independent STEP check

The assembly SHA-256 is `023845d4b0957593e8e7c80fbf4f53ee383de88e94aa2912807bc8aebee49830`. Open CASCADE 7.9.3.1 read 92 named occurrences, each with one valid solid and one shell. It reported no faulty faces, errors or warnings. Of 4,186 pairs, 3,887 had no positive overlap of the bounding boxes. Boolean intersections resolved all 299 remaining pairs. The second scan reproduced the original measurement and topology files byte for byte.

All 34 positive-volume intersections matched the expected names. Subtracting the bore radius from the inserted radius gave the drawn depth within the [declared limits](fit-evidence.md). Every common solid had the two expected cylindrical walls. Each wall matched the parent in radius, centerline and orientation. The largest axis offset was 10⁻¹⁴ mm.

At 12 angles and three axial stations per pair, the normals of the two trimmed parent walls pointed in opposite radial directions. The check evaluated the surface derivatives, including the face orientation. Each point lay on its parent solid and probes 0.001 mm to either side found material on the expected side only.

**One classification discrepancy remains.** On the first sun’s set-screw tap, direct 3D point classification against the face alone reported six of 36 points outside. Each had two possible angular coordinates one turn apart within the surface parameter bounds. Exactly one lay inside the trim. Evaluating the corresponding surface point and checking the parent solid confirmed all six. The evidence records both results.

The re-cut volumes agreed with annular sections to within 1.8 × 10⁻⁸ relative, including the 45° bevels and a separate integral for the screw crossing the shaft bore. At radius ρ and angle θ around the screw, the material extends along X from √(2.503² − ρ² cos² θ) to 6 mm. Integrating this length with area weight ρ for 1.25 ≤ ρ ≤ 1.5 mm gives 7.991653665 mm³. Doubling Simpson intervals from 64 to 128 in radius and per quadrant changed the result by less than 4 × 10⁻¹³ relative.

## Bearing support

The second carrier’s hub runs from Z 39.1 to 56.6 mm. The [housing seat](../app/actuator/housing.blood) runs from Z 39.45 to 57.1 mm. Its 47 H7 bore has 0.00625 mm nominal radial clearance to the outer rings. Axial overlap of those surfaces is available support, without a press fit.

| 6807 bearing | Ring Z, mm | Hub over straight bore, mm | Press including bevels, mm | Housing over straight OD, mm |
| --- | --- | ---: | ---: | ---: |
| Rear | 39.1–46.1 | 6.4 of 6.4 | 6.410 | 6.35 of 6.4 |
| Front | 50.1–57.1 | 6.2 of 6.4 | 6.205 | 6.4 of 6.4 |

The [hub](../app/actuator/train.blood) stops 0.5 mm short of the front face, leaving 0.2 mm of straight bore unsupported. At the rear, the outer ring projects 0.35 mm beyond the housing seat. Its 0.3 mm bevel leaves 0.05 mm of straight outside wall beyond the seat. The [assumed tolerance stack](../app/actuator/tolerances.blood) leaves 0.235 mm of inner and 0.050 mm of outer projection in the worst case.

The planar faces meet at Z 39.1, 46.1, 50.1 and 57.1 mm with opposed normals and gaps below 10⁻⁸ mm. Intersecting the trimmed faces gave 126.8261 mm² at each inner joint from carrier stop through inner rings and spacer to flange. Each outer joint from retainer through outer rings and spacer to housing lip gave 170.4000 mm². These are nominal facing areas. Minimum bearing support under load remains unspecified.

All six planet pins engage 7.8 mm with 0.2 mm to the far rim. Motor and flange screws engage 4 and 9.5 mm with 0.5 and 2.5 mm to their floors. The set screw has 3.497 mm of full-circumference engagement and its tip meets the shaft flat. All 17 inserts sit flush with their full modeled lengths in their pockets.

## Replay with the measurement bundle

Use [the fit schedule generator](actuator-schedule.md) to build the declarations directly from a fresh STEP assembly and its parameters. It checks the component set and records the file hash. Compare each measured depth separately. Intended intersections remain in the raw result.

Use the measurement and declaration files from this exact export with the [STEP oracle](step-oracle.md#explaining-expected-interference).

```sh
./target/bw oracle --step target/6807/actuator.step --replay measurements.json --fits fits.json
```

The recorded replay returned exit 1, `SAME_PAIRS` and `depth_verified: true`. It preserved the original reference and all 501 checks. The other 467 passed. The largest relative component volume difference was 5.54 × 10⁻¹⁰ on the first sun. A different STEP digest needs fresh measurements.
