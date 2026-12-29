# Can the matched planets share 15 N·m?

**The proposed tolerances do not establish the assumed 1.3 times average
load on the busiest planet.** In one elastic model the second-stage
pins carry 628.12, 25.71 and 127.42 N. The busiest carries **2.412
times average**. Three of the existing safety factors fall below 2.5.
The same model predicts enough tilt to question its own assumption
of loading across the full tooth face. Keep the build on hold.

This is a calculated counterexample to inferring load sharing from
[unloaded fit](matched-gears.md). It uses the matched 8/12 mm widths,
nominal tooth profiles and one output position. The ring is restrained
at its neutral position. The load is steady torque only. The separate
200 N side load, friction, shock, wear and any loaded backlash test
remain outside this calculation.

## What crosses the existing limits

The [actuator calculation](../app/actuator/calculation.blood) uses
1.3 times mean pin force and includes 95% efficiency per stage when
sizing tooth loads. The [test](../app/actuator/planet_limits_tests.blood)
first checks that the existing second-stage calculation passes. It then
uses lossless torque balance, so it applies **no efficiency penalty**
to the alternative tooth force.

| Quantity | Existing design input | Loaded example | Factor in example |
|---|---:|---:|---:|
| Force normal to a second-stage flank | 189.62 N | 334.22 N | |
| Planet root by Lewis, alternating | 200 MPa endurance | 86.66 MPa | **2.308** |
| Planet bush | 20 MPa pressure | 8.443 MPa | **2.369** |
| Small 625 bearing | 380 N static | 199.56 N | **1.904** |
| Hertz pressure at the sun pitch point | 1,500 MPa | 902.75 MPa | 2.761 on load |
| Pin bending yield | 1,000 MPa | 189.57 MPa | 5.275 |

The Lewis and bush screens reach their limits at pin forces of 579.84
and 595.20 N. The production estimate is 338.54 N. Material limits
and bearing ratings here are the project's assumptions. The Hertz
entry retains the project's pitch-point formula. No component rating
or fatigue life has been verified.

## A fixed set of holes

Put the output one ring tooth clockwise from zero, −360°/84. Start
each stage's three stations at +X in its carrier, 120° apart. The
installed bush clearance is 0.005 mm radial. Use the following signed
tangential offsets in mm, positive counterclockwise.

| Stage | Pin 1 | Pin 2 | Pin 3 |
|---|---:|---:|---:|
| First | −0.00390 | +0.00390 | +0.00390 |
| Second | −0.00390 | +0.00385 | +0.00255 |

For offset x, reach d = 19.2 and clearance b, locate the pin at radius
√(d² + b²) and angle x/d from its station. All six true pin centre
errors are under 0.004. A planet seated forward on its pin then has
radius d and angle β = x/d + atan(b/d). The examples were selected
to test uneven loading. They do not estimate how often it happens.

With both axes centred, transfer starts when the common tangential
advance at the carrier reaches

    gap = d β + (sun play + ring play) / 4.

The two mesh half-plays add as the planet's spin cancels. Divide by
two because advancing the pin by one mm takes one mm at **each**
mesh. For the second stage the gaps are 0.03110, 0.03885 and 0.03755 mm.
With centres held, pin 1 takes load first, pin 3 joins at 11.18 N·m
and pin 2 would join at 15.69 N·m. Allowing transverse movement changes
that order's thresholds. In the balanced case all three carry at 15.

## Elastic and static checks

The [contact calculation](../app/actuator/planet_contact_tests.blood)
locates flanks on the actual involutes at take-up and checks both sides
of each mesh. Base pitch separates adjacent contacts. At this position
two tooth pairs share each active first-stage mesh. One pair carries
each second-stage mesh. Hold the contact normals and local stiffnesses
fixed in the subsequent small-displacement calculation.

For pin force P, both mesh normals have magnitude P/(2 cos 20°).
Their radial components cancel and their torques on a planet balance.
The [pin and tooth model](../app/actuator/planet_flex_tests.blood)
integrates bending, axial compression and shear on each generated
tooth chord. Under unit normal load, bending moment at section x is
base radius minus x times the transverse force component. Add the two
teeth's flexibilities, putting simultaneous pairs in parallel. For the
Ø6 pin use the 6.4 mm cantilever arm to mid-face in stage two.

    C = L³/(3EI) + L/(0.9GA) + (C_sun_mesh + C_ring_mesh)/(4 cos² 20°)

