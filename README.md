# Bloodworks

**An agent-native 3D CAD, mechanical verification, and physics engine written 100% in Blood.**

SolidWorks and traditional desktop CAD were built around a single human clicking faces inside a heavy GUI runtime. **Bloodworks** flips the paradigm: 3D parts, assemblies, tolerances, DFM rules, and structural load cases are **code**, compiled headlessly in milliseconds by pure, deterministic kernels, verified continuously against mathematical oracles and differential SolidWorks/Parasolid checks.

## Workspace Layout (Strict Compile-Time DAG)

`bw.solid` → `bw.step` → `{ bw.blend, bw.shell, bw.parts, bw.mass, bw.reuse, bw.io, bw, sconce }`

`{ bw.math, bw.solid }` → `{ bw.dfm, bw.tet }`, `bw.solid` → `bw.kin`, `{ bw.math, bw.solid, bw.tet }` → `bw.fea`

`bw.math` → `bw.flow`

`{ bw.dfm, bw.fea, bw.flow, bw.io }` → `bw` (CLI & Pure-Blood Oracle)

Parts are Blood programs in `app/` that call the engine.

| Package | Path | Capabilities | Role |
| --- | --- | --- | --- |
| `bw.math` | `pkg/math` | `caps: []` | Layer 0: `Vec2`/`Vec3`/`Mat3`/`Aabb`, Shewchuk adaptive exact predicates (`orient2d`, `orient3d`), dense, SPD CG and layered parallel linear solvers |
| `bw.solid` | `pkg/solid` | `caps: []` | Solids that remember their true surfaces: `shape/` builds them, `cut/` joins, cuts and intersects them, `check/` measures walls, clearance, passages, insertion and sections, `draw/` renders them |
| `bw.step` | `pkg/step` | `caps: []` | Turns the facets of a `bw.solid` solid back into true faces and curves, writes parts and coloured assemblies as STEP AP214, and reads STEP files |
| `bw.blend` | `pkg/blend` | `caps: []` | Rolling-ball fillets, and chamfers, on edges named by their two faces |
| `bw.shell` | `pkg/shell` | `caps: []` | Hollows a solid to one wall thickness, inward or outward, with chosen faces open |
| `bw.mass` | `pkg/mass` | `caps: []` | Volume, area, centre and inertia from the true faces, with the doubt of each |
| `bw.reuse` | `pkg/reuse` | `caps: []` | Keeps finished work under a name made of all that went into it, so that a change makes new only what it touches |
| `bw.report` | `pkg/report` | `caps: []` | What a program checked, beside the limit of each, and numbers as people read them |
| `bw.parts` | `pkg/parts` | `caps: []` | Metric screws, bearings, inserts and gears, and the holes and seats that fit them |
| `bw.kin` | `pkg/kin` | `caps: []` | Sketch constraints solved to exact outlines, mates between named surfaces, gears and threads, sweeps of a joint with proven gaps, play, and tolerance stacks |
| `bw.dfm` | `pkg/dfm` | `caps: []` | Layer 5: Checks for printing (FDM, SLA, SLS) and three-axis milling, with the faces, place and value of every finding |
| `bw.tet` | `pkg/tet` | `caps: []` | Fills a solid with tetrahedra for the stress solver |
| `bw.fea` | `pkg/fea` | `caps: []` | Layer 6: Prefab material library (PLA, PETG-CF, PA12, 6061-T6, 7075-T6, 304SS, Ti-6Al-4V) & multi-element Euler-Bernoulli FEM verified vs. Roark's beam theory; mass, centre and inertia of any solid, and beam sections measured on it; 3D stress in tetrahedra with loads by face name, held against NAFEMS LE1 and LE10 |
| `bw.flow` | `pkg/flow` | `caps: []` | [Laminar flow](docs/flow-references.md), [3D incompressible flow with optional WALE](docs/flow-3d.md), [actuator disks](docs/fan01.md) and [moving blades](docs/moving-blades.md) |
| `bw.teeth` | `pkg/teeth` | `caps: []` | How strong a gear tooth is: its true shape under the force of the other gear, and by Lewis |
| `bw.io` | `pkg/io` | `caps: []` | Layer 7: 3MF 1.2.3 writer, text STL writer, and audits of 3MF, binary STL and STEP files |
| `sconce` | `app/sconce` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler` | A brass wall sconce of 26 parts with its acceptance checks, drawings, and STL and STEP files |
| `enclosure` | `app/enclosure` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler` | A two-piece bolted box for a circuit board, printed or milled from one source, that checks its fit, tolerances, making and strength |
| `planetary` | `app/planetary` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler` | A printed planetary gear stage of 46 parts on bought bearings, that checks its fits, order of assembly, full turn and tooth strength |
| `actuator` | `app/actuator` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler` | A robot actuator of 99 parts for 15 N m: NEMA 17 or 5010 motor, two planetary stages, printed or milled housing, that checks fits, order of assembly, a full turn, play, cables, making and strength |
| `fan` | `app/fan` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler`, `.Process` | A USB desk fan of 31 parts after one product photo, put together by 60 mates, that checks its mates, fits, order of assembly, full turn, printing, strength and balance |
| `bw` | `app/bw` | `.Fs`, `.Env`, `.Stdio`, `.Process`, `.Scheduler` | Native CLI with `--params --json`, live `--set KEY=VALUE` sweeps without recompiling, and `bw oracle` (including `--live` SolidWorks/Parasolid differential verification) |

## Quickstart

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Finish gate: limits, types, lint and the tests that your change can reach. It also turns on the commit and push hooks
scripts/gate.sh

# Build native CLI binary
blood build bw.main -o ./target/bw

# Inspect live-tunable typed parameters as JSON
./target/bw bracket --params --json

# Sweep dimensions/material/load without recompiling (emits STEP, STL, 3MF, report.json)
./target/bw bracket --set width_mm=65 --set thickness_mm=10 --set material=al6061_t6 --out-dir ./output/m1-bracket

# Run pure-Blood differential verification oracle (add --live to cross-check SOLIDWORKS VM)
./target/bw oracle ./output/m1-bracket/report.json

# Check any STEP file, or ask what the engine can do
./target/bw verify part.step --process cnc --material al6061_t6
./target/bw catalog "M4 screw"
```

