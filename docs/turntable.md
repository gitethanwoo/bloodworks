# Tabletop turntable for product photography

A 170 mm platter carries a 169 mm replaceable matte white surface. The complete unit measures 170 × 170 × 63 mm, leaving 5 mm per side on a 180 mm square. A low-voltage cord exits at the back. The switch is on the cord so starting the drive does not disturb the setup. The cord, inline switch and external 12 V supply are outside the footprint. Centre a stable product weighing up to 500 g and allow the two-second ramp to finish before shooting.

## Make the files

Run these commands from the workspace root.

```sh
blood run turntable.main --release -- target/turntable-out
./target/bw inspect target/turntable-out/turntable.step
./target/bw verify target/turntable-out/turntable.step
blood test --release -k turntable
```

The program writes the coloured 28-body STEP assembly, eight custom STEP parts in assembly coordinates, a parts list, controller setup, reports in text and JSON, and three PNG views. Append `--no-pictures` to omit the views. Use a fresh output directory. Failed checks stop the STEP export and leave any older STEP files untouched.

## Make and assemble

Lengths are in mm. Z zero is the tabletop. The [motor drawing](https://files.omc-stepperonline.com/17HS08-1004S_Full_Datasheet.pdf) and [controller drawing](https://www.pololu.com/file/0J1713/tic-36v4-usb-multi-interface-high-power-stepper-motor-controller-dimensions.pdf) define the bought parts. Their internals, the board components and the shields of the bearings are simplified. The harness, strain relief, adhesive and retaining compound are in the build instructions. Allow slack to remove the cover.

| Part | Shop notes |
| --- | --- |
| Housing | Turn 6061-T6 from both ends. Finish the Ø21.02 bearing bore coaxially with the Ø22.08 motor pilot. Drill the radial Ø8 cord passage and four motor clearance holes. Tap four M3 holes from below, 7 deep on Ø144. |
| Cover | Turn to Ø152 × 4. Countersink the four Ø144 circle holes from below. Tap M2 from above at (−13.95, 32.50) and (16.55, 54.20), 3.2 deep. |
| Spindle | Turn steel with Ø11.98 journal, Ø14 thrust shoulder and Ø64 × 4 flange. Wire-cut the through D socket, nominal Ø5.16 with the flat 2.06 from centre. Match the measured motor flat with 0.06 clearance. Confirm free axial insertion before bonding. |
| Platter | Turn 6061-T6 to Ø170 × 6. Tap three M3 holes on Ø52 from below with 4.6 deep flat bottoms. Keep the upper face flat and uninterrupted. |
| Outer spacer | Turn steel to Ø20.9 outside and Ø19 inside, 5 long. Face both ends parallel. |
| Foot, sleeve and skin | Cut the silicone foot ring Ø132/112 × 2, the rubber cord sleeve Ø7.9/4.5 × 14 and the matte white PVC disc Ø169 × 1 including adhesive. |

Threaded holes show plain screw envelopes at major diameter plus 0.02 to keep solid shanks clear of the facets. Use the specified **threads** on the shop parts. For M3 × 0.5 use a 2.5 tap drill and for M2 × 0.4 use 1.6. Mill blind thread bottoms to depth and thread mill or bottom tap. Mask precision fits before finishing.

1. Insert the 17HS08-1004S from below. Fit the four M3 × 6 cap screws from above. Each enters the motor by 2. Centre the motor shaft to the bearing bore before tightening.
2. Seat a shielded 61801 bearing, the steel outer spacer and the second 61801 from above. Seat only the outer races against the spacer. Check actual fits before applying a suitable close-fit retaining compound. Keep compound out of the bearings.
3. Bolt the flange to the platter with three M3 × 8 cap screws from below. Align the D flat and lower this unit through the two inner races until the shoulder rests on the upper inner race. Retain the journal in the inner races without axial preload. Confirm the drive shaft slides in without supporting the deck. Allow the compound to cure before running.
4. Fasten the controller to the cover on two insulating spacers with M2 × 8 screws. Bond the sleeve and secure the lead inside. Follow `setup.txt` with power disconnected for wiring. Configure over USB before closing with four M3 × 10 flat screws. Fit the self-adhesive foot ring and photo surface.

## Timing and load

The [Tic 36v4](https://www.pololu.com/product/3140/specs) uses a [3 MHz step timer with integer intervals](https://www.pololu.com/docs/0j71/all). Use 1/32 step, 200 full steps per turn and a speed setting of 1,066,666 microsteps per 10,000 s. The controller truncates the interval to 28,125 ticks. Exactly 6,400 intervals make 60 seconds at nominal clock speed. Use one direction and allow the D flat to engage. CAD gives 2.36° of take-up in either direction from centre.

The 512 g rotating assembly and a 500 g rim load put 9.93 N on the upper bearing. A 417 N mm overturning moment gives 41.7 N radial reaction per bearing over 10 mm spacing. The [SKF catalogue](https://cdn.skfmediahub.skf.com/api/public/0901d1968097689a/pdf_preview_medium/0901d1968097689a_pdf_preview_medium.pdf#page=268) gives a 915 N basic static rating for the 61801-2Z. The report compares that rating with the summed loads plus a 30 N lateral allowance for drive forces. A 15 mm strip clamped at the hub estimates 0.013 mm rim deflection. This estimate omits joint compliance and local contact stress.

The drive budget allows 10 N mm breakaway torque, 3.64 N mm for a 0.5° slope, and 0.27 N mm for acceleration. Confirm at least 30 N mm **running** torque at the selected current. The motor data sheet specifies holding torque. The model assumes a nominal clock, a level support, no missed steps and a product fully within the platter radius.

## Verification and limits

The checks read back STEP, measure the footprint, check 378 pairs at rest and a continuous load path through eight seated interfaces, and sweep 147 moving pairs through 360°. The upper bearing is one solid in CAD. Its contact with the spindle represents the rotating inner race. The sweep checks the faceted model after drive take-up.

The CLI checks the whole model for solid, wall and interference faults. For three-axis milling of the four metal parts suitable for that check, use the following command. A 6 mm end mill cannot make the D socket. The spindle requires the wire-cut operation above.

```sh
./target/bw verify target/turntable-out/turntable.step --process cnc \
  --make Housing --make Cover --make Platter --make 'Outer spacer' \
  --setup +z --setup -z --setup -y --tolerance 0.002
```

Before use, measure breakaway torque, confirm bearing retention and runout, then time ten steady revolutions with 500 g centred. They should take 600 s. Check again with an eccentric test load, watch for vibration or slip and confirm temperatures with the cover fitted. These physical tests remain open.

## Reproduction notes

The first full gate passed all 1,040 tests, including nine for this design. Two exports gave byte-identical STEP assemblies, part files and JSON reports. The work through that gate took about 14 minutes and 80 tool calls, counting command execution, result collection, data-sheet lookup and image review. The brief supplied the load, period and footprint. There was no further human input.

The catalogue had no motor or turntable entry. The bought components use manufacturer drawings. Initial builds caught an unfinished motor method, ambiguous error handling, an unnecessary error operator and a borrowed constant. The first CLI wall check flagged 0.5 mm vinyl. The final design uses a 1 mm sheet. A milling check flagged the housing lip and D socket. The lip became a continuous taper and the socket remains a wire-cut feature. The controller timer calculation led to the choice of 1/32 microstepping.
