# Bloodworks Architecture & Verification Contracts

Bloodworks is structured into **8 clean-room layers** with strict module boundaries and objective mathematical oracles so independent agents can build, optimize, and verify each layer in parallel without introducing silent geometric drift.

## Core Laws

1. **Zero I/O in kernel packages (`caps: []`):** `bw.math`, `bw.geom`, `bw.fea`, and `bw.io` must never touch disk, network, wall clock, or random OS state. Everything is pure, deterministic, and trivially parallelizable.
2. **Semantic provenance over opaque IDs:** Every face, edge, and vertex in a B-rep carries a deterministic semantic path (e.g. `flange.bottom`, `web.back`, `bore("M4_mount").wall`). Downstream features and mates reference semantic selectors—never unstable array indices.
3. **No epsilon-guessing at topological decisions:** Orientation, coplanarity, and point-in-polygon tests use adaptive exact floating-point expansion arithmetic (Shewchuk `two_sum`/`two_prod`/`orient2d`/`orient3d`) rather than ad-hoc tolerances.
4. **Dual-Oracle Verification:** Every layer is gated by both:
   - **Internal Oracles:** `blood test` mathematical invariants (Euler-Poincaré, divergence-theorem mass conservation, NAFEMS/Roark analytical solutions, round-trip checks).
   - **External Differential Oracle:** `oracle/sw_oracle.py` validates STEP geometry, bounding boxes, volumes, and assembly interference against SolidWorks/Parasolid via `../astra-solidworks/code-mode/mcp`.

---

## Layer Blueprint

### Layer 0 — Exact Math & Solvers (`pkg/math`, `bw.math`)
- **Scope:** `Vec2`, `Vec3`, `Mat3`, `Mat4`, `Aabb`, adaptive exact predicates (`orient2d`, `orient3d`, expansion arithmetic via hardware FMA), dense Gaussian elimination with partial pivoting, symmetric positive-definite Conjugate Gradient (PCG).
- **Next:** `Quat`, dual numbers (forward-mode autodiff), `incircle`/`insphere`, CSR sparse matrix + incomplete Cholesky preconditioner.
- **Oracle:** Exact expansion identities on nearly-collinear/coplanar perturbations (`1e-15` offsets), linear solver residual `||Ax - b|| < 1e-11`, `Mat3 * Mat3.inv() == I`.

### Layer 1 — Analytic & NURBS Curves/Surfaces (`pkg/geom`, `bw.geom`)
- **Scope (planned expansion):** Lines, circles, arcs, planes, cylinders, cones, spheres, tori, B-splines/NURBS evaluation, analytic derivatives, closest-point projection, curve-curve and surface-surface intersection (SSI).
- **Oracle:** Analytic derivatives vs. autodiff/finite-difference; SSI curves satisfy both implicit surface equations `< 1e-12`.

### Layer 2 — Semantic B-Rep Kernel (`pkg/geom`, `bw.geom`)
- **Scope (v0 implemented):** Polyhedral & planar-face B-rep (`Solid`, `Face`, `Vertex`, `TriMesh`) with semantic tags per face, watertight half-edge pairing check, Euler-Poincaré characteristic (`V - E + F = 2(S - G)`), exact signed-tetrahedron divergence-theorem volume, surface area, centroid, and inertia tensor.
- **Next:** Full radial-edge / half-edge analytic B-rep supporting cylindrical, conical, toroidal, and NURBS faces directly.
- **Oracle:** Exact closed-form volume/centroid/inertia for boxes, cylinders, and L-brackets; SolidWorks `Import Diagnostics` + `measure()` differential volume match `< 1e-4`.

### The solid engine (`pkg/solid`, `bw.solid`)
- **Scope (implemented):** A `Solid` is a closed triangle mesh in which every triangle names its true surface: a plane, cylinder, cone, ball or ring, or a `Patch` of cubic pieces for drawn curves, smooth sweeps and slanting corners. `combine` joins, cuts and intersects; it refuses with `Error.Stuck` rather than return a wrong answer. Sketches, extrude, revolve, sweep, stacks and chamfers; wall thickness, clearance, passage, insertion and section checks; drawings and path-traced pictures.
- **State:** `bw.geom` still has a `Solid` of its own, used by the L-bracket, `bw.dfm`, `bw.fea` and `bw.io`. They are to move to `bw.solid`, and `check_interference` and `check_clearance` go then: they miss solids that coincide, nest or overlap flush.
- **Limits:** curved surfaces are cut as facets. No fillets, lofts, shells or constraint solver. A smooth sweep through unevenly spaced points can swing off its path.
- **House rules still open:** index sentinels (`PLN_NONE`, `CHK_NONE`) and the `pln_`, `chk_` and `shapes_` name prefixes.

