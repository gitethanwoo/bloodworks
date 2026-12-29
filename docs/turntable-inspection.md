# Inspect the R3 turntable metal parts

**R3 is on hold. Do not buy or machine.** See the [bearing conflict](turntable-bearing.md) and [release check](turntable.md#check-the-hold). Keep `HOLD.md` and `release.json` with the drawings.

Generate the [viewer drawings](turntable-view.md) and the [checked shop export](turntable.md) from the same checkout. Use new directories.

```sh
blood run turntable.show.main --release -- target/prints --pages
blood run turntable.show.main --release -- target/prints-90 --pages --set angle=90
blood run turntable.main --release -- target/shop --no-pictures
blood test --release -k "turntable inspection"
```

Open `target/prints/index.html` offline. Print `product-turntable.pdf` on A3 paper or open the individual SVGs and PDFs in `parts/`. Print `inspection.html` to record readings. The inspection links use the part names, so they still work when the assembly pose changes.

## Inspection sequence

Use the numbered leaders on each part drawing to find the corresponding rows in the table. D identifies a size and G a geometric control. Letters are local to each sheet. The R3 general metal tolerance is ±0.05 mm after finishing unless an individual requirement says otherwise. Dimensions below are in mm.

| Part | Size checks | Geometry checks |
| --- | --- | --- |
| Housing | D1 bearing bore Ø21.020 ±0.005. D2 relief Ø19.10 ±0.02. D3 pilot Ø22.30 ±0.02. D4 cord bore Ø8. D5 outside Ø154. | A identifies the bearing bore axis. G1 limits outer race seat flatness to 0.01. G2 limits the same seat's perpendicularity to A to 0.01. |
| Outer spacer | D1 outside Ø20.96 ±0.01. D2 bore Ø19.14 ±0.02. D3 height 5.00 ±0.02. | G1 checks the top face parallel to the base within 0.005. The sheet uses A for the lower face as the reference for this comparison. |
| Spindle | D1 journal Ø11.980 ±0.005. D2 spigot Ø20.000 ±0.005. D3 thrust shoulder Ø13.90 ±0.02. D4 D socket bore Ø5.36 ±0.01. D5–D8 cover journal length, spigot height, flange thickness and outside diameter. | Check the shaft flat, profile, radial offset and runout separately per `fabrication.md`. |
| Platter | D1 register Ø20.040 ±0.010. D2 depth 1.30. D3 outside Ø170. D4 thickness 6. | G1 limits top flatness to 0.05. Check the flat top diameter and register runout separately. |
| Cover | D1 outside Ø152. D2 thickness 4. | Inspect the four 90° countersinks for flush seating, Ø6.72 nominal and Ø6.90 maximum. Allow at least 1.0 edge land after the 0.40 ±0.03 lower edge break at 45°. |

Review the bearing fits, usable thread depths, D flat matched to the measured shaft and assembly tests in `target/shop/fabrication.md`. Use the [alignment tool sheets](turntable-tools.md) for the removable sleeve and mandrel. The five metal drawings carry the [R3 shop requirements](../app/turntable/shop.blood) that can be checked against named faces. The fit and runout notes remain manual checks. Other made parts keep their existing revision, and the viewer assigns no supplier revisions.

## Enter readings from the terminal

Build the command and create a blank JSON form in a new file.

```sh
blood build turntable.main --release -o target/turntable
./target/turntable --metal-template target/metal.json
```

Open `target/metal.json` in a text editor. Each row identifies the part, revision and feature from the drawing. A geometric row also names the `characteristic`. Keep those identifiers unchanged. On the housing, the same `body outer race seat` face has separate `Flatness` and `Perpendicularity` rows.

- Set `specimen` to the unit or lot identifier and `evidence` to the inspection record or instrument log reference. Use single-line text without surrounding spaces.
- Set `observed_mm` to a number in millimetres. For D rows enter the measured size. For G rows enter the measured nonnegative deviation using the sheet’s datum setup where specified. Record the actual setup and method in the referenced evidence.
- Leave all three fields blank for an unmeasured row, keeping `observed_mm` as `null`, or omit the row. Supply at least one reading. Copy rows for additional specimens.

Write each report to a new directory in an existing parent.

```sh
./target/turntable --inspect-metal target/metal.json target/metal-run-01
```

Open `target/metal-run-01/metal-parts/index.html` offline. The packet contains five A3 drawings in `metal-parts.pdf`, individual part pages, the submitted file preserved as `readings.json` and the results in `inspection.html` and `inspection.json`. Keep the parent directory with the packet for its STEP links. Item numbers are local to the five-part packet. Part names and D and G labels match the viewer drawings.

| Exit | Meaning |
| --- | --- |
| 0 | Every named specimen has all the listed checks within the inclusive limits, and all five parts have readings. |
| 1 | The report lists unmeasured checks or out-of-limit readings. Look at `specimens[].unmeasured` for gaps on each specimen. |
| 2 | The command failed. Check the diagnostic for stale revisions, unknown parts, wrong characteristics, missing evidence, duplicate readings, file errors or an existing destination. |

This command covers the five machined parts only. Purchased components and supplier evidence need separate review. A complete record leaves the manual checks and approval open. See the [separate tooling workflow](turntable-tools.md) for the two temporary alignment tools.

## What the record proves

The [drawing inputs](../app/turntable/show/production.blood) identify one cylinder for each diameter and two parallel planes for each distance. The sheet generator checks each nominal against the true faces while rendering. The angle changes the drive pose without changing the limits.

The viewer’s `inspection.json` starts with 22 unmeasured sizes and four unmeasured geometric controls on the five metal parts. The [inspection workflow](print-intent.md) separates missing specifications, drawing faults and observations outside limits. It compares the reported measurements with the design limits. It cannot verify a physical setup or calculate a deviation from raw probe points. Run `blood test --release -k "metal readings"` for the terminal checks, including the synthetic bearing bore at 21.025 and 21.026 mm. The standard export contains no test readings.
