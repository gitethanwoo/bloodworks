# Bloodworks Master Plan

**Mission:** Replace the single-instance, human-clicker desktop CAD paradigm (SolidWorks) with a fast, deterministic, pure-Blood 3D CAD, engineering verification, and physics engine built **for and by agents** — verified continuously against mathematical/physics oracles, SolidWorks/Parasolid differential checks, and real physical hardware.

---

## 1. Where We Are Today (Verified Baseline)

- **Codebase:** `26,540` lines of pure Blood across 9 workspace packages (one Python file, `app/view/studio.py`, as Blender takes nothing else).
- **Gate status:** `blood check` (`ok`), `blood lint` (`0` findings under `{"lexicon": true, "allow": []}`), `blood test` (`238 / 238` passing, including randomized fuzz suites).
- **Proven core architecture (`bw.solid` + `bw.step`):**
  - `bw.solid.Solid` pairs a watertight oriented triangle mesh with exact analytic surface provenance (`Plane`, `Cylinder`, `Cone`, `Sphere`, `Torus`, `Free` + `Patch`) and semantic surface names (`Surface.name`).
  - Full 3D Booleans (`Join`, `Cut`, `Common`), feature builders (`extrude`, `revolve`, `sweep`, `stack`, `groove`, `sketch`, `move`, `outline`, `patch`), automated engineering verifiers (manifold health, thin walls, exact contact areas, overlap/clearance, curved passage/wire-way checks, physical insertion paths, tool/finger access), and pure-Blood shaded/section/exploded rendering.
  - `bw.step` reconstructs true analytic B-rep `MANIFOLD_SOLID_BREP` STEP AP214 single parts and multi-part assemblies (with curve tracing, surface settling, and sliver cleanup).
- **Flagship proof already shipped (`app/sconce`):**
  - 26-part cast-brass & frosted-glass wall sconce assembly exporting 27 STEP files, 26 STL files, annotated exploded/section/cutaway drawings, and shaded renders matching real product photos (**98.56% front**, **97.04% side**, **97.53% 3/4 angle**).
  - **243 automated engineering findings → `0` faults**, `13` reference-estimate diffs, `0` left out ([output/sconce/report.txt](output/sconce/report.txt)).
- **Parallel v0 packages to consolidate:**
  - `pkg/math` (Shewchuk exact predicates, dense/CG solvers), `pkg/dfm` (3D-print bed/overhang audit), `pkg/fea` (materials + Roark-verified beam FEM), `pkg/io` (3MF 1.2.3 + STL/STEP auditors), `app/bw` (`--params --json`, `--set`, pure-Blood `bw oracle`), and `pkg/geom` (superseded by `pkg/solid`).

---

## 2. Target Package DAG (Post-Consolidation)

One canonical geometry kernel (`bw.solid`) with pure `caps: []` libraries all the way down:

```
bw.math  (exact predicates, linear & nonlinear solvers, autodiff)
   │
bw.solid (analytic-provenance B-rep/mesh kernel, Booleans, shapes, engineering checks, renderer)
   │
   ├── bw.step (analytic STEP AP214/AP242 writer + reader + Parasolid manifold auditor)
   ├── bw.dfm  (FDM/SLA/SLS, 3/5-axis CNC, sheet metal, fastener & bearing catalogs)
   ├── bw.fea  (materials, 3D tet mesher, linear-static / modal / thermal FEM)
   ├── bw.kin  (2D/3D constraint solver, semantic mates, swept motion envelopes, tolerance stack-up)
   └── bw.io   (3MF 1.2.3, STL, DXF/SVG, structured JSON reports)
   │
app/bw     (unified CLI: build, verify, --params --json, --set, --pick, catalog, oracle [--live])
app/sconce (26-part lighting assembly benchmark)
app/<next> (robotic actuator & hardware benchmarks)
```

---

## 3. Master Milestone Roadmap

### Phase 0 — Kernel Consolidation & Hygiene *(Current Priority)*
**Goal:** Eliminate the split between the early v0 prototype (`pkg/geom`, `pkg/io`) and the real kernel (`pkg/solid`, `pkg/step`), lock in version control, and resolve the open `bw.solid` findings discovered by `app/sconce`.

