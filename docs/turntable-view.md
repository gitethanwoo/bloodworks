# Review the R3 turntable

**R3 is on hold. Do not buy or machine.** See the [bearing conflict](turntable-bearing.md) and [release check](turntable.md#check-the-hold). Keep `HOLD.md` and `release.json` with the drawings.

Run `blood run view.main --release -- turntable.show` at the repository root and open the loopback address it prints. A source save rebuilds the model and keeps the current angle. A refused edit leaves the last good model in place.

1. Open **Design Dimensions** and set **Platter rotation** to 90°. The round top looks much the same at any angle. Hide the photo surface and platter or use **Exploded View** to see the drive flat and the three flange screws.
2. Compare the screws with the fixed pattern of four motor screws. Of the 42 R3 parts, the motor shaft, spindle, flange screws, platter and photo surface rotate. The other 35 parts stay fixed. Each bearing is a single envelope.
3. Slide the exploded view open from the underside. The four cover screws come away first. The view separates the grip ring and passive cover, then exposes the harness and controller. Above the housing, the flange screws lift with the deck group and the spacer lies between the bearings.

The animation separates components for identification. The grip ring stays bonded to the cover during service. The flange screws enter the loose spindle and platter from below before the deck is lowered into the bearings. The diagram separates those pieces for review. Follow the [R3 fabrication and commissioning instructions](turntable.md) for actual work, including the two removable alignment tools. Neither tool belongs in the installed 42-part assembly.

## Pose and coordinates

The [local parameter interface](parameters.md) exposes `angle` in `deg` from 0 to 360 in 15° steps. This is an absolute review pose about +Z after the drive takes up its play. A quarter turn takes +X to +Y. The step sets the spacing of review positions only. The speed, control settings, load assumptions and dimensions are unchanged. Setting 0 resets the view. At 360° the geometry is identical to 0°.

The model, drawings and STEP use the R3 machining datum. Z is up, Z0 is the supporting table, the bearing bore defines the axis and the cord exits towards −Y. The packed model declares `y_up=false`. The live viewer converts `(x, y, z)` to `(−x, z, y)` for its Y-up camera. Use the original coordinates for CAD and inspection.

## Place an object on the deck

Drop a library part onto the photo surface. The part stays where you put it, even when the deck is already turned. Changing the angle carries its position and orientation around the bearing axis. For example, a part placed at X30, Y10 mm at 0° moves to X−10, Y30 mm at 90° and turns a quarter revolution. A full turn restores the original placement.

The same rule applies to a part seated on any rotating component and to parts seated on that part. A part mounted on the housing stays fixed. The viewer flags missing or incompatible seats and leaves the affected object at its saved location.

The placement record stores the world point and direction at the time of the drop. `turn_deg` records that angle in degrees, including for undo and redo. Older records and `--with` entries that omit it use 0°. Added objects are for visual review. The R3 load and clearance checks do not include them.

## Export a pose

```sh
blood run turntable.show.main --release -- --params
blood run turntable.show.main --release -- target/quarter.model --set angle=90
blood run turntable.show.main --release -- target/quarter.step --step --set angle=90
blood run turntable.show.main --release -- target/shaft.step --step --part "Motor shaft" --set angle=90
blood run turntable.show.main --release -- target/quarter-pages --pages --set angle=90
```

The pages folder contains `index.html`, the posed `product-turntable.step`, the PDF print set and individual sheets. The 42 components occupy 29 rows. The two guides use the same design, and the two bearings share a purchase specification. A part sheet represents one copy. Use `--part` with the exact instance name for a specific placement. The assembly sheet fits 30 rows including library additions.

At zero rotation, each named part matches the [standalone export](turntable.md). The assembly file lists parts in viewer order. To compare a clean model with the checked build, run

```sh
blood run turntable.main --release -- target/r3 --no-pictures
blood run turntable.show.main --release -- target/review.step --step
./target/bw compare target/r3/turntable.step target/review.step
```

The live review omits the full design checks. Use `turntable.main` for the checked shop bundle, parts list, setup, tool drawings and `fabrication.md`. The harness bodies show allocated space, and physical qualification remains open.
