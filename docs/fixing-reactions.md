# Individual actuator fixing loads

The full [housing strength check](../app/actuator/strength.blood) now
checks the screw section, projected wall pressure and pullout at each
of the six supports. It reports the lowest safety factor for each limit,
the governing fixing and its transverse and signed axial reaction.
The [shared-load calculation](../app/actuator/calculation.blood) still
runs independently. Quick runs that omit strength keep the original
calculation only.

## Rechecking the complete assemblies

**All ten full runs passed the three new checks.** The [run table](fixing-rechecks.csv) records each minimum safety factor, peak transverse moment and SHA-256 hashes of the assembly STEP and complete report. The eight distinct designs covered 6807 and 6808 bearings, four or six housing screws and milled or printed housings.

| Reproduction | Run identifiers | Previous findings | With individual reactions |
| --- | --- | ---: | ---: |
| [Milled goal](actuator-coverage.md) | `three` | 461 | 464 |
| [Four-screw search](actuator-roots.md) | `four` | 505 | 508 |
| [Six-screw search](actuator-roots.md) | `two` | 518 | 521 |
| [Two width grids](actuator-grid.md) | `grid-search`, `grid-24-search` | 518 | 521 |
| [Default and direct widths](actuator-search.md) | `actuator`, `direct11`, `direct115` | 518 | 521 |
| [Three](actuator-search.md) and [five widths](actuator-enumeration.md) | `winner`, `five` | 518 | 521 |

Each rebuild used `86c1c29`, two threads and the previous parameters or saved goal. All prior findings, parts lists, STEP, STL and 3MF files matched. The 8 / 11 mm direct build and both width searches returned byte-identical reports. The newer [milling comparison](actuator-milling.md#full-recheck) retained the milled winner with the same report.

The smallest reported factors were 13.43 for the screw section, 5.52 for housing wall pressure and 32.22 for pullout. **These checks do not resolve screw bending.** The mounting face, threads and clamp share the moment in unknown proportions. See the [load-sharing limits](fixing-flex.md) before interpreting those factors.

## What the fine mesh shows

For the printed 6 mm / 11 mm actuator at 15 N m and 200 N, the
shared-load calculation estimates 99.21 N sideways and 14.93 N axially.
On the 1.4 mm housing mesh, two different fixings govern.

| Limit | Fixing | Transverse N | Axial N | Stress MPa | Factor |
|---|---:|---:|---:|---:|---:|
| Screw section | 1 | 239.66 | −46.31 | 47.57 | 13.45 |
| Wall pressure | 1 | 239.66 | −46.31 | 4.70 | 5.54 |
| Pullout shear | 2 | 129.98 | +62.26 | 0.39 | 38.63 |

All three factors exceed the existing 2.50 target. The reactions act
on the housing. Fixing 1 is on +X and numbering increases toward +Y.
The six supports together react (−200, 0, 0) N. The moment about the
flange centre differs from (0, 0, 15000) N mm by 0.009627 N mm.

## How the check works

For one fixing let V be the transverse force magnitude and P the
absolute axial force. The screw stress is √(P² + 3V²) / 8.78 MPa
for loads in N. Both components must come from the same support.
Wall pressure is V / (D L) and pullout shear is P / (π D L).
Counting either axial direction checks shear transfer in both
directions. The calculation keeps the 640 MPa screw yield strength,
the half-strength allowance for printed layers, the 0.577 shear
multiplier and the original denominator floors for unloaded components.

| Housing | Modeled bore | Formula diameter D | Engagement L |
|---|---:|---:|---:|
| PETG-CF with example insert | 5.6 mm | 6.3 mm | 8.1 mm |
| Aluminum with tapped M4 | 3.3 mm | 4.0 mm | 6.0 mm |

Each support must be present by its wall name. The support centroid
and radius inferred from its integrated area must match the modeled
band within the hole cutter's 0.01 mm geometry tolerance. This checks
which surface carried the load. It does not set a manufacturing fit.
Missing, duplicate, foreign, misplaced, nonfinite or unbalanced
reactions fail the check. Both the support sums and the original
nodal sums must meet the existing force and moment limits.

## What remains unresolved

The solver gives moment about the centre of each supported band.
At the machine face it becomes `M + (band centre − face point) × F`,
where the face point is on that fixing axis. Fixing 1 has the largest
transverse moment there, 1151.88 N mm. The calculation does not
assign that moment to bolt bending. The seat, screw and contact
between the mating faces can share it. The [compliance study](actuator-compliance.md)
also shows sensitivity to joint stiffness. These averages cannot
bound [local peaks](actuator-peaks.md) or establish hardware clearance.

## Repeat

The small [regressions](../app/actuator/fixing_reaction_tests.blood)
add self-equilibrated loads that preserve global balance while
overloading the wall, screw or pullout check. A separate case would
falsely fail the screw by mixing peaks from two supports.
The second command also solves the fine housing mesh.

```sh
BLOOD_THREADS=2 blood test --release -k "fixing reactions" app/actuator
BW_FIXING_REACTIONS=1 BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 \
  nice -n 14 blood test --release --show-output --timeout 500 \
  -k "fixing reactions in the six by eleven production housing" app/actuator
```