- [x] **Git baseline:** Create clean initial commit on `main`/`master` capturing the verified `238/238` green state.
- [x] **Resolve open items #4–#7 in [app/sconce/ENGINE_NOTES.md](app/sconce/ENGINE_NOTES.md):**
  - [x] `#4`: Add straight vs. curved groove fade mode and allow fading across multi-segment outlines.
  - [x] `#5`: Switch smooth sweep spline parameterization to chord-length spacing so uneven point intervals do not overshoot or spuriously refuse valid paths.
  - [x] `#6`: Add a direct blind-hole full-depth seating query alongside `passage`.
  - [x] `#7`: Add through-hole count to `Health`, per-part tags on render `Face`s, customizable drawing palettes, hidden-vs-visible mark styling, and reusable part-group lists.
- [x] **Unify onto `bw.solid` + `bw.step`:**
  - [x] Bridge `bw.dfm` (bed seating, overhang fraction, min wall/feature audit) onto `bw.solid.Solid`.
  - [x] Bridge `bw.io` (3MF 1.2.3 export + binary STL + STEP integrity audit) onto `bw.solid.Solid` / `bw.step`.
  - [x] Bridge `bw.fea` onto `bw.solid.Solid` (mass/CG/inertia from `Solid` + material library).
  - [x] Retire duplicate prototype code in `pkg/geom` once `bw.solid` owns all callers; update `ARCHITECTURE.md` and `README.md`.
- [ ] **Live SolidWorks Differential Oracle (`bw oracle --live`):**
  - [ ] Wire `bw oracle` to validate any `bw.step` export (including `app/sconce` parts + assemblies) against desktop SolidWorks/Parasolid via `../astra-solidworks/code-mode/mcp` (STEP import diagnostics, solid body count, bounding box, volume match `< 1e-4`, interference parity). Done once for `app/actuator`, by a separate script and without overlaps; `--live` itself, the sconce, the enclosure and the planetary stage are still to do.

**Exit Gate:** `blood check && blood lint && blood test` 100% green, 0 open items in `ENGINE_NOTES.md`, and ≥ 5 real `app/sconce` STEP parts verified cleanly through SolidWorks/Parasolid (`0` faulty faces, volume match `< 1e-4`).

---

### Phase 1 — True Structural Physics (`bw.fea`: 3D Tetrahedral Meshing & Linear-Static FEA)
**Goal:** Graduate from 1D Euler-Bernoulli beam theory to arbitrary 3D solid structural verification directly on `bw.solid.Solid`.

- [x] **Exact mass properties & inertia tensor** on `bw.solid.Solid` (`bw.mass`; checked against formulas and Open CASCADE, sconce parts to 1e-6). Open: `bw.fea.mass_props` and the apps' parts lists still weigh facets.
- [x] **Watertight surface → 3D tetrahedral mesher** (constrained Delaunay / advancing-front tet mesh with quality/aspect-ratio guards, pure Blood `caps: []`).
- [x] **Sparse linear algebra (`bw.math`):** sparse matrices and conjugate gradients guided by coarser layers of the same problem. 1.8 million unknowns take 31 steps, so incomplete and sparse Cholesky were not needed.
- [x] **3D linear-elastic FEM solver (`bw.fea`):**
  - [x] 4-node (TET4) and 10-node quadratic (TET10) tetrahedral elements (essential to avoid shear locking in bending).
  - [x] Boundary conditions specified via **semantic surface selectors** (`Surface.name` — e.g. fixed on `"bracket.web_back"`, bearing/distributed load on `"bracket.flange_top"`).
  - [x] Outputs: nodal displacements, Cauchy stress tensor, Von Mises equivalent stress, principal stresses, safety factor, peak stress coordinates.
- [x] **Stress heatmap overlay** in `pkg/solid/draw/stress_picture.blood` (headless PNG diagnostic output for agents & humans).

**Exit Gate (Objective Physics Oracles):**
- **Roark's cantilever beam** (3D solid) deflection & root stress within **2%** of closed-form solution.
- **NAFEMS LE1 (elliptic membrane)** and **NAFEMS LE10 (thick plate pressure)** benchmarks within **2%** of published reference stresses.
- Cross-check M1 Structural Bracket & Sconce Arm under load against CalculiX or SolidWorks Simulation.

---