### Freeform modeling

Use [NURBS curves, lofts and surfaces](docs/freeform.md) alongside ordinary solid operations. Run `./target/bw catalog "freeform surface"` for the API. Check seams, sew a closed set of faces, then cut holes or export STEP through the usual tools. Use [degree elevation](docs/degree.md), [periodic nets](docs/periodic.md) and [trimming](docs/trimming.md) for more complex shapes. Inspect a [Rhino file](docs/rhino.md) with `./target/bw rhino FILE.3dm`.

[Experimental surface intersections](docs/intersections.md) return ordered 3D points and the corresponding UV coordinates on each surface. Closed loops can be used as trim outlines.

### Heat, thermal stress and vibration

Run `./target/bw fea-test` (or add `--json`) for two mesh levels and the reference errors. Use [steady heat conduction](docs/heat.md) to calculate a temperature field, [thermal expansion](docs/thermal.md) to combine it with mechanical loads, and [modal analysis](docs/vibration.md) to find natural frequencies and mode shapes of a supported solid.

### Air and water

Use `duct` for the volume flow through a straight passage, `channel` for flow between plates and `cavity` for recirculation under a moving lid. These models assume steady laminar flow at constant temperature. The [reference cases](docs/flow-references.md) cover analytical solutions, published cavity velocities, units and limits.

