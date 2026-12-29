# Bloodworks roadmap

**Goal** — Give an agent a brief or reference photos and get back an editable design, engineering evidence and the files needed to build and inspect it. A failed check should identify the part, the feature and the next useful measurement or edit.

**Review · 29 December 2026 UTC** — All 365 [STEP paths](docs/step-validation.md#coverage-beyond-the-main-request) imported in Open CASCADE without transfer warnings. Further checks passed for 354 and failed for eleven. The next external comparison is the [seven-file SOLIDWORKS handoff](docs/solidworks-handoff.md). **Hold R3 purchasing and machining.** Its [bearing shoulders](docs/turntable-bearing.md) conflict with the manufacturer’s mounting dimensions. The 3D rotor study also remains on hold pending 2D convergence.

[Current capabilities](#current-capabilities) · [Next milestones](#next-milestones) · [Hardware trials](#hardware-trials) · [How to verify progress](#how-to-verify-progress)

## Current capabilities

A checked box below records the scope actually exercised. For example, a CAD import can preserve a threaded assembly's shape while its screw envelopes still overlap. Retain both results.

| Area | Available | Boundary of the evidence |
| --- | --- | --- |
| [Geometry](ARCHITECTURE.md) | Sketch constraints, extrude, revolve, sweep, booleans, shells, [fillet junctions and setbacks](docs/blend-junctions.md), named faces and mass properties | Multi-edge junctions require compatible planes and contact radii. Some mass reports use facets. |
| [Freeform modeling](docs/freeform.md) | Degree 1–11 rational curves and surfaces, periodic nets, continuity, projection, pulling, intersections, cuts and sewing | Crossing and sewing can refuse shallow, folded or ambiguous geometry. Overlap and general self-intersection remain open. |
| [File exchange](docs/freeform-exchange.md) | STEP parts and assemblies, STL, 3MF and [3DM](docs/rhino.md) geometry including trimmed B-reps | Limited trim and entity types. No general Rhino document, instance or feature-history round trip. |
| [Assemblies](pkg/kin) | Mates, gears, threads, full-turn sweeps, backlash, tolerance stacks, wiring and tool access | Motion uses facets. Check posed solids and actual fits separately after import. |
| [Structural and thermal analysis](docs/heat.md) | Linear elastic TET4/TET10 stress, shear, conduction, expansion, free vibration and [loaded STEP queries](docs/load-cases.md) | Small displacement assumptions. Sharp restraints produce mesh-dependent peaks. No general frictional contact. |
| [Fluid mechanics](docs/flow-references.md) | Laminar cases, [3D flow and WALE](docs/flow-3d.md), actuator disks, moving blades, Cartesian and fitted cascades | Rotor pressure, efficiency and power are experimental. Acoustic comparisons require measurements. |
| [Manufacturing](docs/print-intent.md) | FDM and CNC checks, SQLite catalog, supplier evidence, callouts, sections, A3 sheets, offline instructions and inspections | Controls and limits require design inputs. Missing specifications, missing readings and adverse results remain distinct. |
| [Agent workflow](AGENTS.md) | Catalog, inspect, compare, verify, pick, draw, Rhino conversion, [live dimensions](docs/parameters.md) and bounded design searches | Edits require declared parameters. A successful rebuild is a preview until the requested checks run. |

## Next milestones

### 1. Intersect, trim and exchange freeform parts

- [x] Challenge [intersection topology](docs/intersections.md) with changed knot layouts, shallow branches, tangencies beside valid crossings and tiny edges. Require all branches or explicit uncertainty on the test cases.
- [x] [Project and pull curves](docs/projection.md) across folds, holes and periodic seams. Preserve distinct possible paths.
- [x] [Split and sew](docs/trim-sew.md) independently trimmed faces. Cut an opening through the base and saddle, check closed edge incidence, orientation and **88 mm³** volume, then reopen the result in a second kernel.
- [x] [Exchange trimmed solids](docs/freeform-exchange.md) through McNeel's 3DM library and Open CASCADE. Preserve rational arcs on supported square faces. The circular intersection produces a three-face solid. Keep the warped trimmed-bounds counterexample.
- [x] [Blend four or more straight edges](docs/blend-junctions.md) meeting at a common spherical contact and support setbacks. Rerun the [179 difficult STEP exports](docs/step-contacts.md), including the readback failures.
- [x] Reject a [crossing between mesh vertices](docs/trim-sew.md#crossings-between-mesh-vertices) on supported Bézier patches. Catch [off-grid dips](docs/trim-crossings.md) in rational and multi-span lids. Detect [zero wall at a clipped corner](docs/cut-walls.md) under changes of pose.
- [x] Cut [elliptical openings](docs/ellipse-trim.md) on affine faces, including a true oblique cylindrical bore. Detect [retained face overlap](docs/trim-sew.md#overlapping-faces) even inside the sewing tolerance, including [circular inserts](docs/curved-overlap.md).
- [x] Transfer a [closed bicubic wall in two panels](docs/step-panels.md) with an independent topology check and native rejoin. Retain the earlier single seam when a new path crosses an opening. Three consecutive [stand re-exports](docs/step-retrace.md) now pass. One rotated control retains a roof warning.
- [x] Drill a [round bore through translated curved caps](docs/graph-bore.md). Five examples passed independent STEP replay, including inclined and reversed cuts.
- [x] Identify [overlap across cubic trims](docs/cubic-overlap.md) and [crossing curved skins](docs/trim-folds.md) before seam welding. Round [two symmetric ridges and valleys](docs/blend-turns.md). All 35 saddle exports passed independent topology and volume checks.
- [x] Export [rotated elliptical openings](docs/rotated-ellipse.md) on affine plates to STEP. Transfer [curved caps with round bores](docs/graph-bore-rhino.md) through 3DM and STEP. Close [cone seams at nine poses](docs/step-poses.md). Preserve the 16 raw box failures alongside the [independent support measurements](docs/stand-bounds.md).
- [ ] Extend trimming to general conics and curved supports. Extend crossing and overlap checks beyond matching patches and handle asymmetric mixed turns. Check imported trim curves against their 3D edges. Reduce remaining [STEP seam repairs](docs/step-seams.md) without loosening the geometry tests. Preserve [zero-wall diagnostics](docs/cavity-walls.md) on rotated examples.

### 2. Make CAD verification repeatable

- [x] Bind [single and batch replays](docs/step-oracle.md) to STEP bytes. Check diagnostics, counts, bounds, placement, per-component volume and all reported interferences. Record missing measurements. Compare [fit depths](docs/fit-evidence.md) independently and retain every overlap failure.
- [x] Run an [Open CASCADE campaign](docs/step-validation.md) on the sconce, enclosures, planetary stage, drive, turntable and freeform parts. Require zero faulty faces and relative volume differences below 10⁻⁴. Preserve failed and incomplete cases, including integration disagreements.
- [x] Share [load cases](docs/load-cases.md) between `bw verify` and `bw pick`. [Compare bracket and arm probes](docs/stress-comparison.md) with independent plane and section calculations. Test the bracket with an independent [3D brick mesh](docs/bracket-reference.md). On the [imported brass arm](docs/arm-load-study.md) the section estimate differs by 4.07% at 90 mm and 30.58% at 100 mm near the bend.
- [x] Check [thermal bending and guide moments](docs/thermal-gradient.md) against exact fields. Reproduce the [6808 seat pressure](docs/seat-reference.md) under uniform support and show the end mismatch under partial support.
- [x] Prepare a [blind request for seven STEP files](docs/solidworks-handoff.md). Detect a deliberate swap of the two same-name assembly exports. Check [reader and build labels](docs/step-oracle.md) on return. All seven misplaced Open CASCADE records triggered mismatches when SOLIDWORKS was required. Convert [raw SI observations](docs/solidworks-observations.md) offline. A synthetic turn trips the pose checks. Actual SOLIDWORKS observations remain missing.
- [ ] Collect [SOLIDWORKS measurements](docs/step-oracle.md#collecting-a-solidworks-record-separately) on this revision, starting with five parts and both sconce assemblies. Add bridge automation for the same evidence contract. The separate live bracket test cannot stand in for a file import.
- [x] Solve [frictionless contact on the paired actuator seats](docs/seat-contact.md) at the assumed 5 µm radial fit and replay the pressure in 3D. The mean pressures converge while the largest edge value continues to rise. Check [side loading](docs/seat-lateral.md) and [moment balance](docs/actuator-equilibrium.md). On the [refined journal](docs/seat-resolution.md) the weakest sampled line retains 6.147–6.150 mm at a 1 µm fit with distributed load. At a 5 µm fit all opposed nodes compress.
- [x] Compare the [92-solid 6807 drive](docs/actuator-6807.md) to 34 prescribed fits. Each radial depth is in range. Replay retains all 34 interference failures.
- [x] Generate [actuator fit declarations](docs/actuator-schedule.md) for four drive variants. Compare radial interference with measured STEP solids independently of the raw pass or failure.
- [x] Use [reactions at six fixings](docs/fixing-reactions.md) in screw, wall and pullout checks. Compare [support compliance](docs/actuator-compliance.md), flag [spring ends](docs/elastic-edge.md) and verify [torque transfer](docs/elastic-transfer.md) against two independent solutions.
- [ ] Check local loads and deformation at the actual bearing seats, press fits and screw supports. Resolve the [partial bearing support](docs/actuator-fit.md) under load and compare with an independent 3D stress solve before relying on peaks.

### 3. Establish when fan predictions are trustworthy

- [x] Run the [full 16-passage study](docs/cascade.md#full-duration-refinement) through 512 cells per pitch, including half CFL, phase, marker spacing, drift, momentum and energy diagnostics. Publish [every check](docs/cascade-checks.csv) and [replay six saved fields](docs/cascade-replay.md) without rerunning the solver. **The default 512 study fails three checks.**
- [x] Build an independent [body-fitted viscous comparison](docs/cascade-reference.md), a [slip control](docs/cascade-slip.md) and [pressure and wake probes](docs/cascade-field.md). Quantify the [effect of the finite base](docs/cascade-method.md#the-blunt-trailing-edge) and the [pressure sampling error](docs/cascade-gradient.md). Reconstruct the [drag budget](docs/cascade-budget.md) and [locate advection work](docs/cascade-local.md) by two independent sums through 512 cells. [Interior momentum storage](docs/cascade-interior.md) accounts for less than 0.019% of the 256 to 384 drag change. Demonstrate [unwanted tangential transfer](docs/cascade-shear.md) through an impermeable test sheet and [prevent it on flat cuts](docs/cascade-traces.md). Replay the [four-run fitted study](docs/fitted-study.md) and compare [matched stations](docs/cascade-field.md#matched-16-passage-results). [Improving wall pressure on exact cases](docs/cascade-pressure.md) did not improve driven-case drag. A [forcing split](docs/cascade-drive.md) also fails the blade checks. [Splitting the trailing face](docs/cascade-leakage.md) reduces opposing fluxes but increases sensitivity to grid placement.
- [x] Resolve separate [blade openings](docs/cascade-cut-blade.md) and [pressure rows](docs/cascade-cut-pressure.md) in 2D experiments. Check [exact diamond flow](docs/cascade-cut-analytic.md), [tip errors](docs/cascade-tip-pressure.md), [transport](docs/cascade-cut-transport.md), [small-cell groups](docs/cascade-groups.md) and [momentum transfer](docs/cascade-moments.md).
- [ ] Converge the Cartesian and fitted references at [fixed physical stations](docs/cascade-fine.md) and matched windows. At 512 the corrected time-step change in drag is 0.043%. Grid changes remain **9.47% in lift and 104.58% in drag**, using the finer result as denominator. Require shrinking changes of at most 2% and 5%, half-CFL changes ≤1%, and all other checks.
- [ ] Only then port the wall treatment to the [3D rotor](docs/moving-blades.md). Compare pressure, shaft power and three wake velocities with [FAN-01](docs/fan01.md), accounting for hub, diffuser and stations.
- [ ] Test the [centring cap](docs/fan-centring.md) against the [0.100 mm possible rotor offset](docs/fan-location.md). Run the [desk fan trial](docs/fan-bench.md) at equal breeze 50 cm away. Measure USB input and sound under the recorded conditions before choosing a rotor arrangement.

### 4. Deliver a production print set

- [x] Carry revision, make or buy, datums, size limits, geometric controls and finish through [drawings and inspection](docs/print-intent.md). Check [five R3 metal parts](docs/turntable-inspection.md) and [two removable tools](docs/turntable-tools.md) with separate, initially blank records.
- [x] Review the [13-step sconce handoff](docs/assembly-instructions.md) and the [turntable kit](docs/turntable.md) without the design source. Correct unpictured purchases, fit callouts, fixture removal and access. The agent reviews did not involve physical assembly.
- [x] Trace [reviewed supplier options](docs/suppliers.md), reject unsupported length combinations and compare nominal insert drawings. Prepare the [IC1 insert coupon](docs/insert-coupon.md) with separate before and after records. The local catalog includes legacy examples without supplier verification.
- [x] Use the [bearing survey](docs/bearing-survey.md) to screen two oriented rings against mounting limits. Reject blank evidence and require independent release approval even for a feasible interval.
- [x] Test [raised annular supports](docs/turntable-support.md) and a [recessed wider bearing](docs/turntable-tolerance.md). The catalogued local diameter limits still permit bearing pairs with no common journal fit.
- [x] Fit a [trial motor coupling](docs/motor-coupling.md) and [keyed encoder mount](docs/encoder-trial.md) in the model. Check [paired insert readings](docs/insert-results.md) with blanks and synthetic controls. Actual parts and measured results are outstanding.
- [ ] Revise the [R3 spindle and housing interfaces](docs/turntable-bearing.md). The supplier and clearance intervals do not intersect. A [larger-bearing trial](docs/turntable-revision.md) fits the nominal stack but lacks verified ring support. The [best tested axial reserve](docs/turntable-intervals.md) is 0.050 mm and the radial constraints still conflict. Measure actual ring faces and confirm support and shield clearance before any machining release.
- [ ] Obtain controlled drawings and ratings for remaining purchases. Resolve [motor shaft and encoder conflicts](docs/actuator-motor.md) after the [direct substitution failed](docs/motor-trial.md) and the [sensor trial](docs/encoder-clearance.md) exceeded the alignment limit, confirm continuous torque and test insert coupons. The [drawing-sized M4 pilots](docs/insert-trial.md) miss the existing overlap limit. Have an independent builder record every ambiguous step and all as-built measurements.

### 5. Generalize autonomous redesign

- [x] Share [dimension discovery and edits](docs/parameters.md) across live designs and local clients. Preserve [camera, isolation, selection and explode state](docs/view-edits.md) through edits. Verify edited [sconce dimensions](docs/sconce-verification.md) with the same keys. Run the [engineering checks on saved edits](docs/preview-checks.md) for the enclosure, sconce and fan.
- [x] Run an independent powered-product design trial on a [170 mm product turntable](docs/turntable.md). Record assumptions, tool failures, follow-up reviews and interventions. Exercise [25 deck positions](docs/turntable-view.md) and placed library parts.
- [x] Repeat design search on the [enclosure](docs/enclosure-search.md). Reopen [selected and alternate results](docs/enclosure-view.md) for dimension edits. A 17 mm room target below 130 g selected a 35 mm printed case with 2.5 mm walls. The 40 mm milled target returned a constrained alternative. The independent enumeration covers the declared grid only.
- [x] Preview the [100-solid actuator](docs/actuator-view.md), reload a checked search result and edit both planet widths and the rear wall. A rebuilt preview still needs a fresh engineering run.
- [x] Share an [offline 3D review](docs/offline-review.md) in a single HTML file with view rotation, isolation and exploded positions. Inspect the embedded model and metadata before distributing it.
- [x] Preserve alternatives on [small actuator grids](docs/actuator-search.md) after a failed full check. After correcting the bearing moments, both three- and five-width searches selected 11 mm, saving 18.04 g over the default. The raw housing peak including excluded edges needs review.
- [x] Rebuild the [planetary stage](docs/planetary-view.md) across 20 sun tooth count and width combinations. [Full turns, loads and STEP readback](docs/planetary-grid.md) passed 4,808 checks. A ±0.020 mm bore error breaks the nominal bearing fit.
- [x] Reproduce a missed design over [five widths](docs/actuator-enumeration.md) and compare the corrected search with independent builds. Up to eight points now retain every formula survivor for a quick build.
- [x] Compare larger searches with [direct builds of 16 and 24 choices](docs/actuator-grid.md). Both found the lightest candidate on their grids. At 6 / 11 mm it weighs 1,829.73 g. The [local stress study](docs/actuator-peaks.md) puts the retained factor at 4.09, but the restraint edge reaches 12.33 MPa and a factor of 2.11 against a 2.50 target. Keep fabrication on hold.
- [x] Vary bearing, screw count and width across [four search roots](docs/actuator-roots.md). The lightest passing build uses 6807 bearings, four screws and 8 / 8 mm planets at 1,747.18 g. The unfiltered housing safety factor is 1.95 against 2.50. Keep fabrication on hold.
- [x] Carry a [drive or planetary stage](docs/preview-drives.md) and [turntable pose](docs/preview-turntable.md) from preview into engineering checks. Refuse [additional library parts](docs/preview-placements.md) that the verifier cannot reconstruct.
- [x] Recover a [nine-choice milled actuator](docs/actuator-coverage.md) after the first quick builds failed. Keep a wider case that the initial fallback missed.
- [ ] Extend parameter discovery beyond the supported examples. Repeat the handoff on a measured physical build.

**Later work** — Nonlinear contact and friction, fatigue and wear, sheet-metal unfolding, SubD, aeroacoustics, alternate CAD layouts and Metal acceleration. Use a hardware failure or a benchmark to prioritize each.

## Hardware trials

| Design | Evidence so far | Next decision |
| --- | --- | --- |
| [Sconce](app/sconce) | Y-up geometry, mechanical sequence, 23 visible parts, 26 in the full model. The 123 mm reference plate matches all three photo thresholds. The enlarged default misses them. | Resolve the drawing baseline before changing the default. Check wiring, access and assembly on a mock-up. |
| [Enclosure](app/enclosure) | Printed and milled cases pass internal geometry checks. The lid peak remains mesh-sensitive. | Measure the actual insert and screw seat. Verify the ±0.15 mm tolerance stack and cable squeeze. |
| [Planetary stage](app/planetary) | Calculated backlash 0.151–0.189 mm over a full turn against a 0.08–0.20 mm target. Tooth safety factor ≥7.8 at 2.5 N·m input. | Print a test gear and bearing seat. About 0.022 mm surface error can bind the worst case. Check a full turn after assembly. |
| [Actuator](app/actuator) | Baseline of 99 BOM units, 100 modeled solids including the motor shaft, 64:1, 15 N·m and 200 N radial design loads. Earlier SOLIDWORKS imports differed by up to 1.5 × 10⁻⁴ in relative volume. | Confirm motor data and the 29.8 arcmin worst-case play against 30 arcmin. Measure torque, heat, shock, wear and stiffness. |
| [USB fan](app/fan) | 31 parts, 60 mates, [lead and motor checks](docs/fan-handoff.md) and a [stand volume audit](docs/fan-stand-volume.md). The desk fan and FAN-01 are different machines. | Choose the motor and controls. Complete the USB-C circuit, guarding and mount. Verify alignment, retention and balance before testing power and noise. |
| [Turntable](app/turntable) | 42 modeled components with a 12 V drive, alignment sequence and R3 inspection drawings. | **Hold for bearing redesign.** Then measure fits and runout, dry-build and test starting torque, wiring, timing, vibration and temperature. |

## How to verify progress

1. **Internal** — Run `scripts/gate.sh --all` on the integrated revision. Test against an analytic answer and an adversarial case. Keep inputs and failing examples with the code.
2. **Independent** — For hard problems, split discovery, numerical implementation and independent challenge tests among agents. Agree on units, interfaces and acceptance criteria first. Compare against a separate CAD kernel, solver or published measurement before claiming external validation.
3. **Physical** — Record the as-built revision, measured deviations, test conditions and observations. Compare them with predictions and explain discrepancies before releasing fabrication guidance.

When a milestone changes, update its status, link the evidence and name the remaining uncertainty. Use the test output for the exact revision rather than a permanent test count. See [build commands](README.md), [implementation limits](ARCHITECTURE.md), [agent instructions](AGENTS.md) and the [previous milestone plan](https://github.com/gitethanwoo/bloodworks/blob/d1104f8634d977fa9697acda8023fb13641a048c/PLAN.md).
