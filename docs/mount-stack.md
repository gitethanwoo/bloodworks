# Removable front plate on the printed actuator

**Trial geometry only. Hold fabrication, purchase and load release.** A 5 mm plate and six M4 × 14 socket heads fit all three modeled fronts. The [insert trial](insert-trial.md) found that the PETG-CF bores are Ø5.60, against Ø5.70 for CNC Kitchen TC-M4x8.1. Enlarging them misses the existing fit check. This study keeps both the current bores and the current limits.

Run `BLOOD_THREADS=2 blood test --release -k "actuator mount stack" --show-output`. The [assembly tests](../app/actuator/mount_access_tests.blood) build the finished front housing, installed fasteners and output components using the actuator constructors. The [limit tests](../app/actuator/mount_limits_tests.blood) check shifted holes, screw lengths and obstructions. All results below are calculated in mm. There are no physical trial readings.

## Fixture and datums

Use the housing front as local Z = 0 and the bearing axis as XY origin. The output points toward +Z. Viewed from +Z, front fixing 1 lies on +X. Count counterclockwise in 60° steps. All three drives have **six** front inserts, separate from the housing screws.

| Bearing / housing screws | Planet widths | Front Z in model | Housing screw tips below face |
| --- | --- | ---: | ---: |
| 6807 / 4 | 8 / 8 | 59.10 | 1.90 |
| 6808 / 6 | 6 / 11 | 61.10 | 3.90 |
| 6808 / 6 | 8 / 12 | 63.10 | 5.90 |

The removable ring has Ø86 outside, Ø68 through, parallel faces 5 apart and six straight Ø4.8 through holes on Ø75.90 pitch. No counterbores, washers or locating spigot. The screw heads bear directly on the plate at Z +5. The ring ends inside the Ø87 shell but bridges the nut openings. Its connection to the machine, material, stiffness and contact pressure are open.

## Assembly and removal

1. Finish the housing and fit the internal hardware and bare output first. The installed plate blocks every housing nut's approach. Check that the inserts are flush and the plate seat is flat.
2. With the payload off, lower the plate along −Z over the flange. Locate it from the bearing axis and fixing 1. Measure centring and clocking before and after fastening. Clearance holes alone allow the plate to move too far.
3. Approach the front screws along −Z with a straight 3 mm hex key. The model checks key engagement, a turning envelope and the full insertion path at each site. A key turned 30° from the socket flats stops. The [driver](../app/actuator/order.blood) uses a 60 long blade of radius 1.832 and a Ø16 handle starting about 59 above the screw top. Check the actual holder, hand space and machine obstructions separately.
4. Check clearance over a full turn before considering the driven part. For removal, take the driven part off first, withdraw the six screws, then lift the plate along +Z. The rotational check covers the bare output.

The Ø66.60 flange rim spans Z +0.50 to +8.50. Maximum heads extend to +9.00. A hypothetical Ø69 foot starting at +8.50 intersects a head. A Ø68.2 × 10 foot clears the installed plate by 3.50 and misses the heads, yet traps the plate. A Ø66 × 80 column clears the plate and heads but blocks the driver handle.

## Worst margins

| Measured or calculated pair | Nominal | Limiting site |
| --- | ---: | --- |
| Ring opening to output, radial | 0.70 | Whole rim |
| Maximum head to flange, assembled mesh | 1.0366 | 2, 3, 5, 6 |
| Maximum head to flange, conservative full-turn bound | 1.0319 | 2, 3, 5, 6 |
| Driver to flange, seated mesh | 2.8637 | 1, 4 |
| Shank to hole / minimum head over hole, radial | 0.40 / 0.99 | All six |
| Maximum head to inner / outer edge | 0.34 / 1.44 | All six |
| Tip past flush barrel / tip short of blind floor | 0.90 / 1.00 | All six |

