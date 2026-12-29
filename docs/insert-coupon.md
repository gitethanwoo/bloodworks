# PETG-CF heat-set insert coupon IC1

**Insert purchase and actuator fabrication stay on hold.** The printed actuator calls for a 5.6 mm M4 fixing bore. The CNC Kitchen candidate drawing calls for 5.7 mm. IC1 puts the two bores side by side at the same 10 mm depth. The −0.10 mm difference is a CAD finding. There are no as-built measurements or joint ratings in this package.

## Generate the kit

From the repository root, choose a new directory for each run. The exporter refuses an existing path to protect recorded observations.

```sh
BLOOD_THREADS=2 blood run bw.samples.insert_coupon.main --release -- target/insert-coupon
blood build bw.main -o target/bw
target/bw verify target/insert-coupon/IC1.step --process fdm --json
```

Open **index.html** offline for the two face maps, nominal dimensions and a printable blank worksheet. **IC1.3mf** and **IC1.stl** are alternative meshes of the same part in mm. The 3MF contains geometry only. **IC1.step** carries analytic surfaces. **IC1.json** records each mouth position, candidate, drawing revision and nominal comparison. The two CSV files are blank observation templates with their reference columns filled in.

The [standalone sample](../app/bw/samples/insert_coupon.blood) reads the same [example inserts](../pkg/parts/inserts.blood) as the actuator, plus the [drawing comparisons](../pkg/parts/insert_drawings.blood). It changes only the coupon control cutters. The exporter reads the STEP back, checks for one closed body and checks each pair of circular bore edges against the named site. The mesh tolerance is 0.002 mm. No printer compensation is included. Run the small regression tests with `blood test --release -k "insert coupon"`.

## Orient and identify IC1

Use one physical coupon per run ID. Keep the exported orientation and full scale, with Z up, the flat base at Z = 0 and both M4 holes opening onto the bed. Match the intended printer, PETG-CF batch and conditioning, layer height, perimeters, infill and slicer profile. Record all changes. Check that bed contact, supports or bridging have not obstructed the M4 mouths or blind ends.

With the raised posts facing you, place the clipped corner at the lower left. Read the M3 posts left to right. Flip about the long axis so that the clip is at the upper left. The M4 site nearer the middle is **F4**. The one nearest the right end is **D4**. Keep these IDs even when a print defect makes the openings hard to distinguish.

The envelope is 88 × 14 × 13 mm. The 4 × 4 mm clip marks the virtual X = 0, Y = 0 corner. X runs along the length, Y away from the near edge in the top view. M3 centres are at Y = 7 and M4 centres at Y = 5.55. All bores are straight with zero lead. Dimensions below are nominal mm.

| ID | Actuator part and hole family or control | X | Mouth Z | Bore Ø | Depth | Radial wall | Relief |
|---|---|---:|---:|---:|---:|---:|---:|
| D3 | M3 drawing control at minimum depth | 8 | 9.7 | 4.0 | 6.7 | 1.90 | 1.0 |
| R3 | Front housing, retainer thread | 22 | 10 | 4.0 | 7 | 1.8925 | 1.3 |
| C3 | Rear housing, cap thread | 36 | 11 | 4.0 | 8 | 1.90 | 2.3 |
| B3 | Encoder cap, board thread | 50 | 11 | 4.0 | 8 | 1.90 | 2.3 |
| F4 | Front housing, fixing thread as modeled | 66 | 0 | **5.6** | 10 | 2.75 | 1.9 |
| D4 | M4 drawing bore at fixing depth | 80 | 0 | **5.7** | 10 | 2.70 | 1.9 |

Wall is the least radial distance from the straight bore to the outside. Relief assumes a flush insert and equals bore depth minus nominal insert length. Each hole has **3 mm of solid floor beyond the relief**, an IC1 design choice. The deck closes the bed-facing holes from above. The 4 mm base leaves the B3 post standing 7 mm proud, as on the default cap.

## What the comparison covers

The [supplier evidence](suppliers.md#comparing-the-printed-enclosure-and-actuator-inserts) identifies the drawing on page 2, file v1751444185.

| Unverified candidate | Length | Knurl Ø | Bore Ø | Minimum radial wall | Minimum blind depth |
|---|---:|---:|---:|---:|---:|
| TC-M3x5.7 | 5.7 | 4.6 | 4.0 | 1.6 | 6.7 |
| TC-M4x8.1 | 8.1 | 6.3 | 5.7 | 2.1 | 9.1 |

The bore depths come from the [printed housing cuts](../app/actuator/housing.blood). The [print orientations](../app/actuator/pieces.blood) turn both housings upside down while retaining the encoder cap as drawn. The coupon follows those opening directions. Recheck these references for edited designs.

- **R3** represents the nominal wall beside the default 6808 bearing seat. Its round post radius is the pitch radius 29.9 minus the H7 seat midpoint radius 26.0075. It approximates the wall thickness beside a concave seat with a convex post.
- **C3, B3 and D3** share a 3.9 mm radius, matching the default rear rib and board post. C3 and B3 intentionally repeat one bore geometry under distinct part identities.
- **F4 and D4** use a straight edge 5.55 mm from both axes. This follows the [front fixing offset](../app/actuator/layout.blood) of 6.3 / 2 + 2.1 + 0.3. With the nominal knurl diameter the radial overlap falls from 0.35 to 0.30 mm. The latter sits at the lower edge of the current [modeled overlap check](../app/actuator/fits.blood). Recheck the actual housing before considering any change.

These local shapes omit the housing curvature, nearby cavities and load paths. A nominal match covers drawing dimensions only. The reference supplies no process window, retention strength or installation torque.

## Record one physical trial

1. Mark the run ID on the coupon and enter it in **run.csv** and all six **measurements.csv** rows. Keep the source revision, actual profile, material lot, machine, measurement method and instrument uncertainty with the run. Record any deviation from the intended orientation or scale.
2. Before installation, record the insert lot, actual length and knurl diameter. Measure each opening across X and Y at entry and farther down, recording probe depth from the mouth. Check usable bore depth, wall, floor and exterior spans where accessible. Record obstruction, distortion and first-layer effects. Leave unmeasured fields blank and explain omissions.
3. For any authorized trial, use the actual supplier process. Record the method, settings, time and cooling conditions. After cooling, compare the same exterior spans, record seating offset positive above the face, and note tilt, cracks, bulging or rotation. Record screw engagement only if measured.
4. Keep photographs and review notes keyed to run ID and site. Compare F4 and D4 under the same conditions, with repeat coupons as needed. Resolve the bore discrepancy, verify engagement and test joint strength under the intended loads before changing the design or releasing a purchase.