### Phase 2 — Parametric Modeling, Fillets & Manufacturing DFM (`bw.solid` + `bw.dfm`)
**Goal:** Close the remaining day-to-day SolidWorks modeling gaps needed for real CNC, 3D-printed, and sheet-metal hardware.

- [x] **True rolling-ball fillets & chamfers** on `bw.solid` edges (preserving `Torus`/`Cylinder`/`Free` analytic surface provenance in `bw.step`).
- [x] **Variable-radius fillets, variable chamfers,** and corners where outer and inner edges meet (`fillet_sized`, `chamfer_sized`).
- [ ] **Fillet corners of four or more edges,** and setbacks.
- [x] **Shell / offset-solid** operation (constant-thickness hollowing of arbitrary solids with open faces).
- [x] **2D Geometric Constraint Solver (`bw.kin` / `bw.solid`):** Levenberg-Marquardt / L-BFGS-B solver for coincident, tangent, concentric, parallel, perpendicular, distance, and angle constraints (with under/over-constrained diagnostics).
- [x] **Multi-process DFM rulebooks (`bw.dfm`):**
  - [x] **FDM/SLA/SLS:** overhangs, bridging spans, bed contact, min wall, clearance for print-in-place joints.
  - [x] **3-Axis CNC:** internal vertical corner radii vs. endmill diameter, deep pocket aspect ratio, tool accessibility / undercuts from setup directions (`+Z`, `-Z`, `±X`, `±Y`).
  - [x] **Fastener & Bearing Standard Library:** ISO metric (`M2`–`M12`) clearance/tap/counterbore/countersink holes, heat-set insert bosses, standard radial bearings (`608`, `6806`, `6708`, etc.) with H7/g6 press & slip fit tolerances.
- [x] **STEP AP242 reader (`bw.step`):** Round-trip import of STEP files (enabling off-the-shelf vendor models like motors/bearings AND automated STEP round-trip tests).

**Exit Gate (M2 Artifact — Two-Piece Bolted Clamping Enclosure):**
- Multi-part enclosure with alignment lip, heat-set inserts, PCB standoffs, counterbored bolts, and fillets — compiled for **both** FDM (`PETG-CF`) and 3-axis CNC (`6061-T6`) from one Blood source.
- Zero interference across worst-case `±0.15 mm` tolerance stack, all DFM checks `CLEAN`, STEP passes SolidWorks `Import Diagnostics` with `0` faults.
- **Status:** built as `app/enclosure`, and both versions pass their own checks. Open CASCADE 8 reads the STEP files as valid solids and finds only the overlaps that are meant: inserts, threads and the clamped cable. Still open: the SolidWorks import. The peak stress of the printed lid lies at a sharp seat edge and does not settle (safety factor 4.0, then 3.0 on a finer mesh, and 2.8 to 3.6 on others); away from the screws it does (13).

---

### Phase 3 — Assemblies, Kinematics & Moving Tolerances (`bw.kin`)
**Goal:** Prove Bloodworks handles precision moving mechanical assemblies where `0.15 mm` error causes binding or failure.

- [x] **3D Semantic Mate Solver (`bw.kin`):** Coincident, concentric, coaxial, distance, angle, gear ratio, and screw mates referencing semantic `Surface.name` selectors (zero fragile face IDs).
- [x] **Continuous Kinematic Sweep & Backlash Verification:** Evaluate assembly across full joint range (`0°..360°`), computing signed minimum clearance, swept collision envelopes, and worst-case contact backlash.
- [x] **Tolerance Stack-Up Engine:** Worst-case and Monte Carlo statistical stack-up across coupled dimensional tolerances (`blood test` / `verify` property shrinking to exact failing tolerance vector).
- [x] **Precision Gear & Mechanism Generators:** Exact involute spur/helical/internal ring gears (with profile shift & root fillets) and cycloidal disk/pin generators.

