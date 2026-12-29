# Bloodworks roadmap

**Goal** — Give an agent a product brief or reference photos and get back an editable design, the evidence behind its engineering decisions, and the files someone needs to build and inspect it. A failed check should identify the part, the offending feature and the next useful measurement or edit.

**Current priority** — Finish one freeform workflow from intersecting two surfaces to cutting a usable part. Prove the result in a second CAD kernel. In parallel, settle the blade benchmark and make the manufacturing handoff repeatable.

[Current capabilities](#current-capabilities) · [Next milestones](#next-milestones) · [Hardware trials](#hardware-trials) · [How to verify progress](#how-to-verify-progress)

## Current capabilities

“Available” means the code and regression tests are in this tree. “Experimental” means results require further checks before a design decision. Each row names the boundary of the evidence.

| Area | Available | Remaining limit |
| --- | --- | --- |
| [Geometry](ARCHITECTURE.md) | Sketch constraints, extrude, revolve, sweep, booleans, shells, variable fillets and chamfers, named faces, mass properties | Four-or-more-edge fillet junctions and setbacks. Some mass reports still use facets. |
| [Freeform modeling](docs/freeform.md) | Degree 1–11 rational curves and surfaces, knot insertion, elevation, lofts, periodic nets, UV trims, G0/G1/G2 checks and sewing complete rectangular faces | [Surface intersections](docs/intersections.md) are experimental. General trimmed-face sewing and overlapping surfaces remain open. |
| [File exchange](docs/rhino.md) | STEP parts and assemblies, STL, 3MF, standalone Rhino curves and surfaces. McNeel's library checked 4,326 sample points across 3DM files. | Trimmed 3DM B-reps, instances and document metadata. Higher-degree and rational faces use bounded bicubic fitting on the STEP path. |
| [Assemblies](pkg/kin) | Mates, gears, threads, full-turn sweeps, backlash, worst-case and statistical tolerance stacks. Checks for wire paths, insertion and tool access. | Motion clearances use facets. Verify poses, interference and mate behavior independently after exchange. |
| [Structural and thermal analysis](docs/heat.md) | Linear static stress including shear, TET4/TET10 elements, steady conduction, thermal expansion and free vibration. Reference cases run with `bw fea-test`. | Small displacement assumptions. A sharp support can produce mesh-dependent peak stress. No general nonlinear contact solver. |
| [Fluid mechanics](docs/flow-references.md) | Laminar reference cases, [3D flow and WALE](docs/flow-3d.md), actuator disks, rotating blades and a [2D cascade](docs/cascade.md) | Moving-blade pressure, efficiency and power remain experimental. Noise prediction is unvalidated. |
| [Manufacturing](pkg/sheet) | Print and three-axis CNC checks, SQLite parts library, stocked fastener lengths, hole and thread callouts, sections, A3 sheets, exploded parts lists and [part pages](app/pages) | General tolerances, datums, geometric tolerances and surface finish need explicit design input. Verify bought parts against supplier data. |
| [Agent workflow](app/bw) | `catalog`, `inspect`, `pick`, `verify`, `compare`, `draw`, `rhino`, a [live viewer](app/view), and goal-driven [actuator search](app/actuator) | `verify` checks geometry and selected manufacturing rules. It has no load case. `pick` does not report stress. Parameter editing varies by design. |

## Next milestones

### 1. Intersect, trim and exchange freeform parts

**In progress.** [Analytic cases](pkg/solid/intersect/challenge_tests.blood) cover open cuts, disconnected branches, interior loops, rational surfaces, seam crossings and shallow intersections. A [round-trip test](pkg/step/intersection_tests.blood) uses the same loop to trim both faces and exports a solid from the planar side. Bloodworks reads it back and checks volume. This is internal evidence.

- [ ] Recheck topology under tighter tolerances and changed knot layouts. A shallow three-branch cut must return all branches or an explicit uncertainty. Preserve regressions for tangencies beside valid crossings and tiny edges near mesh corners.
- [ ] Project a 3D curve onto a surface along a direction and pull one to the nearest point. Test folds, multiple valid hits, holes and a periodic seam. Report ambiguity to the caller.
- [ ] Split faces along open cuts, classify retained loops and sew independent trimmed faces. Test a through-hole crossing two faces. Require exactly two incident faces per closed edge, no gaps, no self-intersection and the expected volume.
- [ ] Exchange trimmed B-reps in 3DM. Check face count, loop orientation, units and geometry against McNeel's reader. Reopen the STEP solid independently and compare topology and volume.
- [ ] Extend corner blends to four or more edges and setbacks. Recheck the difficult STEP fixtures with an external kernel and turn any silent loss into a diagnostic.

### 2. Make CAD verification repeatable

**Next.** The [live oracle](app/bw/oracle.blood) creates a bracket in SOLIDWORKS. The actuator STEP import used a separate script. Neither proves arbitrary exported assemblies import correctly.

- [ ] Feed the actual exported STEP file to SOLIDWORKS through the bridge. Record import diagnostics, component and body counts, bounding boxes, poses, volumes and interference pairs. Distinguish skipped checks from passes.
- [ ] Start with five sconce parts, then the full assembly, enclosure, planetary stage and actuator. Require zero faulty faces and relative volume error below 10⁻⁴. Investigate differences at spline gear flanks before changing that target.
- [ ] Add a load case to `bw verify` and stress queries to `bw pick`. Name supports, loads, material and mesh in the report. Compare the bracket and sconce arm with an independent solver and check convergence away from support singularities.

### 3. Establish when fan predictions are trustworthy

**Experimental.** The [short refinement study](docs/cascade.md) changed lift by 2.71% and drag by 14.36% between the two finest grids. The full-duration 256-cell studies also failed the mesh checks. A plausible lift-to-drag ratio on one grid cannot settle the issue.

- [ ] Obtain a body-fitted viscous reference for the same section, incidence, solidity and operating point. Compare pressure around the blade, wake momentum deficit and integrated forces over matched averaging windows.
- [ ] Run the [full cascade study](docs/cascade.md#when-to-trust-the-numerics). Require shrinking mesh changes of at most 2% in lift and 5% in drag, at most 1% change at half CFL, and passing placement, drift, mass and energy checks.
- [ ] Only then port the wall treatment to the [3D rotor](docs/moving-blades.md). Compare pressure, shaft power and all three wake velocities against [FAN-01](docs/fan01.md). Account for the hub, diffuser and measurement stations.
- [ ] Separately test the desk fan at equal air speed 50 cm away. Measure electrical input and sound under repeatable conditions before choosing a rotor arrangement for quietness.

### 4. Deliver a production print set

- [ ] Carry datums, dimension tolerances, GD&T and surface finish from design intent to drawing, part page and inspection report. Flag missing values. Show purchased versus fabricated parts and the revision of each.
- [ ] Verify dimensions and ratings against supplier data. Keep the source and revision with each library entry. Reject unavailable combinations of size and length.
- [ ] Give someone the interactive instructions, drawings and BOM without the design source. Record every orientation, fastener, tool or fit they have to guess. Feed those failures back into checks and instructions.

### 5. Generalize autonomous redesign

- [ ] Unify parameter discovery and edits across designs. Preserve camera, selection, hidden parts and assembly step during live edits. Add drag-to-edit dimensions and expose the same operations to chat and voice.
- [ ] Run a blind trial on a new powered product. Have an agent identify power, controls, assembly sequence, material choices and clearances from the brief. Record assumptions, failed calls, corrections, elapsed time and human interventions.
- [ ] Repeat the actuator optimization workflow on a second product. Require a feasible design with a reproducible verification bundle, or an explanation of the limiting constraint and the nearest feasible alternative. Compare with an independent search before claiming an optimum.

**Proposals for later work** — Nonlinear contact and friction, fatigue and wear, sheet-metal unfolding, SubD, aeroacoustics, alternate CAD layouts and Metal acceleration. Prioritize these when a hardware trial exposes a need and a benchmark can show the change helped.

## Hardware trials

These are recorded results from earlier trials. Rerun the relevant case when inputs or geometry change. A successful file import leaves manufacturing and physical performance to be tested.

| Design | Evidence so far | Next decision |
| --- | --- | --- |
| [Sconce](app/sconce) | Photo-derived assembly, wire and access checks, Y-up geometry, STEP export, viewer and drawings | Compare the current revision in SOLIDWORKS. Verify wire bends, tool access and assembly sequence on a physical mock-up. |
| [Enclosure](app/enclosure) | FDM and CNC variants pass internal checks. Open CASCADE read the solids. Printed lid peak stress varies with mesh at a sharp seat. | Check both versions in SOLIDWORKS and test the screw seat. Verify fit across the ±0.15 mm tolerance stack. |
| [Planetary stage](app/planetary) | Over a full turn, calculated backlash stays within 0.151–0.189 mm against a 0.08–0.20 mm target. Tooth safety factor ≥7.8 at 2.5 N·m input. | Print a test gear and bearing seat first. About 0.022 mm surface error can bind the worst case. Check the assembled stage through a full turn. |
| [Actuator](app/actuator) | 99-part design, 64:1, 15 N·m and 200 N radial design loads. SOLIDWORKS opened 40 part files and the assembly. Largest relative volume difference reached 1.5 × 10⁻⁴. | Confirm motor data before building. Estimated torque margin is only 16% and worst-case play is 29.8 arcmin against a 30 arcmin limit. Measure torque, heat, shock, wear and assembly stiffness. |
| [USB fan](app/fan) | 31 parts and 60 mates from a single photo. Size, motor, back and foot include design assumptions. The bench fan and FAN-01 are different machines. | Verify selected motor, USB-C power path, switching, speed control, balance and mounting. Build and measure flow, power and noise. |

## How to verify progress

1. **Internal** — Run `scripts/gate.sh --all` on the integrated revision. Test against an analytic answer and an adversarial case. Keep inputs and failing examples with the code.
2. **Independent** — For hard problems, split discovery, numerical implementation and independent challenge tests among agents. Agree on units, interfaces and acceptance criteria first. Compare against a separate CAD kernel, solver or published measurement before claiming external validation.
3. **Physical** — Record the as-built revision, measured deviations, test conditions and observations. Compare them with predictions and explain discrepancies before releasing fabrication guidance.

When a milestone changes, update its status, link the evidence and name the remaining uncertainty. Use the test output for the exact revision rather than a permanent test count. See [build commands](README.md), [implementation limits](ARCHITECTURE.md), [agent instructions](AGENTS.md) and the [previous milestone plan](https://github.com/gitethanwoo/bloodworks/blob/d1104f8634d977fa9697acda8023fb13641a048c/PLAN.md).