The sweep bounds every triangle of the ten parts from `put_output` by its largest vertex radius and checks the smooth rim. On the stationary side it uses the closest point of each projected triangle, including edge interiors. This covers every rotation about the modeled axis. A circumscribed maximum head gives a slightly smaller mesh bound than the smooth 1.04. Runout, bearing movement, thermal growth and load deflection still consume clearance.

For a plate translated +0.10 in X after +0.15° rotation, give hole 5 an extra +0.10 in plate X. The worst centre error is 0.2903 at 5. Shank clearance falls to 0.1097 and head overlap to 0.6997. A Ø4.5 hole would bind. Edge margins become 0.24 at 1 and 1.34 at 4. The rim keeps 0.60. Increasing the local drill miss to +0.30 blocks only screw 5 by 0.0885 radially. Separately, a +0.37 X translation alone lets screw 1 pass but overhangs the opening by 0.03 at maximum head size.

For actual centre error `e`, calculate shank gap as `(hole_min − shank_max) / 2 − e` and head overlap as `(head_min − hole_max) / 2 − e`, using diameters. Subtract the maximum head radius from the distance between each screw axis and the nearer plate edge. These projected distances do not establish bearing area under a chamfered head.

## Under-head length

The [reviewed Holo-Krome rows](suppliers.md) give M4 × 0.7, class 12.9, head Ø6.78–7.22, maximum height 4 and minimum socket depth 2. The geometric trial asks the smooth shank to reach the far end of the insert and stay clear of the blind floor. It assigns no minimum usable thread length.

For each fixing record the stack `T` under the head, deepest barrel end `B` and shallowest unobstructed floor `D`. Measure both depths from the housing face, counting any recess in `B`. Over all six sites take the largest `Tmax + B` and smallest `Tmin + D`. The entire actual bolt length range must fit between those bounds, **including the lower bound and excluding the upper**. An empty interval, a proud insert or missing extremes leave the stack unresolved.

- With `T = 5`, `B = 8.1` and `D = 10` the interval is **[13.10, 15.00)**. Only SKU 76066 (M4 × 14) in the reviewed table fits. For exactly 14, the equivalent stack range is **(4.00, 5.90]**. A 12 falls short, a 15 touches the floor and a 16 intrudes 1.00 into it.
- One hypothetical trial uses `T = 4.9–5.1`, `B = 8.2` and `D = 9.9`. The interval is [13.30, 14.80). A 13.9–14.1 bolt retains 0.60 reach beyond the barrel and 0.70 to the floor at opposite extremes. These are sensitivity inputs. The supplier minimum blind depth of 9.1 would lower the upper bound to 14.00 and fail this trial.
- A Ø9 × 0.8 washer leaves 0.15 radial flange clearance, overhangs the ring opening by 0.55 and reduces nominal reach beyond the barrel to 0.10. Exclude it from the direct-stack trial.

## Blank trial record

Record drive, widths, build and plate IDs, insert and screw lots, tool, gauges, uncertainty, date and operator. Enter measured ranges in mm. Identify the smallest margin and its fixing for every column. Record plate translation, clocking, runout, minimum rotating gap and its angle separately. Leave unmeasured values open.

| Fixing / XY | T range | B / D | Bolt range | Reach / floor margins | Centre error / shank gap | Head overlap / edge | Tool gap / obstruction |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · 37.950, 0 | | | | | | | |
| 2 · 18.975, 32.866 | | | | | | | |
| 3 · −18.975, 32.866 | | | | | | | |
| 4 · −37.950, 0 | | | | | | | |
| 5 · −18.975, −32.866 | | | | | | | |
| 6 · 18.975, −32.866 | | | | | | | |
| Worst margin and site | | | | | | | |

Before selecting hardware, resolve the Ø6.3 × 8.1 insert process, D2 mismatch, minimum wall 2.1, seat distortion and material flow. Verify actual screw length, tip, thread runout, fillet, thread engagement and insertion access. Preload, torque, pull-out, slip, creep and fatigue require separate evidence. The [compliance study](actuator-compliance.md) found uneven reactions under load. This component study establishes neither retention nor load capacity.
