# Desk fan mechanical review

**Powered build on hold.** The 31-part example checks a static arrangement, mechanical fits, insertion of rigid parts, rotation, printability, selected loads and balance. It includes two cable envelopes. It has no electrical circuit or front guard. A successful mechanical report leaves those decisions open.

## Check the two leads

Build the fan and challenge the fixed motor stack with a longer motor.

```sh
blood build fan.main --release -o ./target/fan
./target/fan target/desk --no-pictures --fresh
./target/fan target/too-long --set motor_length=25 --no-pictures --fresh
blood test --release -k "fan leads"
```

Open `desk-fan.step` in the assembly frame. Each component file uses its own frame. In particular the head axis becomes (0, −cos 12.5°, sin 12.5°) in the assembly. Compare the two cable ends with the [stand section](../app/fan/stand.blood), then look at the motor foot in the same pose.

| Default interface | Nominal geometry | Check |
| --- | --- | --- |
| Pod to motor | Pod bore Ø7. Motor mounting face at head-local Z70. | The Ø3.6 cable ends on the motor envelope. A supplier must provide a compatible outlet. |
| Grille and stand | Ring opening 5.2. Two Ø5 stand passages. | The bare lead must be smaller than each opening. This screen excludes connectors, bends and insertion motion. |
| Inside the foot | At Z12 the hollow radius is 29 − (12 − 8) = 25. Both cable ends lie at radius 17.8. | Verify the circular caps and room inside the taper, clear of the lid. |
| Outside the stand | The plug lead ends 19.4 mm beyond the Ø91.2 column in this drawing. | Require at least one cable diameter beyond the column, even if the cavity shrinks. This is a short representation of a loose lead. |
| Motor to rotor | The foot starts at Z70 and the bell ends at Z93. | The requested motor length must match the available 23 mm. A 25 mm request fails by 2 mm. A shorter motor leaves a gap and also fails. |

Earlier the motor lead stopped 2 mm before the motor and ended at radius 27.6 inside the stand drilling. A collision check alone allowed both gaps. The [lead check](../app/fan/leads.blood) now inspects the end planes of the actual placed solids. It checks axial alignment and every rim vertex against the declared cable radius. The end positions follow the hollow dimensions when they change.

For a lead of diameter *D* centred at radius *r*, reserve a cylinder of length *D* from each free end back toward the hole. At the top of this space the roof permits radius 23.2 mm. The entire cylinder fits if √((r + D)² + (D/2)²) is smaller than that limit. The default leaves **1.724 mm** radial margin under this conservative test. One diameter is a project screening assumption for visible free ends. It establishes no minimum terminal or bend space. The [negative tests](../app/fan/lead_tests.blood) move the lead back into the drilling, move it off the motor, close the lid against its end and vary the motor and passage sizes.

## Open decisions

1. **Drive and power.** Select the motor and verify foot and bell threads, shaft, torque, heat and speed. The nominal screw protrusions are 3.24 mm for three M3 screws on a 16 mm circle and 3.40 mm for three M2 screws on a 23 mm circle. Place the USB-C connection, driver, speed and power switches, terminations and strain relief. Check cable insertion, bend radius, service access and motion at the pivot with those parts fitted.
2. **Guarding.** The rings cover the rear. At radius 30 mm a straight path from the open mouth reaches the blade sweep about 17.6 mm inside. Determine the access requirements, design the guard and verify the complete assembled product before a powered trial.
3. **Alignment.** The nominal limit of 0.010 mm applies to the free rotor's centre of mass relative to its own axis. The Ø3 shaft in a Ø3.3 hole alone permits 0.15 mm radial movement. In the [assembled alignment test](fan-location.md), a 0.100 mm shift and 0.300° turn still allow all three screws to seat. Specify a centring feature or fixture and measure mounted runout and balance.
4. **Mount.** The smooth studs have no modeled drive and the strap has 0.30 mm clearance to the drum. Specify tightening access and take-up. Measure retention and stability. The model has no magnetic mount.
5. **Performance.** Use the [equal-breeze bench procedure](fan-bench.md) on complete builds. The [FAN-01](fan01.md) reference machine has different geometry and cannot supply readings for this desk fan.
