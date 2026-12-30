# Bloodworks Architecture & Verification Contracts

Bloodworks is structured into **8 clean-room layers** with strict module boundaries and objective mathematical oracles so independent agents can build, optimize, and verify each layer in parallel without introducing silent geometric drift.

## Core Laws

1. **Zero I/O in kernel packages (`caps: []`):** The packages in `pkg/` must never touch disk, network, wall clock, or random OS state. Everything is pure, deterministic, and trivially parallelizable.
2. **Semantic provenance over opaque IDs:** Every face, edge, and vertex in a B-rep carries a deterministic semantic path (e.g. `flange.bottom`, `web.back`, `bore("M4_mount").wall`). Downstream features and mates reference semantic selectors—never unstable array indices.
3. **No epsilon-guessing at topological decisions:** Orientation, coplanarity, and point-in-polygon tests use adaptive exact floating-point expansion arithmetic (Shewchuk `two_sum`/`two_prod`/`orient2d`/`orient3d`) rather than ad-hoc tolerances.
4. **Separate internal checks from independent measurements.** The gate checks mathematical invariants, reference problems, round trips and work limits. [STEP replay](docs/step-oracle.md) compares an independently measured import with the original export, including byte identity, occurrence names, poses, bodies, bounds, volumes, diagnostics and positive-volume interference. A missing observation stays visible. The bracket oracle's `--live` flag rebuilds a bracket in SOLIDWORKS and checks body count and size. Actual STEP import is a separate operation.

---

### Which package may use which

Packages only use what stands to their left; `blood map --deps` shows it as it is.