The pin contributes 6.668 nm/N bending and 3.174 nm/N shear. Teeth
add about 1.23 nm/N. Rectangular tooth sections use shear coefficient
5/6. The controls recover a prismatic beam and compare 32, 64 and
128 sections. At fixed centres a path carries max(0, advance − gap)/C.
Translations of the sun or ring relative to the carrier add their
projection on the driving normal divided by 2 cos 20° to the advance.

The [two-stage check](../app/actuator/planet_balance_tests.blood)
holds the 625 centre radially and allows rotation without a bearing
couple. Only first-stage pin 1 carries its stage's 1.875 N·m at
97.656 N. Its two neighbours retain positive slack. The axial load
planes are at 6.4 and 25.2 mm and the bearing centre at 34.4 mm.
Transverse moment balance on the bonded carrier and second sun
therefore requires a 297.21 N sun resultant opposing the first pin.
The bearing takes the difference. The three second-stage forces
must provide this vector and the 15 N·m output torque. Solving the
three closure equations gives the sun rotation and both transverse
displacements. The tests check each loaded spin, the assumed inactive
contacts, both torques and transverse moment to 10⁻⁷ N·mm.

A rigid shaft and a [stepped steel beam](../app/actuator/planet_shaft_tests.blood)
both admit that split. The beam uses the solid sun core, neck and
journal with a rigid first carrier. Unit-load strain energy and direct
integration agree. The shaft bows 0.002638 mm from the line joining
the two reaction planes. With the same pin locations, second-sun
mid-face displacement is 0.001257 mm. First-stage movement is 0.003827
mm with the rigid shaft and 0.004202 with the beam. Both remain within
0.005 mm at the mesh planes. Holding the ring this way requires force
(−22.37, 345.78) N and moment (−7071.55, −744.72, 14765.63) N·mm
about the axis at Z = 2 mm. Actual groove and housing reactions
capable of this restraint have yet to be shown.

## Two limits of the model

**Tilt.** Pin travel at mid-face is 0.004188 mm in bending and
0.006182 mm including shear. If a planet follows the pin slope of
0.000982 rad, one face edge moves 0.005890 mm in pitch phase relative
to the middle. Including sun slope gives 0.005317–0.006752 mm,
straddling the unloaded 0.006 mm bound. The bound cannot guarantee
loaded clearance. Mean normal approach of 0.000664–0.000790 mm
is much smaller than the predicted edge movement. Compression-only
strips with the same stiffness and frozen tilt would carry over only
4.16–4.77 mm of 12, shifting the force centroid by 4.41–4.61 mm.
This sensitivity would change the arm and may redistribute every
force. A coupled face, pin and bush contact solve remains necessary.

**Missing flexibility.** A [separate onset case](../app/actuator/planet_onset_tests.blood)
opposes ±0.00399 mm pin offsets with the leading planet 0.004 mm
thicker and both others 0.004 thinner, within the trial limits. Its
0.01198 mm gap difference keeps both followers off until 20.78 N·m
with fixed axes. That one-pin extreme needs at least 1,090 N·mm of
extra support couple in the two-stage model. It is excluded from the
balanced example above. At the 1.3 limit all paths must engage, and
the leading pin can exceed the mean follower load by only 117.19 N.
The model absorbs 0.001296 mm of gap difference at that split.
Even moving sun and ring by 0.005 mm each in the most favourable
directions can remove at most 0.007981 mm. The remaining difference
requires at least another 23.06 nm/N in series on every path if that
addition is uniform, or 91.17 nm/N with fixed centres.

Measure installed pin patterns, loaded shaft and ring motion, tooth
bearing across the width and individual planet reactions over a full
turn in both directions. The missing bush, bearing, plate, rim and
local contact stiffnesses could change the result.

```sh
BLOOD_THREADS=1 nice -n 14 blood test --release --timeout 10 \
  --show-output -k "planet loading" app/actuator
```