### True solids and STEP (`pkg/step`, `bw.step`)
- **Scope (implemented):** `trace` turns a `bw.solid.Solid` back into its true faces, edges and corners (`Brep`). Triangles on one surface become one face. Two faces meet in the curve in which their surfaces really meet: a line, circle or ellipse, or else a cubic spline that stays within 1e-5 mm of both. Corners move onto every surface around them. `Brep.step` writes one part as STEP AP214, `assembly` many with names and colours.
- **Refuses:** when a corner would have to move more than 0.2 mm, no curve fits, or a facet is not on the surface it names, it fails with `Error.Stuck` and names the faces and the place.
- **Oracle:** `blood test` checks that every edge lies on both of its faces and is used once each way, and Euler-Poincaré with holes and hollows. Before the merge, Open CASCADE 8 read 42 awkward shapes and all 26 sconce parts as valid solids. Where the exact volume is known it agreed to 1 part in 40,000, or 1 in 1,000 where two equal rods cross.
- **Limits:** a face without a known surface, as in `Solid.of(mesh)`, is written as flat facets. Slivers thinner than 0.05 mm that only the facets have are dropped. There is no STEP reader. `bw.io` still has the flat-faced writer for `bw.geom`.

### Layer 3 — Feature & Boolean Engine (`pkg/geom`)
- **Scope (v0 implemented):** 2D profiles (`Profile2D`), prismatic `extrude`, `box_solid`, `cylinder_solid`, parametric M1 `l_bracket_solid`.
- **Next:** 2D geometric constraint solver (Levenberg-Marquardt / dogleg), exact B-rep Booleans (union/subtract/intersect with coplanar/tangent handling), revolve, sweep, loft, shell, rolling-ball fillets & chamfers.
- **Oracle:** Boolean algebra laws, volume conservation, randomized coplanar/grazing torture suite, SolidWorks feature-equivalence differential oracle.

### Layer 4 — Assemblies, Mates & Kinematics (`pkg/geom` → `pkg/cad`)
- **Scope (v0 implemented):** Broadphase AABB + narrowphase triangle-triangle interference detection (`interference_check`).
- **Next:** 3D mate constraint solver (coincident, concentric, gear/screw ratios, joint limits), swept motion envelopes, worst-case & Monte Carlo tolerance stack-up.
- **Oracle:** Analytical 4-bar & planetary gear kinematics; SolidWorks `Interference Detection` differential match.

### Layer 5 — Manufacturing & DFM Analyzers (planned `pkg/dfm`)
- **Scope:** Process rulebooks (FDM/SLA/SLS, 3/5-axis CNC, sheet metal, injection molding) + prefab fastener/bearing catalog (ISO metric, UTS, heat-set inserts, 608/6806 bearings). Checks: overhang angle, min wall thickness, internal corner radii / tool reachability, draft angles, undercuts.
- **Oracle:** Synthetic golden parts with known intentional defects and exact expected defect coordinates.

### Layer 6 — Physics & Structural FEA (`pkg/fea`, `bw.fea`)
- **Scope (v0 implemented):** Prefab engineering material library (PLA, PETG-CF, PA12-SLS, 6061-T6, 7075-T6, 304SS, Ti-6Al-4V); multi-element Euler-Bernoulli beam FEM solver (`solve_cantilever_fem`) with global stiffness assembly, Dirichlet BCs, deflection, bending moment, peak bending stress, and safety factor; Roark's analytical verifier.
- **Next:** Watertight surface → Delaunay tetrahedral mesher, 3D linear-elastic 4-node/10-node tetrahedral FEM (Von Mises stress, principal stresses, modal frequencies, steady-state thermal).
- **Oracle:** **Roark's & NAFEMS benchmarks** (cantilever beam tip deflection & root stress `< 1e-9` for beam FEM, `< 2%` for 3D tet FEM vs. NAFEMS LE1/LE10).

### Layer 7 — Interop & Visual/Agent I/O (`pkg/io`, `app/bw`)
- **Scope (v0 implemented):** ISO 10303-21 STEP AP214 `MANIFOLD_SOLID_BREP` exporter, ASCII & binary STL exporters, structured JSON diagnostic reports via `bw` CLI.
- **Next:** STEP AP242 reader (round-trip verification), 3MF with units/materials, DXF/SVG 2D profiles, headless GPU orthographic/section/stress-heatmap renderer using Blood's `pkg/gpu`.
- **Oracle:** STEP imports into SolidWorks/FreeCAD as a valid closed solid with 0 faulty faces; binary STL exact byte-size & watertight check.
