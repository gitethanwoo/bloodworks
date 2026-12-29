# Inspect the R3 turntable metal parts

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

## What the record proves

The [drawing inputs](../app/turntable/show/production.blood) identify one cylinder for each diameter and two parallel planes for each distance. The sheet generator checks each nominal against the true faces while rendering. The angle changes the drive pose without changing the limits.

`inspection.json` starts with 22 unmeasured sizes and four unmeasured geometric controls on the five metal parts. The [inspection workflow](print-intent.md) separates missing specifications, drawing faults and observations outside limits. Measurements require traceable evidence. The tests check that a synthetic bearing bore of 21.025 passes and 21.026 fails. Neither observation is included in the production export.