**Exit Gate (M3 Artifact — Working Planetary Gear Stage on Prefab Bearings):**
- Sun, planet, ring gears + carrier + bearing seats (`608` / `6806`) generated 100% in Blood.
- **Digital Oracle:** Zero collision & valid backlash (`0.08–0.20 mm`) across full 360° kinematic sweep; tooth-root bending stress FEA safety factor `≥ 2.5`; STEP passes SolidWorks differential check.
- **Physical Reality Oracle:** Export 3MF/STL → 3D print → press in real bearings → spins smoothly by hand with zero binding or post-processing.
- **Status:** built as `app/planetary`, and it passes its own checks. Over the full turn nothing collides and the play is never below 0.151 mm. It is proven never to exceed 0.189 mm in a tooth cycle, which repeats. The teeth have a safety factor of 7.8 or more at 2.5 N m input; the printed input shaft, by hand formula, is the weakest part at 2.9. Open CASCADE 8 reads all parts as valid solids and finds no overlap but press fits and inserts. Still open: the SolidWorks check and a real print. The worst case binds once surfaces are off by about 0.022 mm, so print a test gear and a test bearing seat first and correct the sizes.

---

### Phase 4 — The Hero Hardware Benchmark (M4: Full Robotic Actuator Module)
**Goal:** Deliver an undeniable, load-bearing, multi-process electromechanical assembly built and verified end-to-end in Bloodworks.

- [x] **Complete ~18-part parametric actuator (`app/actuator`):**
  - Motor mount (NEMA 17 / 5010 BLDC), planetary or cycloidal reduction stage, dual-bearing output carrier, bolted split housing, encoder cap, cable exit channel, full standard fastener & bearing BOM.
- [x] **Coupled engineering verification suite:**
  - All 11 `app/sconce`-grade assembly checks (manifoldness, thin walls, contacts, clearances, wire path, assembly insertion order, tool access, thread engagement) **plus** 3D structural FEA under rated output torque (e.g., `15 N·m`) + radial cantilever load **plus** process-specific DFM (`FDM` and `3-axis CNC` targets).
- [x] **Automated deliverable bundle:** Multi-part STEP assembly, per-part STEP/STL/3MF, BOM JSON/CSV, orthographic/section/exploded/stress-heatmap drawings, and full `CLEAN` verification report.
- [ ] **Physical Reality Oracle:** Print/machine the parts, bolt together with off-the-shelf bearings & fasteners, and torque-test under load.
- **Status:** built as `app/actuator`: ratio 64 in two steel planetary stages, 15 N m with 200 N sideways, 99 parts, 1.9 kg. Both motors with both housings pass all their checks, and Open CASCADE reads every part as a valid solid with no overlap but press fits, inserts and threads. Weak points: the motor has only 1.16 times the torque it needs, by a figure from memory; lost motion is 29.8 minutes of arc in the worst case, just inside the limit of 30, which now counts. Not covered: wear, heat, shock at the output and the stiffness of the whole. Sizes of bought parts are from memory: `report.txt` lists what a buyer must check. SOLIDWORKS 2027 opened all 40 part files and the assembly on 28 December 2026 with 0 faults: 100 of 100 components, no missing face, and volumes within 0.015 %. The largest differences are at gears with spline flanks, up to 1.5e-4, just over the 1e-4 of this plan; there Open CASCADE and a separate calculation from the STEP file agree with ours. It did not check where the parts stand, overlaps between them or the interactive Import Diagnostics. Still open: a real build.

- **From one photo (`app/fan`):** a USB desk fan of 31 parts. The camera was found from the outlines in the photo, and the shapes were measured from that. Only the stand is fixed; 60 mates place all else and leave the rotor free to turn. It passes its own checks, and Open CASCADE reads every kind of part as a valid solid with no overlap but the inserts. Open: size, motor, back and foot are choices, because the photo shows none of them; airflow is bounded by hand and not simulated; nothing is printed. `mates.json` lists the mates with a place on each face, but nothing puts them into SolidWorks yet. A change makes new only what it touches (`bw.reuse`), and the checks run at the same time: about 4 seconds from nothing, 1 when nothing changed. With `--live` the fan stays open: it shows a new lid after 0.04 seconds, with all mates solved, and an ordinary run checks it behind that. Still open: a new rounding of the stand takes 0.6 seconds, the other apps do not use it, and the strength of the stand takes up to 3 seconds by itself.

---

### Phase 5 — The SolidWorks-Killer Loop (M5: Autonomous Agent Optimization & Redesign)
**Goal:** Demonstrate what desktop GUI CAD fundamentally cannot do: massive parallel headless exploration and self-correcting hardware redesign.

