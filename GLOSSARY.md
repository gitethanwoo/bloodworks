# Bloodworks Canonical Glossary & Naming Contract

**One concept, one word.** Check this file before introducing any new `pub` type or function.

## Physical Units (Invariant Across Every Kernel)
- **Length / Position / Clearance / Deflection:** millimeters (`mm`, `f64`)
- **Area:** `mm²` (`mm2`)
- **Volume:** `mm³` (`mm3`)
- **Force:** Newtons (`N`, `n`)
- **Moment / Torque:** `N·mm` (`n_mm`)
- **Stress / Modulus:** Megapascals (`MPa` = `N/mm²`, `mpa`)
- **Density:** `kg/m³` (`kg_m3`)
- **Mass:** grams (`g`, `grams`)
- **Angles:** radians (`rad`) in solvers; degrees (`deg`) explicitly suffixed in DFM options

## Core Domain Nouns
- `Solid` — Closed triangle mesh in which every triangle names its true `Surface`
- `Surface` — Named plane, cylinder, cone, ball, ring or free form that triangles lie on
- `Patch` — Smooth surface of cubic pieces that a free form follows
- `Brep` — A solid as its true faces, edges and corners, without facets; made by `bw.step.trace`
- `PatchEdge` — One edge of a patch, as the cubic pieces that the patch itself has there
- `Import` — What a STEP file holds: its parts in their places, and notes on what was left out; made by `bw.step.read`
- `Curve` — Line, circle, ellipse or spline in which two faces of a `Brep` meet
- `Clearance` — Whether two solids are `Apart`, `Touching` or `Overlapping`, and by how much
- `Seating` — How a pin sits in a hole: how deep it gets, how much room is left, and whether a wall surrounds it
- `Landing` — What the pin meets first
- `Group` — Parts and their names in one order, for every check that takes a list
- `Palette` — The colours of the parts in a drawing
- `Handle` — A hole in one closed surface; `Health.holes` adds them up without the voids
- `Figure` — Points, lines, circles and arcs with constraints, solved to its true shape
- `Pose` — A turn, then a shift, of a part
- `Assembly` — Parts held together by mates
- `FreedomReport` — What can still move, and which constraints add nothing
- `Motion` — The ways in which one part can turn and slide
- `Walls` — Every place where a solid is thinner than a limit
- `Sketch` — Outline of lines and arcs to extrude, revolve or sweep
- `Sketch.Ramp` — How a groove's floor rises to the surface: `Curved` or `Straight`
- `Facets` — Whether the flats of a round lie inside it (`Under`) or outside (`Over`, for cutters)
- `Face` — True face of a `Brep`, named by its `Surface`
- `Tri` — Oriented triangle indexing into `Solid.verts`
- `Material` — Engineering material properties (density, Young's modulus, Poisson's ratio, yield strength)
- `PrintAudit` — Whether a solid can be 3D-printed as it stands: closed, seated, held up and thick enough
- `WallAudit` — Thinnest wall, and counts of thin places and sharp edges
- `MassProps` — Volume, mass, centre and inertia of a solid in one material
- `Inertia` — Tensor entries in g·mm², the mixed ones with the minus sign
- `BeamSection` — Area, second moment and furthest fibre of a cut through a beam
- `TetMesh` — A solid filled with tetrahedra: what the mesher makes and the stress solver takes
- `Field` — How long the edges of a mesh may be at each place
- `TetMesh.Quality` — How well shaped the tetrahedra of a mesh are: their least and greatest angle and worst aspect ratio
- `Middle` — The point halfway along a curved edge of a tetrahedron, on the true surface
- `openness` — How far a tetrahedron is from folding: 1 when straight, 0 or less when it folds
- `PrintRules`, `CncRules` — What a process allows; plain data with common shop defaults
- `Finding` — One fault a manufacturing check found: its rule, faces, place, value, limit and what to do
- `hollow` — Leaves only a `wall` of a solid; an `open` face has none, and a `rim` is where the wall ends beside a smooth one
- `Settled` — A solid with its corners moved onto its true surfaces; `LeftCorner` is one that stayed, and why
- `Sized` — The size of a rounding or flat between two faces: one for the whole edge, or several at stated places
- `Metric` — An ISO metric thread size, and the parts and holes that go with it
- `Limits` — The least and greatest deviation of a size, in mm
- `Fit` — How a bearing sits in its seat: press, slip or an ISO zone
- `Insert` — A heat-set threaded insert
- `Gear` — An involute gear, outer or ring
- `Meshing` — How two gears run together, with any faults named
- `CycloidDisc` — The lobed disc of a cycloidal drive
- `SweepReport` — Least gaps and collisions of an assembly while one joint moves through its range
- `PairGap` — The least gap between two parts over a motion, and where it is
- `Touch` — A named pair that is meant to touch, and how deep at most
- `MateWay` — The direction in which a mate was taken
- `PlayRange` — The least and most play over a range, with the proven `ceiling` that it never exceeds
- `PlayReport` — How far a part moves both ways before it touches, and what stops it
- `Stack` — Dimensions with limits, and a result that depends on them; `StackReport` has its worst case and spread
- `gauge` — Watches a distance or angle of an assembly without holding it; `limit` says how far it may go
- `StressStudy` — What `solve_stress` is asked: a material, `Support`s and `Load`s on named faces, and the element `Order`
- `StressResult` — Displacement, `Stress` and reactions at every node, with each largest value as a `Peak`
- `Stress` — The six pulls and shears at a point; `Principal` has the three without shear
- `Sparse` — Symmetric matrix that stores only what is not zero
- `BlockMatrix` — A `Sparse` matrix in blocks of three by three, one for each pair of nodes
- `LayerPlan` — How the unknowns of a stiffness matrix hang together, for making its coarser layers
- `Eigen` — Eigenvalues and eigenvectors of a small symmetric matrix
- `TopologyReport` — Corners, edges and faces of a `Brep`, and whether they close up; belongs to `bw`
- `CantileverFemResult` — Multi-element Euler-Bernoulli FEM result cross-checked against Roark's beam theory

## Closed Suffixes & Style Laws
- **`Spec`** — Input geometry/design definition (`LBracketSpec`)
- **`Options`** — Per-call defaulted configuration (`PrintAuditOptions`, `StepOptions`)
- **`Params`** — Live CLI/agent-overridable typed parameter bundle (`BracketParams`)
- **`Report` / `Result`** — Structured verification/analysis output
- **`Error`** — Typed failure enum (`LinearError`, `IoFormatError`, `OracleError`)
- **No sentinels:** Never use `0`, `-1.0`, or `0xFFFF_FFFF` for absent values; use `Option<T>`.
- **Zero `pub` exports in `*_tests.blood`**; every test file ends in plural `*_tests.blood`.
- **No `Copy` > 64 bytes:** Keep `@derive(Copy)` strictly ≤ 64 bytes.
