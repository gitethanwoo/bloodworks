# Load transfer at the end of an insert

In the [local twist model](actuator-compliance.md), the first 0.35 mm of the bore
carries **28.47 N mm with an abrupt support and 16.85 N mm with a smooth start**.
The total torque is 399.0074 N mm in both cases. A second calculation on a grid
agrees within 0.018% at both gauge lengths. The abrupt edge still has an
[unbounded stress](elastic-edge.md).

These checks verify a local elastic calculation. The spring properties and taper
are assumptions. They do not establish the response of the installed insert, the
blind floor or the whole housing. The [housing peak and fabrication hold](actuator-peaks.md)
remain unchanged. No procurement or design limit changes.

## Two fixed areas

Use the through collar of the 6 mm / 11 mm study, with bore radius a = 2.8 mm,
outer radius b = 5.55 mm and height H = 10 mm. Apply a uniform torque per unit
height on the outside and leave both ends free. The band starts at s = 1.9 mm.
The illustrative PETG-CF model has G = 1884.06 MPa and full shear stiffness
k = G / 0.35 mm. In pure twist the normal springs carry no load.

Let x = z − s. Before engagement the stiffness fraction χ is zero. Compare an
immediate step to full stiffness with a raised cosine over ℓ = 0.35 mm, the
assumed layer thickness. For 0 ≤ x ≤ ℓ the smooth fraction is
`χ = (1 − cos(πx/ℓ)) / 2`. It stays at one beyond ℓ. Both endpoint slopes
vanish. This differs from the linear ramp in the earlier analytical control.

For angle φ and tangential motion aφ at the bore, integrate the reaction magnitude
over the full circumference and a fixed length g, measured from s in every case.

```text
B(g) = 2π a³ k ∫[s,s+g] χ(z) φ(a,z) dz
mean tangential traction = B(g) / (2π a² g)
```

The gauges are nested. The first 1 mm includes the first 0.35 mm. Means below
use the whole nominal area, including any unloaded portion.

| Start | B(0.35) in N mm | Mean in MPa | B(1) in N mm | Mean in MPa |
| --- | ---: | ---: | ---: | ---: |
| Abrupt | 28.4712 | 1.6514 | 68.7675 | 1.3960 |
| Raised cosine | 16.8520 | 0.9774 | 61.1398 | 1.2412 |
| Delayed step | 16.1068 | 0.9342 | 60.5641 | 1.2295 |

The taper reduces integrated stiffness as well as removing the jump. To separate
these effects, delay the step by ℓ/2, matching the taper's equivalent full length
of 7.925 mm. Keep the original torque and both gauge endpoints. The delayed
step comes within 0.95% of the tapered 1 mm result while retaining a 2.237 MPa
traction jump. Agreement on a resultant cannot establish a finite local peak.

## Convergence and section balance

The [modal calculation](../app/actuator/collar_transfer_tests.blood) uses the
[separated radial solution](../app/actuator/collar_tests.blood) and integrates
the stiffness-weighted cosines analytically. On the rise, a mode of wave number
q contributes half the ordinary cosine integral minus one quarter of each
integral at q ± π/ℓ, all starting at phase qs. The zero difference frequency
uses its constant limit. From 256 to 512 modes the two abrupt gauge torques
change by 0.0122% and 0.0031% or less. Both smooth changes are below 0.0001%.

The [finite-volume calculation](../app/actuator/collar_cells_tests.blood) instead
balances torque on a grid of radii and axial cell centres. It has no Fourier
modes, radial ODE integration or tetrahedral shape functions. Per radian the
conductance between radii u and v is `2G Δz / (u⁻² − v⁻²)`. Between axial
neighbours the conductance across a radial cell spanning p to r is
`G (r⁴ − p⁴) / (4 Δz)`. The bore spring adds `a³ k χ Δz` at the cell centre.
Radial spacing increases away from the bore. All gauge cuts coincide with grid
planes. With the entire bore supported, both methods recover the uniform
1 MPa traction result `B(g) = 2π a² g` to within 10⁻⁷ N mm.

Compute the torque Q on every axial cut separately from the angular gradient.
Positive Q acts on a face with normal +Z. The free end and the applied torque
T give the following balance.

```text
Q(z) = 2π G ∫[a,b] r³ ∂φ/∂z dr
Q(s) = −T s/H = −75.8114 N mm
Q(s+g) = B(g) − T (s+g)/H
```

The worst imbalance over all cuts was below 2.5 × 10⁻⁹ N mm. Torque columns
below are in N mm. The last column is axial shear at the bore at z = s.

| Start | Radial intervals × axial cells | Δz in mm | B(0.35) | B(1) | τzθ in MPa |
| --- | ---: | ---: | ---: | ---: | ---: |
| Abrupt | 10 × 200 | 0.05 | 28.5464 | 68.8786 | −2.263 |
| Abrupt | 20 × 400 | 0.025 | 28.4894 | 68.7949 | −2.807 |
| Abrupt | 40 × 800 | 0.0125 | 28.4748 | 68.7736 | −3.324 |
| Smooth | 10 × 200 | 0.05 | 16.8954 | 61.2553 | −0.990 |
| Smooth | 20 × 400 | 0.025 | 16.8635 | 61.1692 | −0.987 |
| Smooth | 40 × 800 | 0.0125 | 16.8549 | 61.1472 | −0.985 |

Both gauge errors decrease at each refinement. The smooth edge approaches
the 512-mode value of −0.9842 MPa. In the abrupt case the final refinement
adds 0.517 MPa in magnitude, near the logarithmic prediction of 0.476 MPa.
There is no converged abrupt edge stress to use in a safety factor.

## What the 3D model resolves

The [3D check](../app/actuator/collar_band_tests.blood) uses 10,863 quadratic
tetrahedra at 0.9 mm sizing and 14° turn. It splits the bore into grips at the
gauge boundaries. Each grip contributes its moment plus the cross product of
its centre position with its reaction force, referred to the bore axis.
For the taper trial seven 0.05 mm bands use the raised cosine at their
midpoints. Each band has constant stiffness and introduces a small step.
The modal solution of this actual staircase gives 16.8702 and 61.1555 N mm.

| 3D support | B(0.35) in N mm | B(1) in N mm | Raw von Mises in MPa | Retained in MPa | Raw and retained warnings |
| --- | ---: | ---: | ---: | ---: | --- |
| Abrupt | 29.6153 | 69.3825 | 2.7768 | 2.5170 | `HeldEdge` |
| Seven bands | 17.3653 | 61.6984 | 2.6274 | 2.0448 | `HeldEdge` |

Against their corresponding modal laws, the short-gauge errors are 4.02% and
2.94%. Both long-gauge errors are below 0.90%. This is a single 3D grid.
It cannot establish convergence of the wall stresses or simulate a genuinely
continuous taper.

The 0.01 mm `clear_of` diagnostic skipped 1,393 nodes in each banded trial.
Counting nodes at that distance from the ideal cylindrical band or either
loaded outer rim gives 1,695. The [distance filter](../pkg/fea/reading.blood)
uses flat facets and straight rim segments. Such a small exclusion is sensitive
to their geometry. The independent count changes no peak, mask or warning.

Run the four checks with the following command. They load no full housing mesh.

```sh
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 nice -n 10 blood test --release --show-output -k "collar transfer" app/actuator
```