```sh
./target/bw flow duct --params --json
./target/bw flow duct --set fluid=water --set drop_pa=10 --json
./target/bw flow channel --set fluid=air --set gradient_pa_m=0.5
./target/bw flow cavity --set fluid=water --set nx=48 --set ny=48 --field
blood test bw.flow
```

### Rotating fans

Compare pressure and shaft power at 20 measured FAN-01 flow rates. Add `--wake` for a transient 3D run with nine rotating blade loads and compare all three velocity components at 26 probe locations. Use a release build for these runs.

```sh
blood build bw.main --release -o ./target/bw
./target/bw fan01
./target/bw fan01 --cascade --wake --set grid=32 --set limited=true --set sweeps=4
./target/bw fan01 --params
./target/bw fan01 --moving --params
./target/bw fan01 --moving --set nt=64 --set nz=128 --set base=24 --set max_cells=48 --json
```

The [comparison](docs/fan01.md) reports model errors. The blade model overpredicts pressure, and the Cartesian mesh cannot resolve the tip gap. For other rotors and fluid domains use [the Blood API](docs/flow-3d.md).

The [moving-blade experiment](docs/moving-blades.md) uses CAD contours and adaptive radial bands across a 40° pitch. Pressure and power come from the simulated flow. The pressure error is large and the model needs [independent review](docs/fan01-review.md). Use it to investigate numerical behavior only.

### Check a single blade section

The [2D cascade benchmark](docs/cascade.md) isolates the wall and transport on a periodic row of blades. The first study checks an independent inviscid calculation. The second checks the time-dependent flow and exits 1 if the numerical checks fail. High-speed drag still depends on grid resolution.

```sh
./target/bw cascade --panels --study --set grid=512
./target/bw cascade --study --set grid=64 --set wall=sharp
```

### Example designs

Build the enclosure, printed or milled, and check it. `--params` lists the sizes that `--set SIZE=VALUE` can change:

```sh
blood build enclosure.main --release -o ./target/enclosure
./target/enclosure print ./output/enclosure-print
./target/enclosure mill ./output/enclosure-mill
```

Build the actuator, which takes about a minute. `--params` lists what `--set KEY=VALUE` can change, and `--quick` leaves out the slow checks and says so:

```sh
blood build actuator.main --release -o ./target/actuator
./target/actuator ./output/actuator --set motor=bldc5010 --set housing=al6061_t6
# or let it find the lightest machine for a task; search.txt tells what was tried and what holds the winner back
./target/actuator ./output/lightest --goal "motor=bldc5010, ratio=12, housing=al6061_t6, torque=3.1"
```

Build the planetary stage and turn it through 360 degrees, which takes about a minute with all checks. A shorter `--turn` is quicker, but the report then fails on purpose:

```sh
blood build planetary.main --release -o ./target/planetary-stage
./target/planetary-stage ./output/planetary
```

Build the desk fan, check it and draw it. `--params` lists the sizes, and `--no-pictures` is much quicker: some 5 seconds the first time. Slow results stay in `.kept` in the output folder, and the next run says on the error stream what it had to make new; `--fresh` makes everything new. With `--live` it stays open: it reads lines like `lid=3.6 rpm=2600`, answers with the new shapes at once, and then with what each check finds, one line of JSON at a time. `mates.json` lists the mates, which STEP cannot hold:

```sh
blood build fan.main --release -o ./target/fan
./target/fan ./output/fan --set blades=5
```

Build the sconce, check it and draw it:

```sh
blood build sconce.main -o ./target/sconce
# exit 0 passed, 3 differs from its drawings only, 1 fault or not complete, as without --photos DIR
./target/sconce ./output/sconce
# with pictures as in the photos too, 64 rays per pixel: half a minute
./target/sconce ./output/sconce --pictures 64
```

See [PLAN.md](PLAN.md), [ARCHITECTURE.md](ARCHITECTURE.md), [GLOSSARY.md](GLOSSARY.md), and [AGENTS.md](AGENTS.md).
