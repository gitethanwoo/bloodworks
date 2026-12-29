# Desk fan fastener reach

Run the original fan, then change the plate thickness and motor length together.

```sh
blood build fan.main --release -o target/fan
./target/fan target/stock --no-pictures
./target/fan target/thick --no-pictures --set motor_length=19 --set hub_plate=6.6
blood test --release -k "fan threads"
```

The second run exits 1. The motor stack still fits. In `target/thick/report.txt` and `report.json`, the three hub screws each stop 0.600 mm before the motor bell.

## Read the fits report

The [thread checks](../app/fan/threads.blood) follow the tip direction of each placed screw or stud. They project the named shank, clearance hole and receiver faces onto that axis. A missing, ambiguous or off-axis cylinder fails the check.

- Geometric thread engagement is the signed overlap of the shank and bore. A negative value gives the gap. Zero means contact only. The report also shows the full modeled bore length.
- The shank must also overlap the clearance wall in the clamped part before the receiver.
- Tip projection measures how far the tip extends beyond the far end of the bore. A negative value means it stops earlier. A motor screw must stay inside the motor foot, and a hub screw inside the bell. An insert permits projection up to its actual pocket floor. Space under an insert adds no engagement.

These are the nominal dimensions of the original model in millimetres.

| Fastener | Receiver | Count | Overlap | Bore length | Tip projection | Maximum projection |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Hub screw | Bell | 3 | 3.40 | 17.50 | −14.10 | 0 |
| Motor screw | Motor foot | 3 | 3.24 | 5.00 | −1.76 | 0 |
| Ring screw | Ring insert | 3 | 4.00 | 4.00 | 0 | 1.00 |
| Lid screw | Lid insert | 3 | 4.70 | 5.70 | −1.00 | 1.00 |
| Stud | Stud insert | 2 | 4.40 | 5.70 | −1.30 | 1.00 |

The [motor](../app/fan/rotor.blood) and [example inserts](../pkg/parts/inserts.blood) have smooth bores. The modeled spans do not establish usable thread depth. Before building, verify the actual thread specifications, required engagement, tip clearance and retention with the motor and hardware suppliers. The fit checks give no load or torque rating.
