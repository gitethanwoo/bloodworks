# PKP245D23B2 encoder clearance

**Keep the [5 mm extension](motor-trial.md) on hold.** With one candidate sensor and magnet, the axial gap spans 0.70–3.20 mm before installation errors. Even a 1.00 mm gap can coexist with too much radial offset. The [three tests](../app/actuator/encoder_clearance_tests.blood) change neither the actuator nor its purchase list.

Run `BLOOD_THREADS=2 blood test --release -k "encoder clearance"`. Sources reviewed 2026-12-29. All lengths are in mm.

## Candidate pair

- **AS5600-ASOT, SOIC-8.** The [ams AS5600 data sheet, v1-06, 20 June 2018](https://www.infineon.com/assets/row/public/documents/30/49/infineon-as5600-datasheet-en.pdf#page=35) gives a typical magnet-to-package gap of 0.5–3, dependent on the magnet. For a Ø6 magnet the rotation axis can be at most 0.25 from the package centre. Infineon hosts the original ams document with an ownership notice effective 1 July 2026.
- **Bomatec [120178.001](https://api.bomatec.com/uploads/26052025_AMS_Datasheet_WEB_8bdbd5a91b.pdf).** Its [AS5000-MD6H drawing, 27 February 2020](https://api.bomatec.com/uploads/AS_5000_MD_6_H_a12784c47f.pdf) shows a diametrically magnetized N-35H disc, Ø6 ±0.10 × 2.50 ±0.05, with remanence 1.170 T minimum and 1.220 T typical. The revision box is blank. An upper remanence limit is missing.
- The [ams AS5600-SO_EK_AB manual, rev 1.3, 2 December 2014](https://look.ams-osram.com/m/4f8342513a447495/original/AS5600_UG000254_2-00.pdf#page=6) illustrates 0.5–2.5 with a nonmagnetic holder. That kit uses AS5000-MD6H-1. Its example cannot qualify the Bomatec disc on the motor’s D shaft.

## Axial fit

Measure rearward from the seated motor mounting face. The original [PCB surface](../app/actuator/layout.blood) lies 63 behind it. For a housing extension S, rear shaft projection R, magnet thickness T, bond or holder build-up B and mounted package height H,

`gap = 63 + S − H − (47 + R + B + T)`

The [Oriental Motor catalog, p. 12, B1262](https://www.orientalmotor.com/products/pdfs/2023-2024/524B_PKP_Series.pdf#page=12) gives R = 15 ±1. Hold the listed 47 body length fixed. The [package drawing, Fig. 42](https://www.infineon.com/assets/row/public/documents/30/49/infineon-as5600-datasheet-en.pdf#page=37) gives A ≤1.75. The low case 1.35 combines minima A1 = 0.10 and A2 = 1.25. The test seats the leads directly on the PCB and uses a 4.90 × 6.00 rectangular envelope including lead span. The actual footprint, solder, other components and wiring need layout checks.

| Inputs varied at S = 5, B = 0 | Smallest gap | Largest gap |
| --- | ---: | ---: |
| R only, CAD magnet and 1.50 chip | 1.00 | 3.00 |
| R and T | 0.95 | 3.05 |
| R, T and bare package height | 0.70 | 3.20 |

The eight corners span the full width of the typical interval. Only S = 4.80 puts them all inside, with zero margin. At S = 4.30 the longest case touches. Adding 0.10 of bond gives 0.10 interference.

## A radial counterexample

Keep the shaft and mount fixed. Use R = 15, S = 4 and the nominal chip and disc. Shift the rear housing +0.09 along X, the cap a further +0.09 and the PCB another +0.09. The [mount boss and cap spigot](../app/actuator/housing.blood) each have 0.10 radial room in the printed housing bore. The Ø3.2 PCB holes give 0.10 around the M3 shanks. The seats still touch and all six housing, four cap and four board screws fit. A further 0.02 PCB shift fouls all four shanks.

The axial gap remains **1.00** while the package centre is **0.27 off-axis**, exceeding 0.25 before chip placement error. This checks those joints only. The [motor corner conflict](motor-trial.md) remains. Verify alignment to the turning axis after tightening and over a full turn. Include magnet eccentricity, shaft motion, flat support, package placement and the actual magnet diameter.

## Field at the die

[Fig. 11](https://www.infineon.com/assets/row/public/documents/30/49/infineon-as5600-datasheet-en.pdf#page=10) specifies 30–90 mT for the perpendicular field amplitude at the die. The [Hall elements](https://www.infineon.com/assets/row/public/documents/30/49/infineon-as5600-datasheet-en.pdf#page=36) lie on a circle of radius 1. The 8 mT detection level cannot establish operating margin. The following distances run **from magnet face to die**, including the depth below the package face.

| Distance | Ideal peak Bz, mT | Above 30, mT | Below 90, mT |
| ---: | ---: | ---: | ---: |
| 1.50 | 51.37 | 21.37 | 38.63 |
| 2.50 | 31.41 | 1.41 | 58.59 |
| 3.00 | 23.94 | −6.06 | 66.06 |

These are sensitivity calculations for a centred, uniformly magnetized nominal disc in free space, with μ₀M = 1.220 T. The test integrates the [cylindrical side surface charge](https://webspace.science.uu.nl/~kuipe103/Publications/JournalOfMagnetism2018.pdf#page=3) over thickness and angle. A separate volume dipole sum agrees within 0.001 mT. At 2.50 with 1.170 T, changing Ø6 × 2.50 to Ø6.10 × 2.45 drops the result from 30.12 to 29.79 mT. Actual margins remain unknown with the motor, nearby steel, tilt, temperature and magnet variation.

## Set one measured pair

Measure the installed magnet face depth P, including its carrier and adhesive. Separately measure the depth of the unextended housing rim and subtract the assembled cap’s projection from rim to package face to get C. For a trial gap G, extend the rear housing by `P + G − C`. Move the rim, cap, posts and board together. Moving just the PCB hits the posts.

In the synthetic example P = 63 + 2.55 + 0.10 = 65.65 and C = 63 − 1.75 = 61.25. Trying the CAD gap G = 1 gives **S = 5.40**, with the cap face 81 behind the mount. For measured ranges, check the full gap interval `[Cmin + Smin − Pmax, Cmax + Smax − Pmin]` against a window verified on that pairing. Include measurement uncertainty, motion under load and thermal drift once.

[Oriental Motor](https://catalog.orientalmotor.com/item/2-phase-bipolar-stepper-motors/shop-pkp-series-2-phase-bipolar-stepper-motors/pkp245d23b2) gives up to 0.075 axial play at 10 N. That test condition supplies no symmetric service tolerance. Confirm magnet retention. Record runout, field, automatic gain and angle error through a turn before choosing a working gap or accepting a unit.
