# Tabletop turntable for product photography

> **R3 HOLD. Do not purchase parts or machine this design.** Both shoulders fall outside the [SKF 61801-2Z abutment limits](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268). The drawings, parts list, inspection worksheets and assembly procedures are for review only. See the [bearing review](turntable-bearing.md).

A 170 mm platter carries a replaceable 166 mm matte white surface on a 12 V direct drive. The rigid unit measures 170 × 170 × 63 mm. It leaves 5 mm per side on a 180 mm square. The flexible cable, inline switch and external adapter need space behind it. The target is one steady turn per minute with a centred product up to 500 g, allowing six seconds for engagement and acceleration.

## Check the hold

```sh
blood build turntable.main --release -o target/turntable
target/turntable --release-check
```

The binary writes one JSON object to stdout and exits **3** for HOLD. R3 has no release path. Both `purchase_allowed` and `machining_allowed` are false. Stop on a missing or invalid response, a command error or any nonzero exit. A successful review export returns 0 when the model checks pass. A successful inspection returns 0 for complete, in-range measurements. Neither authorizes work. A separate `release.json` with the same decision accompanies each packet. Keep it and `HOLD.md` with any detached drawings or STEP files.

| R3 interface | Finished diameter, mm | Reference diameter, mm | Required nominal minimum, mm | Required nominal maximum, mm |
| --- | --- | --- | --- | --- |
| Spindle thrust shoulder | 13.88–13.92 | SKF da 14.00–14.70 | 14.020 | 13.955 |
| Housing relief | 19.08–19.12 | SKF Da ≤19.00 | 19.050 | 18.980 |
| Outer spacer bore | 19.12–19.16 | Da by analogy only | 19.125 | 18.980 |

Each minimum exceeds its maximum. The calculation keeps the ±0.02 mm diameter tolerances, the 0.10 mm shield clearance and 0.50 mm contact width. It includes radial shifts up to 0.0125 mm at the spindle, 0.015 mm at the housing and 0.0525 mm at the spacer. The spacer needs separate supplier guidance. The two direct SKF conflicts suffice to stop purchase and machining. No adjustment of these diameters alone resolves the conflict with the R3 ring faces. A new design review needs verified uninterrupted face extents, abutment limits, fits and measured support.

## Export and check

Use the [turntable viewer](turntable-view.md) to inspect the harness and rotate the drive. The [temporary alignment tools](turntable-tools.md) have separate drawings and inspection records. They are removed before normal operation.

Use a fresh output directory. The command below creates the complete illustrated bundle in one run. The built program embeds its instructions and can run without the source tree.

```sh
blood run turntable.main --release -- target/reconciled
./target/bw verify target/reconciled/turntable.step --all
./target/bw verify target/reconciled/setting-sleeve.step
./target/bw verify target/reconciled/setting-mandrel.step
blood test --release -k turntable
```

| Export | Use |
| --- | --- |
| `HOLD.md` and `release.json` | Purchase and machining hold with tolerance checks and the SKF source. |
| `fabrication.md` and `setup.txt` | Reference mounting, wiring, start-up and first article procedures. |
| `turntable.step`, `parts/`, `setting-sleeve.step`, `setting-mandrel.step` | Named, coloured 42-body assembly, 11 custom part designs in assembly coordinates and two removable alignment tools. Two wire guides share one file. |
| `bom.csv` | Assembly rows, shop filenames and additional supplies, each marked HOLD in column four. The motor includes its shaft. Wire bundles and terminations show the space to reserve. |
| `drive.png` and `wiring.png` | Detail of the bearing stack and an oriented underside view with the cover off. |
| `turntable.png`, `section.png` and `exploded.png` | Exterior, cutaway and component identification. |
| `report.txt` and `report.json` | Results of STEP readback, geometry, motion, fits, wire routing and load calculations. |

Append `--no-pictures` to omit the five views. A failed design check stops the STEP export and leaves any older STEP files untouched. The [shop sheet](../app/turntable/shop.blood) incorporates the [drive instructions](../app/turntable/drive_notes.blood) and [wiring and commissioning instructions](../app/turntable/harness_notes.blood). The [electrical setup](../app/turntable/controls.blood) gives the phase colours, pin assignments, speed, current and switch circuit.

## Changes after the handoff review

- **Alignment.** The original nominal radial clearances of 0.01 + 0.01 + 0.04 mm consumed all 0.06 mm at the flat. The revised pilot allows adjustment. Centre with the removable sleeve, tighten, then measure the shaft to the bearing axis through a full turn. Require ≤0.030 mm including runout at both engagement ends. The matched flat has 0.160 mm nominal clearance. At all 32 corners of the tolerance calculation the largest displacement is 0.108 mm, leaving 0.037 mm after profile and measurement allowances. The circular bore retains 0.067 mm. A test demonstrates interference if the loose pilot alone locates the motor.
- **Bearings and deck.** The steel spindle now registers inside the platter. Measure the bearing fits, ring abutments and actual shield clearance before retaining. The report checks the proposed incoming limits. Mark both flats before covering them, dry-fit the complete stack and indicate the deck before and after cure. The smaller skin allows 1.5 mm nominal margin inside the bevel. Moving the cover screws to Ø142 leaves 1.44 mm nominal land. Worst specified margins are 0.80 and 1.045 mm respectively.
- **Harness.** The controller, bolted jacket clamp and two guides attach to the fixed housing. The cover is passive. With the sleeve down in the underside view, the controller is at the top and +X is on the left. The supply pair goes around −X, the switch pair around +X. Each rounded route and an alternative shorter path clear the other 41 bodies. The pairs have 6.04 mm of reserve each and the phase leads 2.60 mm. These are geometric length differences. Check actual leads, terminal fan-out, strain relief, solder clearance and minimum bend radii during assembly.

