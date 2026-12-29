# Retest STEP face curves after export

At `097a237` the default writer reduced the number of paths with a sampled trim discrepancy from **41 to 39 of 365**. The two [ellipse plates](cylinder-uv.md) cleared all four flagged uses. The [drum](drum-curves.md) cleared six more, and its occurrence in the assembled fan cleared five. These were the only four files with changed bytes. Rebuilding them at `dfdf45d` reproduced their archived SHA-256 digests.

The [original audit](step-face-audit.md) compares a spatial edge with the point on its face at the same parameter. For samples above the imported edge tolerance, a second check asks how close that point comes to the whole trimmed edge. The counts below include repeated paths, both sides of seams and inner wires. They leave the historical [main](step-validation.csv) and [additional](step-extended.csv) replay results intact.

| Source and writer | Tested uses | Above at equal parameter | Off the edge | Near the edge | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: |
| Archived files | 121,384 | 863 | 758 | 98 | 7 |
| Rebuilt from source | 121,384 | 848 | 746 | 96 | 6 |
| Rebuilt with optional curves on parts | 121,384 | 728 | 626 | 96 | 6 |

[Optional curves](spline-support.md) changed one of 215 distinct part files. The sconce arm fell from 42 to 12 flagged uses. Its four copies account for the reduction of 120. The option applies to 348 single-part paths. Both rebuilt rows use the same 17 ordinary assemblies.

## What the numbers cover

Open CASCADE 7.9.3.1 via OCP found 1,044 occurrences, 24,357 faces, no invalid parts, no faulty faces and no import warnings in each row. We excluded 41 degenerate uses without a 3D curve. Matching by occurrence, face, wire, edge and orientation found no new flagged uses or increased edge tolerances in the changed exports. The largest relative volume change per occurrence was 1.20 × 10⁻⁷ or less by both Gauss and Gauss–Kronrod integration. These are numerical samples and volume comparisons. They cannot certify the entire trim or exclude interference.

Reading and retracing the archives gives a different baseline. At 0.01 mm all 232 distinct inputs could be traced, audited on export and reopened by Blood. At `dfdf45d` the first round trip changed edge or vertex counts on 13 inputs and produced 30 OCCT warnings across the 365 paths. The matched re-exports at `097a237` changed only the two ellipse plates by default, reducing the warning count to 28. The existing drum splines stayed intact. The circle check needs the original model. Across 121,424 tested uses, the equal-parameter counts were 860 before, 856 after and 736 with optional curves on parts.

The offline retest tables join `paths.csv` to `payloads.csv` by digest prefix. Use `first-read.csv` for round-trip effects and `changes.csv` and `uses.csv` for the writer comparisons. Supplementary controls are outside the 365 paths. At this revision all ten [graph bore](graph-bore.md) and [Rhino](graph-bore-rhino.md) examples retained four flagged uses each.