- [ ] **Unified Agent CLI (`app/bw`):** also `inspect`, `compare` and `draw`, for any STEP file. Open: `verify` with a load case.
  - [ ] (`bw bracket`, the enclosure and the actuator have it; the gear stage only takes `KEY=VALUE`, the sconce nothing) `--params --json` & `--set KEY=VALUE` live sweeps without recompiling.
  - [x] Parts library (`app/library`): standard parts and your own in SQLite, dragged onto holes, shafts and faces in the viewer, following the design.
  - [x] Print sheets and part pages (`pkg/sheet`, `app/pages`): A3 sheets with sizes, holes and sections taken from the true faces, the exploded view with its parts list, and one hostable page per part. Open: tolerances, surface finish, thread callouts and sizes for free curves.
  - [x] `bw catalog "<query>" --json` self-discoverable API/material/fastener/DFM search.
  - [x] `bw pick FILE X,Y,Z` spatial probe returning semantic face tag, local wall thickness, clearance, and Von Mises stress at any point.
  - [x] `bw verify FILE` returning `CLEAN` or structured, machine-actionable defect diagnostics (exact violating feature, delta to fix, affected parameter).
- [x] **Closed-loop optimization benchmark:** `actuator OUT_DIR --goal "..."`
  - Given a cold spec change (*"switch motor from NEMA 17 to 5010 BLDC, increase gear ratio from 5:1 to 12:1, switch housing from PETG-CF to 6061-T6 3-axis CNC, minimize mass while keeping SF ≥ 2.5 and 0 DFM/assembly violations"*), agents sweep candidates in parallel, converge automatically via structured diagnostics, and output manufacturing-ready STEP + BOM + FEA + drawings in minutes with zero human clicking.
  - **Status:** the program searches, builds and checks by itself in 25 s to 4 minutes, and gives the same answer each time. The task above cannot be met: the 5010 motor gives 0.30 N m and 15 N m at 12:1 needs 1.33. It says so, and offers what can be met, such as 3.1 N m at 12.6:1 with 1.33 kg. The search finds the same mass as an exhaustive search of a grid around the winner, and 3000 random designs found nothing better but for 3 g of finer steps. Some choices are given up after 3000 designs each, and the text counts them, so the lightest is not proven. Every factor is at least 2.5 but the motor's reserve, which is 1.1. Motor torque, load ratings and masses of bought parts are from memory.
- [ ] **Live viewer (`app/view`):** shows a design in the browser and compiles, builds and draws it again at every save; the sconce takes 0.2 to 0.8 s. It looks and works like SOLIDWORKS 2027, with the parts tree drawn by Blood UI. Open: the other designs, sizes to drag, chat and voice.
- [ ] **Optional GPU acceleration (`pkg/gpu` / Metal):** Accelerate high-res shaded/heatmap renders and parallel SDF/ray queries when desired while keeping all CPU verifiers 100% deterministic.

---

## 4. Dual-Oracle Verification Rule (Applies to Every Phase)

No phase is complete on internal tests alone:

1. **Internal Oracles (`blood test`):** Exact Shewchuk predicates, Euler-Poincaré invariants, randomized fuzz suites, analytical Roark/NAFEMS physics benchmarks, and STEP/3MF/STL format round-trips.
2. **External Digital Oracle (`bw oracle --live`):** SolidWorks/Parasolid differential verification on STEP import health, volume/mass/inertia, bounding boxes, and assembly interference.
3. **Physical Reality Oracle (M3+):** Real 3D-printed and/or CNC-machined parts assembled with real off-the-shelf bearings and fasteners and tested under real load.

---

## 5. Parallel Agent Workstream Guide

When fanning out parallel agents on Bloodworks:
- `scripts/gate.sh` exits 0 before anything is merged. Names follow [GLOSSARY.md](GLOSSARY.md).
- Keep workstreams cleanly partitioned by package (`pkg/solid`, `pkg/step`, `pkg/fea`, `pkg/dfm`, `pkg/kin`, `pkg/io`, `app/bw`, `app/<benchmark>`) so parallel branches rarely conflict.
- Every new kernel primitive or solver ships with both unit tests and an objective oracle test (randomized fuzzing, analytical closed-form formula, or differential check).