## Limits of the checks

Bloodworks checks 861 static pairs, eight load-path seats, insertion of both alignment tools and the spindle, cover removal and 245 moving pairs through 360°. Each bearing is a single CAD solid. Shoulder contact represents the upper rotating inner race. CAD gives 13.30° total drive play at nominal dimensions. Use one direction and wait through take-up. The [motor drawing](https://files.omc-stepperonline.com/17HS08-1004S_Full_Datasheet.pdf) and [controller drawing](https://www.pololu.com/file/0J1713/tic-36v4-usb-multi-interface-high-power-stepper-motor-controller-dimensions.pdf) inform simplified component envelopes.

For an additional three-axis access screen on four metal parts, use the command below. A 6 mm cutter check leaves the specialist operations open. Plan separately for small drilling, countersinking, thread milling, grinding, precision fits and wire-cutting the D socket.

```sh
./target/bw verify target/reconciled/turntable.step --process cnc \
  --make Housing --make Cover --make Platter --make 'Outer spacer' \
  --setup +z --setup -z --setup -y --tolerance 0.002
```

The [Tic 36v4 timer](https://www.pololu.com/docs/0j71/all) at nominal 3 MHz gives 28,125 ticks per pulse for a command of 1,066,666 microsteps per 10,000 s. At 1/32 step and 200 full steps per revolution, 6,400 pulses take exactly 60 s assuming no lost steps.

The 524 g rotor plus a 500 g rim load gives 10.04 N axial and 41.69 N radial reaction per bearing for 10 mm spacing. The comparison with the [SKF 61801-2Z static rating](https://cdn.skfmediahub.skf.com/api/public/0901d1968097689a/pdf_preview_medium/0901d1968097689a_pdf_preview_medium.pdf#page=268) includes a 30 N drive allowance. A clamped 15 mm strip estimates 0.013 mm rim deflection, excluding joint compliance and contact deformation. The 13.91 N mm torque estimate assumes 10 N mm mechanical drag, a 0.5° slope and a two-second ramp. Verify ≥30 N mm running torque at the selected current.

**Physical qualification remains open.** Inspect the purchased parts and dry build, test breakaway torque, check jacket grip and electrical isolation, then measure runout, timing, vibration and temperature with the cover fitted. The proposed timing test is ten steady turns in 600 ±3 s with 500 g centred and again at 60 mm offset. Follow the acceptance limits in `fabrication.md`.

## Initial independent trial

The first full gate passed all 1,040 tests, including nine for this design. Two exports gave byte-identical STEP assemblies, part files and JSON reports. The work through that gate took about 14 minutes and 80 tool calls, counting command execution, result collection, data-sheet lookup and image review. The brief supplied the load, period and footprint. There was no further human input.

The catalogue had no motor or turntable entry. The bought components use manufacturer drawings. Initial builds caught an unfinished motor method, ambiguous error handling, an unnecessary error operator and a borrowed constant. The first CLI wall check flagged 0.5 mm vinyl. The final design uses a 1 mm sheet. A milling check flagged the housing lip and D socket. The lip became a continuous taper and the socket remains a wire-cut feature. The controller timer calculation led to the choice of 1/32 microstepping.

## Revision record

A separate review of the initial export identified the alignment, wire routing and machining issues above. No additional human measurements or hardware were available. The follow-up through two matching illustrated exports took about 16 minutes and 60 tool calls, counting shell runs, result collection and image review. The trial files remained separate. Two new test definitions initially used an unsupported argument label and string addition. Positional arguments and interpolation fixed both. All 14 focused tests passed, including deliberate interference, late insertion of the setting tool, direct wiring through the motor, reduced wire reserve and encroaching bearing shields. The revised export passed 116 checks and the assembly and sleeve passed STEP verification. Shop acceptance remains conditional on the stated tolerances and bench tests.

## R3 bearing inspection

A second review found that R2 had counted 0.10 mm of the outer chamfer as flat bearing face. R3 checks both annular lands at each end of both bearings after STEP readback. Each outer face must cover radii 9.40–10.20 mm and each inner face 6.30–7.10 mm. With the specified fits the minimum calculated outer supports are 0.6250 mm on the housing and 0.5675 mm on the spacer. Check the purchased parts against these selection limits before cutting metal. The assembly STEP remains identical to R2.

The temporary mandrel now has its own STEP drawing and an explicit Ø11.980 ±0.005 mm fit. Select for 0.010–0.025 mm diametral clearance in both measured bores. Verify free insertion and withdrawal before applying retainer. The motor shaft is recessed under the setting sleeve. Withdraw the sleeve, index the shaft by hand and refit at each quarter turn. Measure runout with the sleeve removed.

This correction took about three minutes and 20 tool calls through the illustrated export. No new human measurements were supplied. A reserved word initially prevented the new check from compiling. Renaming the local variable resolved it. All 16 focused tests passed, including rejection of a 10.30 mm outer face requirement, excess bearing chamfer and the 12.030 mm mandrel allowed by the former general tolerance. R3 produced 130 passing findings. R2 remains separate for comparison.
