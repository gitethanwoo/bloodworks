# Complete spherical faces in STEP

A whole spherical wall has no physical edges. Bloodworks keeps one face with no corners or edges in the traced model. The [STEP writer](../pkg/step/write.blood) adds a single point boundary to the file. The point lies at the north pole of the written surface frame, one radius along its positive axis from its centre. A clipped sphere keeps its original boundary curves.

## Why one point works

[ISO 10303-42, clauses 5.5.14 and 5.5.19–20](https://www.steptools.com/stds/smrl/data/resource_docs/geometric_and_topological_representation/sys/5_schema.htm) requires a face to have at least one bound. For a closed spherical surface, a lone vertex loop covers the full surface. The face’s `same_sense` flag determines the orientation. The writer keeps that flag true on the outside of a ball and false on a spherical cavity.

The [advanced face rules WR7 and WR8](https://www.steptools.com/stds/smrl/data/resources/aic_topologically_bounded_surface/aic_topologically_bounded_surface.htm) and the [AP214 EXPRESS schema](https://github.com/stepcode/stepcode/blob/develop/data/ap214e3/AP214E3_2010.exp#L1326-L1334) allow a `FACE_BOUND` to refer to a `VERTEX_LOOP` whose `VERTEX_POINT` uses a `CARTESIAN_POINT`. [ProSTEP agreement 13, issue 023](https://www.steptools.com/stds/impforum/isslog.pdf#page=65) recommends the north pole. A cylinder still needs end trims. A torus requires cuts around its handle.

## Checks

Run `blood test --release -k "STEP complete sphere"`. The [tests](../pkg/step/seams/sphere_tests.blood) follow the references from each spherical face to its Cartesian point, check orientation and position, then read and trace the result again.

[OCCT 7.9.3](https://github.com/Open-Cascade-SAS/OCCT/blob/V7_9_3/src/StepToTopoDS/StepToTopoDS_TranslateFace.cxx#L580-L605) builds its own edges for a sphere with one vertex loop. Imported edge counts can therefore differ from file counts. In a before-and-after import of the [179 contact fixtures](step-contacts.md) with OCCT 7.9.3.1, only `case-3.step` and the nine `plain-*.step` files changed. All ten imported without the previous empty-boundary and natural-boundary warnings. Every measured volume, bounding box, body count and topology count was unchanged. Other transfer warnings remain in the set.
