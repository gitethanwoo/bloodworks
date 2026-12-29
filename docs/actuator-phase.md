# Can two planets share one sun phase?

On the default actuator the four scalar mesh limits pass. Their combined
worst-case estimate is 29.8 arcmin of output lost motion. At one allowed
fixed placement, however, even the first two planets of the second stage
require **disjoint** sun orientations. Mesh checks alone cannot certify
simultaneous fit, reversal of the whole assembly or readiness to build.

```sh
blood build --release actuator.main -o target/actuator
target/actuator target/phase --calculation
target/actuator target/phase-quick --quick
```

The CLI and `report.txt` show the advisory. `report.json` records it under
`phase_screen` for calculation, quick and full runs and for relevant
`--only` selections. The field `pairwise_lost_motion_arcmin` is null when
neither calculation nor tolerances produced an estimate.
A successful goal copies the selected design's
diagnostic to `search.json` and `search.txt`. An absent field means there
is no diagnostic, as in old files or a search without a winner. The screen
does not affect findings, exit status, candidate selection or `met`.

## Fixed placement and result

Use the stage's actual spur gear profiles with 0.015 mm more pitch
thickness on each tooth, including the ring. Hold the carrier and centred
ring at zero degrees. Place the sun centre 0.0149 mm toward 60°. From
their nominal positions at 0° and 120°, move pins 1 and 2 tangentially by
−0.0149 and +0.0149 mm. Keep each bush centred. Each offset is inside
the 0.015 mm placement allowance. The allowances are estimates for good
workmanship. A physical unit would need measurement.

Phase is rotation from a sun tooth on +X times the sun pitch radius,
modulo the circular pitch (π times the module). The default module is
0.8 mm. Each row bounds the necessary phase on that same circle.

| Pin | Lower bound (pitch mm) | Upper bound (pitch mm) |
| --- | ---: | ---: |
| 1 | −0.075977 | −0.009822 |
| 2 | +0.009822 | +0.075977 |

The smaller upper bound minus the larger lower bound is −0.019644 mm.
This is a phase separation, distinct from normal penetration depth or
output travel. Compare the [independent gear witness](gear-witness.md).
Recentring, ring float, bush motion or elastic deformation
can change the result. A fixed-placement conflict does not predict that
every assembly jams.

## What the screen proves

The shared gear routine uses the solid generator's ideal involute and
its fillet and tip limits. At each pin, three points strictly inside the
ring exclude open intervals of planet rotation. The screen retains one
connected exclusion containing half a pitch. Its complement about zero
contains all possible planet phases. Discarding other exclusions can
only enlarge this set.

Four points inside the planet for **every** remaining phase then exclude
sun rotations by the same construction. For the flank points, the
available tooth half-width is reduced by half the remaining planet
interval. All probes stay at least 0.0001 mm inside the radial limits
and inset from flank edges by 0.0001 pitch mm. The calculation follows
ideal transverse profiles at one carrier angle. It makes no claim about
rounded roots, load sharing or other carrier positions.

* `disjoint` means no common phase at this placement. Adding the third
  planet cannot restore compatibility.
* `unresolved` means the necessary intervals overlap or touch. They do
  not prove fit. With `--set second_backlash=0.10` the overlap is
  +0.050576 mm and other calculation checks still fail.
* `unsupported` supplies no interval result. The screen needs three
  equally spaced pins, sun and ring counts divisible by three, an even
  planet count divisible by three, and usable involute samples. For
  example, `--set ratio=32` gives an odd planet count.

Run `blood test --release -k "sun phase"` for the controls, including the
actual flank surfaces, touching intervals and output records.