- `bw.math` → `bw.solid` → `bw.step` → `bw.blend`, `bw.shell`, `bw.parts`, `bw.mass`, `bw.reuse`, `bw.io`, and the programs
- `bw.math`, `bw.solid` → `bw.dfm`, `bw.tet`
- `bw.solid` → `bw.kin`, `bw.report`, `bw.show`
- `bw.solid`, `bw.step`, `bw.show` → `bw.sheet` (print sheets, as SVG and PDF) → `app/pages` (web pages of a design, to put on any host) → the `show` program of a design with `--pages`, which `app/view` runs when a sheet is opened
- `bw.show` → the `show` program of a design (`app/sconce/show`), which `app/view` compiles and runs at every save
- `bw.show`, `bw.step`, `bw.mass`, `app/pages` → [`app/parametric`](docs/authoring-parameters.md) → a single-part design such as `app/shim/show`
- `bw.solid`, `bw.show`, `bw.reuse` → [`bw.design`](skills/bloodworks/references/native.md). An ordinary Blood build function returns solids and design intent through a fixed driver. The project host checks the model and owns file publication.
- `app/pages`, `app/enclosure`, `app/parametric`, `app/shim`, `bw.design`, `bw.dfm` → [`app/project`](docs/agent-projects.md) → `bw`. The project command packages work from the same solids as its review. The local installer builds this path without the live library, SQLite or a browser server.
- `app/library` (parts by name in one SQLite file, by Blood's own `sql.sqlite`) → `app/view`, which writes the parts placed in a design to `DESIGN.placed`; `bw.show.filled` seats them on the true faces
- `bw.solid` → `bw.grow`, `bw.flat` (flat patterns, bends and DXF) → `app/shelf`, which checks what was grown with `bw.tet` and `bw.fea`
- `bw.report` → `bw.mass`, `bw.dfm`, `bw.teeth`, and the programs
- `bw.parts`, `bw.tet`, `bw.fea` → `bw.teeth`
- `bw.math`, `bw.solid`, `bw.tet` → `bw.fea`
- `bw.dfm`, `bw.fea`, `bw.io` → `bw` (the command line and the oracle)

A new part gets a folder in `app/` and uses `bw.solid`.

## Layer Blueprint

### Layer 0 — Exact Math & Solvers (`pkg/math`, `bw.math`)
- **Scope:** `Vec2`, `Vec3`, `Mat3`, `Mat4`, `Aabb`, adaptive exact predicates (`orient2d`, `orient3d`, expansion arithmetic via hardware FMA), dense Gaussian elimination with partial pivoting, symmetric positive-definite Conjugate Gradient (PCG), sparse symmetric matrices and eigenvectors of small ones.
- **Next:** `Quat`, dual numbers (forward-mode autodiff), `incircle`/`insphere`, incomplete Cholesky preconditioner.
- **Oracle:** Exact expansion identities on nearly-collinear/coplanar perturbations (`1e-15` offsets), linear solver residual `||Ax - b|| < 1e-11`, `Mat3 * Mat3.inv() == I`.

### Layer 1 — Analytic & NURBS Curves/Surfaces (`pkg/solid`, `pkg/step`)
- **[Freeform editing](docs/freeform.md).** `bw.solid.Nurbs` represents clamped rational surfaces of degree 1–11. Use [periodic nets](docs/periodic.md), [UV trim loops](docs/trimming.md), [projection and pulling](docs/projection.md) and [3DM exchange](docs/rhino.md). Use exact knot insertion, splitting, isocurves and profile lofts before conversion to kernel patches. `surface_edges` diagnoses boundaries and `Nurbs.continuity` samples G0/G1/G2. Use `sew` for complete compatible faces or [`sew_trimmed`](docs/trim-sew.md) for independently cut faces. Increasing the mesh tolerance leaves the seam tolerance fixed.
- **[Surface intersections](docs/intersections.md)** — `Nurbs.intersections` uses a spatial search, joins segments and corrects the curves against both rational surfaces. Contact and topology checks are sampled. Use `IntersectionCurve.closed_on` before trimming across seams.
- **Scope (implemented):** Planes, cylinders, cones, balls, rings and `Patch`es of cubic pieces; distance and direction to each; the line, circle, ellipse or spline in which two of them meet.
- **Limits.** Sampled intersections can return an uncertainty for tangencies, overlaps and unresolved branches. Check both UV traces before selecting material. [Independent round trips](docs/freeform-exchange.md) include topology and volumes for specific shapes.

### Layer 2 — Semantic B-Rep Kernel (`pkg/solid`, `pkg/step`)
- **Scope (implemented):** see the two sections below.
- **Oracle:** Exact closed-form volume/centroid/inertia for boxes, cylinders, and L-brackets; SolidWorks `Import Diagnostics` + `measure()` differential volume match `< 1e-4`.

### The solid engine (`pkg/solid`, `bw.solid`)
- **Scope (implemented):** A `Solid` is a closed triangle mesh in which every triangle names its true surface: a plane, cylinder, cone, ball or ring, or a `Patch` of cubic pieces for drawn curves, smooth sweeps and slanting corners. `combine` joins, cuts and intersects; it refuses with `Error.Stuck` rather than return a wrong answer. Sketches, extrude, revolve, sweep, stacks and chamfers; wall thickness, clearance, passage, insertion and section checks; drawings and path-traced pictures.
- **True corners:** Booleans put corners on the facets of a round face, up to about the tolerance off its true surface. `Solid.settled` moves them onto the true surfaces, once, on a finished solid: doing it after every cut loses exact fits and lets shapes drift. Corners it cannot move safely stay, and are listed with a reason in `left`. STEP files and meshes have true corners without it.
- **Limits.** Booleans cut curved surfaces as facets. Where true faces only touch, `trace` can give them a shared corner and divide a pinched face. Bodies touching at a point are written separately. See the [179 reproducible contact cases](docs/step-contacts.md) for external validity, seams inserted by a reader and exact reconstruction limits. A smooth sweep can dip at a real corner between long steps.
- **House rules still open:** index sentinels (`PLN_NONE`, `CHK_NONE`) and the `pln_`, `chk_` and `shapes_` name prefixes.

### True solids and STEP (`pkg/step`, `bw.step`)
- **Scope (implemented):** `trace` turns a `bw.solid.Solid` back into its true faces, edges and corners (`Brep`). Triangles on one surface become one face. Two faces meet in the curve in which their surfaces really meet: a line, circle or ellipse, or else a cubic spline that stays within 1e-5 mm of both. Corners move onto every surface around them. `Brep.step` writes one part as STEP AP214, `assembly` many with names and colours.
- **Refuses:** when a corner would have to move more than 0.2 mm, no curve fits, or a facet is not on the surface it names, it fails with `Error.Stuck` and names the faces and the place.
- **Oracle:** `blood test` checks that every edge lies on both of its faces and is used once each way, and Euler-Poincaré with holes and hollows. Before the merge, Open CASCADE 8 read 42 awkward shapes and all 26 sconce parts as valid solids. Where the exact volume is known it agreed to 1 part in 40,000, or 1 in 1,000 where two equal rods cross.
- **Limits:** a face without a known surface, as in `Solid.of(mesh)`, is written as flat facets. Slivers thinner than 0.05 mm that only the facets have are dropped.

### Reading STEP (`pkg/step`, `bw.step.read`)
- **Scope (implemented):** AP203, AP214 and AP242 files with solids, assemblies, units, names and colours. Every face keeps its true surface, also when the file writes it as a spline, so a solid that was read can be cut and exported like any other. `inspect` passes every solid before it is returned.
- **Refuses:** with the line and the entry. A face that reaches the part of a ring that passes through itself, a sharp crease in a spline surface, and shells whose faces cannot be made to agree which way is out. Where turning a few faces makes a shell agree, they are turned, with a note.
- **Oracle:** 279 files read and compared with Open CASCADE 8: 183 of our own and 96 that Open CASCADE wrote, in three schemas and units. All read. Volumes agree to within what facets are off, at most 0.6 %, and to 0.003 % when written again. No file from another program has been tried yet.

### Reusing finished work (`pkg/reuse`, `bw.reuse`)
- **Scope (implemented):** a `Shelf` keeps results. The name of a result is the hash of the exact shapes and numbers that the work reads, and of the program that does it, so there is no list of what depends on what that could be wrong. `Shelf.Folder` keeps files, each with a hash of its contents; a damaged one counts as missing. Failures are never kept.
- **In use:** `app/fan`, for true faces, weights, the rounding of the stand, the full turn and strength. Changing the speed solves only the rotor again; changing the blades leaves the stand alone. Quick checks are simply made again.
- **Oracle:** for five changes and the way back, the output with reuse was the same, byte for byte, as with `--fresh`.
- **Limits:** any change to the program makes everything new. What the work reads but nobody packs is not noticed.
- **Steps in memory:** `Work` is a solid in the making. Each cut or join is known by the step before it and by the very shape of its tool, so a change makes again only the steps behind it. `Memory.Held` lets go of what the last 12 changes did not use. `cut_all` and `join_all` take many tools at once, because each cut costs what the whole part costs.
- **The fan that stays open (`fan OUT --live`):** it reads lines like `lid=3.6 rpm=2600` and answers in lines of JSON: first the shapes and places, then every check when it is done. The checks are made by the ordinary program, started for every version and stopped when the next one comes. That run makes the parts without the memory, and fails when they are not the ones that were shown. The sizes are in `live/sizes.txt`; nothing else is lost with the process.
- **Measured (M5 Ultra):** a new lid is shown in about 40 ms, a new speed in 34, new blades in 56, and a new rounding of the stand in about 120 (it was 490). After five changes in one session, all 97 files were the same, byte for byte, as with `--fresh`.

### Fillets and chamfers (`pkg/blend`, `bw.blend`)
- **Scope (implemented):** `fillet` rolls a ball along edges named by their two faces, or along all of them; `chamfer` cuts flats of one width. An edge that runs on smoothly is taken as a whole. The new faces are true rounds, rings, balls, cones or patches, and later steps can use their names. Facets elsewhere do not change.
- **Changing sizes:** `fillet_sized` and `chamfer_sized` take a size for each edge, or several at stated places along it. The size changes smoothly between them. Stretches of one size stay true rounds, and the rest is a patch that follows the rolling ball.
- **Corners:** an edge may run on smoothly, end at a face across it, meet another edge, or meet two others at a corner of three faces. The edges may be outer or inner, and their sizes may differ. An inner rounding that ends at an outer edge, as at the foot of a rib, ends flush, and the face there grows. Of three edges at a corner the odd one goes first, or the largest, and the others roll round it. Each turn works on the traced result of the last.
- **[Junctions and setbacks](docs/blend-junctions.md).** Four or more straight edges can share a spherical junction when every incident plane touches the same sphere. Select the complete ring, either all inner or all outer. Setbacks vary the distance along each selected edge. Unsupported mixed turns, conflicting transitions and balls that cannot fit are refused.
- **Limits:** where a rounding of one size ends at a slant on a curved wall, its facets can stray up to twice the tolerance. The true surfaces are right.
- **Oracle:** exact volumes for boxes, brackets, ribs, trays and pockets, Pappus for rods, bosses and holes, and separate integrals for crossing rods and changing sizes. Open CASCADE 8 read all 102 sample shapes as valid solids. Of the 60 newest, 23 have an exact volume, and it agreed to 2 parts in 10 million.
- **Next** — Check mixed convex and concave turns at a junction and transitions that lack a common tangent sphere.

### Mass (`pkg/mass`, `bw.mass`)
- **Exact mass properties:** `weigh` gives volume, area, centre and inertia of the true faces, not of the facets, each with a `doubt` (an estimate on the safe side, not a proof) and `met`. `placed` and `together` make assemblies of it without measuring again. A face known only by its facets is refused by name; `weigh_facets` is the choice to use them anyway. Of 61 parts, 55 agree with the adaptive sums of Open CASCADE to 1e-6 or better. The other six come down to those sums: closed formulas (equal crossing rods, helical gear) or its other methods side with `weigh`.

### Shells (`pkg/shell`, `bw.shell`)
- **Scope (implemented):** `hollow` leaves a wall of one thickness inside or outside a solid, with any flat faces open and round ones where they end at an edge. The true faces move, so a cylinder stays a cylinder and a free form gets a new patch. The engine measures the wall of every result and refuses one that is too thin.
- **Refuses:** opening a round face that runs smoothly into its neighbour, and walls so thick that other faces would meet at a corner than before. Some of these have a valid answer.
- **Oracle:** Open CASCADE 8 read 55 samples as valid solids. Measured there, the wall of the closed ones is right to 0.00001 mm.

### Standard parts and gears (`pkg/parts`, `bw.parts`)
- **Scope (implemented):** metric cap, flat, pan, cheese, button, hexagon and set screws, nuts, locknuts and washers M2 to M12 and the holes for them; split lock washers, spacers, threaded rod; tapping screws and blind rivets for sheet; thumb screws, flange nuts, spring, taper and quick-release pins, shims, sealing washers and rod ends; O-rings and their grooves; rivet nuts and press-fit nuts; standoffs, dowel pins, shoulder screws, and retaining rings with their grooves; heat-set inserts and their bosses; 52 ball bearings with press and slip seats; ISO 286 limits; involute gears, outer, ring and helical, and whether two of them mesh; a cycloidal disc; twisted blades for fan wheels and still vanes (`Blades`).
- **[Source and revision](docs/suppliers.md).** The local catalogue includes standards, [bd_warehouse](https://github.com/build123d/bd_warehouse) tables under Apache 2.0, reviewed manufacturer data and examples. The screw check reports nearby listed lengths when a combination is absent. Use the library's supplier check to require a reviewed option. Confirm availability and validate fits separately.
- **Limits:** shanks are plain, without a thread. Insert sizes are examples, not a maker's. The other tables were written from memory. Holes, keys, nuts and flat heads agree with bd_warehouse, but for the holes of M12, where it is 0.5 mm wider, and washers, which it has up to 0.2 mm thicker. Rings are drawn without gap or ears, and the width of their band is an estimate; hold the counterbores, first of all of M2 and M2.5, against a catalogue before anything is made.
- **Oracle:** volumes by formula. Open CASCADE 8 read all 181 sample parts as valid solids, and measured the play of three gear pairs on their true surfaces: 0.04698 mm where 0.04698 was asked (outer and ring), 0.04412 for 0.04415 (helical).

### Layer 3 — Feature & Boolean Engine (`pkg/solid`)
- **Scope (implemented):** sketches, extrude, revolve, sweep, stacks, chamfers and exact Booleans, described above.
- **Sketch constraints (`pkg/kin`, implemented):** a `Figure` of named points, lines, circles and arcs is solved to the shape nearest to the drawing. It reports what can still move and which constraints repeat, and names a small set that contradicts. "Nearest" is a search: with drawings 10 % off, about 1 in 4000 random figures ended in the second-nearest shape.
- **Next:** loft.
- **Oracle:** Boolean algebra laws, volume conservation, randomized coplanar/grazing torture suite, SolidWorks feature-equivalence differential oracle.

### Layer 4 — Assemblies, Mates & Kinematics (`pkg/solid`, `pkg/kin`)
- **Scope (implemented):** exact shared volume, gap and contact between solids (`Solid.clearance`), and whether a part can be put in (`insertion`).
- **Mates (`pkg/kin`, implemented):** coincident, concentric, distance, angle and parallel between surfaces by name, gear ratios and threads, and limits on joints. The report gives the ways each part can still turn and slide. `Assembly.fasten` makes parts one body with one pose. `distance` and `angle` take `toward:` to say which side is meant, and `AssemblyResult.ways` tells which way each mate was taken: without them a stage can be solved upside down without complaint.
- **Sweep (`Assembly.sweep`, implemented):** drives one joint through its range and gives the least gap of every pair of parts, with the faces, the place and the position. `floor` is proven for the whole motion, between the positions looked at as well, so a thin obstacle cannot be jumped over. The proof is for the facets, not the true round surfaces, and leaves out rounding. Gauge readings are sampled and refined, not proven. `Assembly.may_touch` names one pair that is meant to touch, with a reason; the sweep still proves that it goes no deeper than stated, but can miss a feature thinner than that depth.
- **Turning about parallel axes (`pkg/kin/turning`, implemented):** gear trains and planetary sets are followed in closed form, so a full turn is one piece. Pairs without relative motion are measured once, and pairs whose swept space proves a distance are not stepped through; `SweepReport.still`, `swept` and `stepped` count them. The full turn of the 46-part planetary stage takes seconds. One tilted, sliding, threaded or loose part, or an angle mate without `about`, sends the whole assembly the general, much slower way, where a long sweep may be refused.
- **Play (`turn_play`, `slide_play`, implemented):** how far a part turns or slides before it touches, and what stops it. `turn_play_over` and `slide_play_over` do so over a range and add a proven `ceiling`, for the facets.
- **Tolerances (`Stack`, implemented):** worst case, Monte Carlo with a fixed seed, the share of each dimension, and the fewest changes that break a limit. The worst case is exact only when all corners were measured and no size turns back between its limits; `is_exact` says so.
- **Next:** contact forces, and assemblies whose parts bend.
- **Oracle:** a four-bar, a slider-crank and an off-centre disc against closed formulas, a planetary set against the Willis equation, and tolerance stacks worked out by hand. A real planetary set from `bw.parts` (24, 18 and 60 teeth, 0.10 mm backlash) through a full turn of its carrier: no collision, least gaps 0.0470 mm at the sun and 0.0427 mm at the ring, and nowhere less than 0.024 mm, which is proven. With the planets 0.2 mm too close it reports the collision.

### Layer 5 — Manufacturing & DFM Analyzers (`pkg/dfm`, `bw.dfm`)
- **[Print and inspection](docs/print-intent.md).** A part number or grouped name connects tolerances, datum references, finish and supply status to drawings and inspection records. Missing design inputs and unmeasured dimensions remain open. The [turntable tooling](docs/turntable-tools.md) illustrates separate temporary operations. The [sconce instructions](docs/assembly-instructions.md) identify the components omitted from the visual model.
- **Scope (implemented):** `check_print` for FDM, SLA and SLS, and `check_cnc` for three-axis milling. Each finding names the rule, the faces, a place, the value and its limit. `Report.unseen` says what could not be judged, and a report with any of that does not pass. `audit_for_print` is the older, shorter audit.
- **True surfaces:** the checks judge by the true surface of a face, or the patch of a free form, not by its facets. A solid read from STEP, whose facets run any way across a round, gets the same verdict as one made here. A free form without a patch is judged by its facets. `check_cnc` lists free forms in `Report.unseen`, because it does not look for rounded inner corners on them.
- **One fault, one finding:** the same rule broken on the same faces in several places is one finding, with the number of places and the worst of them, or the total area for surface out of reach.
- **Limits:** the tool is a line without thickness. Warping, clamping and tolerances are not looked at.
- **Next:** five-axis milling, sheet metal, moulding with draft angles.
- **Oracle:** Synthetic golden parts with known intentional defects and exact expected defect coordinates.

### Layer 6 — Physics & Structural FEA (`pkg/fea`, `bw.fea`)
- **[Static load cases](docs/load-cases.md).** `verify` and `pick` apply the same face selections, material and loads to an individual STEP solid. The latter recovers stress and displacement at a point. Compare [mesh refinement at fixed points](docs/stress-comparison.md) and investigate support singularities before interpreting a global maximum.
- **Heat and expansion.** [Steady heat conduction](docs/heat.md) returns temperatures in mesh order. [Thermal stress](docs/thermal.md) consumes them with a separate expansion coefficient and stress-free temperature for each part.
- **Free vibration.** [Modal analysis](docs/vibration.md) solves the undamped modes of one supported solid. `bw fea-test` runs the plate, cylinder and beam benchmarks on two meshes.
- **Scope (v0 implemented):** Prefab engineering material library (PLA, PETG-CF, PA12-SLS, 6061-T6, 7075-T6, 304SS, Ti-6Al-4V); multi-element Euler-Bernoulli beam FEM solver (`solve_cantilever_fem`) with global stiffness assembly, Dirichlet BCs, deflection, bending moment, peak bending stress, and safety factor; Roark's analytical verifier; mass, centre and inertia of any solid; beam sections measured on the solid.
- **3D stress (implemented):** `solve_stress` takes a `TetMesh`, with supports and loads by face name, and returns displacement, stress, reactions and largest values. Four or ten nodes per tetrahedron. It refuses a bad mesh and a part that can still move. `solve_stress_parallel` gives the same answer much faster: it solves ever coarser layers of the same problem to guide the full one (`bw.math.BlockMatrix`), so it needs tens of steps at any mesh size, and every bit is the same on any number of threads. Use it wherever tasks can run.
- **Loads and supports (implemented):** force, pressure, torque, bearing load, own weight and steady turning. Loads and supports can take a part of a face (`Spot`), and the total force is exact whatever the mesh. Supports can hold, slide, turn or give (`Soft`). Solids of different materials can be bonded without matching meshes (`JoinedPart`, `Bond`); a bond never opens or slips and leaves out press-fit stress. The result has the force and torque at every support and bond, warns when the peak lies where it grows with a finer mesh, and gives on request the stress a stated distance away from there.
- **Meshing (`pkg/tet`, implemented):** `TetMesh.fill` turns a solid into tetrahedra with its face names kept. It returns a sound mesh or refuses with the face and the place. All 26 sconce parts mesh at 2 mm. How long edges may be comes from a field that grows away from fine places (`pkg/tet/field.blood`), so a flat beside a small rounding stays coarse.
- **Together:** a bent bar, a pressed tube and a pulled strip with a hole, from solid to stress. The tube moves within 0.05 % of the formula, and the bar settles 0.3 % below beam theory, which leaves out its clamped end. Peak stress on round faces comes within 0.3 to 1 % at a turn of 6 degrees or finer, and 1 to 3 % at 18.
- **Limits:** stress is averaged at the nodes, so a peak still moves by about 1 % from one mesh to the next. No stress result has been checked on a free-form face. Small displacements, no contact. A rigid support on part of a face holds only the nodes inside it, so the mesh there must be finer than the area. At a sharp inner corner, and at the rim of a held face, the peak grows with a finer mesh and the safety factor means little.
- **Curved edges:** the middle nodes of skin edges lie on the true surfaces, listed in `TetMesh.middles`. An edge that would fold or badly squash its tetrahedron stays straight.
- **Pictures:** `bw.solid.stress_picture` draws values on plain triangles, with a scale and a mark at the peak. `StressResult.skin` gives it the triangles.
- **Next:** modal frequencies, steady-state thermal.
- **Oracle:** **Roark's & NAFEMS benchmarks** (cantilever beam tip deflection & root stress `< 1e-9` for beam FEM, `< 2%` for 3D tet FEM vs. NAFEMS LE1/LE10). The LE10 result depends on how the mesh is graded: the test's mesh is within 1 %, others tried were still 2 to 3 % off at 34,000 unknowns.

### Layer 6 — Fluid flow (`pkg/flow`, `bw.flow`)

The pure flow kernel depends only on `bw.math`. `solve_duct` solves the axial momentum equation over the cross section of a uniform straight duct by finite volumes and conjugate gradients. `solve_plane` advances a D2Q9 lattice Boltzmann model from rest until the velocity change settles in two successive windows. It accepts a moving lid on a closed cavity or a constant pressure gradient along a periodic channel. Both solvers accept solid cell masks.

The [laminar verification cases](docs/flow-references.md) check pressure-driven flow, recirculation, resolution and conservation. Only `--field` emits cell arrays. A solve that exhausts its pressure or steady iteration budget returns an error.

The [3D solver](docs/flow-3d.md) advances face velocities and projects out divergence in a periodic duct. The optional WALE closure supplies eddy viscosity. `solve_rotor` computes strip loads from geometry. `disk_volume` maps them onto the staggered grid. `solve_disk` can feed the 3D axial profile back to the rotor. The [FAN-01 command](docs/fan01.md) holds experimental values outside the kernel and reports errors separately from solver residuals. Neither blade surfaces nor the complete rig are resolved. These models exclude fluid interfaces, acoustics and heat transfer.

The separate [moving-blade path](docs/moving-blades.md) passes `BladeStudy` contours and graded `radial_faces` to `solve_passage`. It advances absolute velocities on an annular grid and projects with periodic Fourier transforms and a radial tridiagonal solve. The CLI can use the resulting pilot velocities for a second, refined solve. A single pitch, a simplified rig and approximate wall conditions limit what can be inferred from the numbers.

The [2D cascade](docs/cascade.md) shares the section geometry, neighbor indexing and periodic transform primitives. `solve_cascade` projects a planar staggered velocity field and blade fluxes together. `solve_panels` supplies an independent inviscid reference. The [viscous comparison](docs/cascade-reference.md) uses body-fitted triangles, a separate pressure solve and matched time windows. The CLI runs refinement and sensitivity cases concurrently and applies acceptance limits outside the kernel. The new wall and transport choices remain confined to this benchmark.

### Layer 6 — Grown shapes (`pkg/grow`, `bw.grow`)

A `Job` says what a part has to do: its room, what is always solid or always empty, what holds it, its loads and its volume. `Growth` finds the stiffest shape for that on equal cubes, `Race` does so from many starts and drops the losers, and `Growth.solid_part` puts a closed skin round the winner with walls and holes cut exactly. The solver (`Ladder`) is conjugate gradients with a multigrid of its own; it stores no matrix for the finest cubes. [How it works, what it was held to and what is missing](docs/grow.md).

### Layer 6 — General 3D flow (`pkg/fluid`, `bw.fluid`)

`Case.settle` solves steady incompressible flow, laminar or with the Spalart-Allmaras or k-omega SST model, on any grid of cells with flat sides, still or turning about z, with a joined sector or without. It is a coupled-by-correction finite volume method, second order in space. An aggregation multigrid (`System`, `Multigrid`) solves the pressure, so rounds and steps stay about level as cells are added. Stacks of thin cells beside a wall are solved in one go (`lines.blood`), so their thinness does not hold the run back.

`Block.mesh` gives graded blocks. `Room.fill` grids the space round or inside any `bw.solid.Solid` by itself: cubes within cubes, cut exactly along the surface, so cell volumes add up to the room less the solid. Each named face becomes a patch that takes a rim and reports its load. Walls thinner than a cell keep their two sides apart, except in the cells that hold their edges.

`Tunnel.blow` puts any solids in a wind tunnel and gives their forces: coarse grids first, each handing its flow to the next, until the forces hold still. It says when they do not. `Fan.run` does the same for an axial fan with its tip gap: `BladeRow` grids one passage from blade outlines, and turns with the blades near them. [Results against measurements](docs/fluid.md).

Tests hold it to exact pipe and turning-cylinder flow, a published lid-driven box and ball, NASA's flat plate, bump and NACA 0012 wing, a measured backward-facing step and, on a coarse grid, the Ahmed car body. Heat, compression and flow that changes in time are not in it.

### Layer 7 — Interop & Visual/Agent I/O (`pkg/io`, `app/bw`)
- **Scope (v0 implemented):** STEP from `bw.step`, binary STL from `bw.solid`, 3MF and text STL from `bw.io`, audits of all three, structured JSON diagnostic reports via `bw` CLI.
- **Questions about any STEP file (`app/bw`):** `inspect`, `pick`, `verify`, `compare` and `draw` read our files and foreign ones. `verify` never says CLEAN when a check could not run. Exit codes: 0 good, 1 faults or differences, 2 called wrongly, 3 something could not be checked, 4 bad file. `inspect` weighs by the true faces and says so where it could not. `catalog` finds calls by plain words in a list made from the source (`bw index`), which a test holds against the code; materials and standard parts are asked of the engine itself.
- **Next:** 3MF with units/materials, SVG 2D profiles, headless GPU orthographic/section renderer using Blood's `pkg/gpu`.
- **Oracle:** STEP imports into SolidWorks/FreeCAD as a valid closed solid with 0 faulty faces; binary STL exact byte-size & watertight check.
