# Fitting both leads to the PKP trial

**Keep the actuator on hold.** The two Ø4.5 gauges in the [motor stack](motor-stack.md) can pass together, but the forward diamond misses the motor connector. A test copy replaces that diamond with a side window and adds a guide to the encoder ring. The [plug](../app/actuator/lead_path_tests.blood) and [cap closing](../app/actuator/lead_feed_tests.blood) tests change no production parts.

Run `BLOOD_THREADS=1 blood test --release -k "PKP lead"`. Dimensions are in mm. Depth increases rearward from the seated motor face. The ridge faces −X. Use the matched stack with the 5.40 ring and motor at Y = −0.05.

## Why the side needs access

The [Oriental Motor drawing](https://catalog.orientalmotor.com/Asset/dm-pkp24_d_2.jpg) shows the 42 square motor with a rear connector. The trial bounds the fixed pad by 25 wide × 9.7 axial × 3 proud and the extra mated projection by a 23 × 5.9 box out to the reference 6 from the motor side. The latter box overlaps the old shell. Even a single Ø1.38 wire cannot exit straight at the assumed row centre, depth 41.35. The old motor diamond is at 49.80. Check the actual lock, corner shapes and lead positions.

The [product page](https://catalog.orientalmotor.com/item/2-phase-bipolar-stepper-motors/shop-pkp-series-2-phase-bipolar-stepper-motors/pkp245d23b2) lists LC2B06E. The drawing and [PKP operating manual HM-7475-4, January 2026, pp. 11 and 18](https://www.orientalmotor.com/products/pdfs/opmanuals/HM-7475-4E.pdf#page=18) indicate MDF97A-5S-3.5C. The [2024 catalog, p. 12](https://www.orientalmotor.com/products/pdfs/2023-2024/524B_PKP_Series.pdf#page=12) says MDF97-5S-3.5C. Resolve the suffix and measure the mating pair. The four Ø1.38 test wires use the manual’s upper insulation diameter for Model A, at assumed 3.5 pitch with the centre position empty.

## Trial sequence

1. Fit the motor and housing with the motor cable disconnected. The fixed pad clears the 42.5 square relief and round bore. The trial opening is 30 across Y × 16 axial, R3 corners, centred at Y = 0 and depth 42.15. It leaves 5.54 to the nearest encoder diamond tip. Seat the housing screws first.
2. Bring the plug straight in along +X. A 27 × 11.7 rectangular gauge from X = −60 to −24 clears the ten stack bodies and 36 local hardware pieces by over 1.20. The shell cannot slide over that gauge. The leads run straight out to X = −60. [Support the wires independently and handle the connector body](https://www.orientalmotor.com/products/pdfs/opmanuals/HM-7475-4E.pdf#page=7). Verify the grip and lock release tool fit before relying on this access.
3. Seat the keyed ring and its integral guide. On the bench, mount the encoder board with an **unterminated** tail pointing forward. All four board drivers clear the straight tail. A proposed 7 × 6 × 4 edge block locates its root at X = −15.62, Y = 0, depth 69.20. Confirm the actual PCB attachment and strain relief.
4. Fish a leader between the remaining diamond and the open rear. Two straight Ø1 probes reach within 0.061 of each other. Keep the cap 30 back while drawing the free end through. Advance the cap and take up 30 outside. Fit the cap screws, then terminate and support the tail outside. Leave that travel available for withdrawal. The probes establish reach only. Trial the transfer, pull joint, sliding force and insulation wear on a sample.

## What moves during closing

The signal runs from X = −60 at depth 59.30, turns through 90° about X = −21.62 at depth 65.30, then runs axially to the block. A Ø4.50 flexible envelope bears on the R3.75 guide, giving R6 at its centre and 0.45 each side between the flanges. The seated straight leg is 3.90. A required R10 cannot fit this turn within the 9.90 depth change. Verify the selected lead’s allowable bends, straight lengths and assembly strain.

| Tail length from block | Seated | Cap 30 back |
| --- | ---: | ---: |
| To the outside flat | 27.805 | 57.805 |
| To X = −60 | 51.705 | 81.705 |

An 85 tail leaves 3.295 past that handling point at the start. A 60 tail reaches it only after partial closure. This assumes sliding without stretch and excludes any length needed for a grip or termination. The 5.10 square allows a centred round section of up to 4.70 with 0.20 radial room. Ø4.80 loses that reserve and Ø5.20 is blocked.

Every intermediate path to the block is part of the longest path. The test adds the 16 chords’ maximum error to the radius and checks the whole route against the fixed parts. It excludes travelling triangles from the entire region the lead occupies in the cap frame. The motor access gauge stays over 9 away. The guide and block are intended contacts. Measure actual tolerances and recheck the encoder alignment under cable loads. Housing strength, sealing, guide manufacture, cable fixation and service access remain open.
