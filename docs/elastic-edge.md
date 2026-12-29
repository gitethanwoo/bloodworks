# Reading a peak at the end of a soft support

A finite spring stiffness does not bound every stress. For a stationary tangential spring,
the traction is `−shear × tangential displacement`. If the layer ends where this displacement
is nonzero, the traction jumps. Stress along the surface can then grow logarithmically as the
mesh is refined. [Liou and Sung](https://doi.org/10.1016/j.ijsolstr.2007.07.013) describe
this mechanism for an elastic half-plane. The collar below tests it in cylindrical geometry.

## A clipped insert collar and a uniform control

The [regression](../pkg/fea/elastic_edge_tests.blood) twists a local sleeve with free ends.
It has a 2.8 mm bore radius, 5.55 mm outer radius and 10 mm height. A bore spring covers
the last 8.1 mm, starting at z = 1.9 mm. The model uses E = 5200 MPa, ν = 0.38,
G = E / (2 (1 + ν)), and spring stiffnesses E/t and G/t for an assumed t = 0.35 mm.
These are illustrative layer properties. The test does not establish the strength of an
installed insert or its housing.

For a band of length L the outer torque is 2π × (2.8 mm)² × L × 1 MPa. With L = 10 mm
the whole bore is supported, and the exact radial shear is (2.8 mm / r)² MPa. The peak
von Mises stress is √3 MPa. At 0.9 mm mesh size and 14° turn the quadratic solution
gives 1.7412 MPa, with no edge warning.

For L = 8.1 mm, the independent separated torsion test
`insert collar exact uniform twist and partial support edge` finds a traction jump
J ≈ 2.158 MPa. At the edge, axial shear τzθ grows as −(J/π) ln N plus a bounded term.
At a fixed distance into the material the same component settles.

| Fourier modes N | τzθ at r = 2.8 mm (MPa) | τzθ at r = 2.85 mm (MPa) |
| ---: | ---: | ---: |
| 128 | −2.15185 | −1.39999 |
| 256 | −2.61803 | −1.43041 |
| 512 | −3.08522 | −1.43296 |
| 1024 | −3.55849 | −1.43301 |

The separate mesh study `insert collar clipped spring band against separated torsion`
found raw von Mises peaks of 2.777, 3.195, 3.634 and 3.835 MPa at 0.90, 0.55, 0.35
and 0.24 mm respectively. All four previously lacked a warning. The small regression
repeats the 0.90 mm case. Its 2.777 MPa peak now carries `HeldEdge` on `bore side`.
With `clear_of = 0.01` mm the retained peak of 2.517 MPa is still near that edge and
carries the same warning.

## What the warning checks

The [screen](../pkg/fea/elastic_edge.blood) sums tangential stiffness across overlapping
supports. It compares first and second barycentric moments against uniform coverage inside
each skin triangle, and mean stiffness across mesh edges with an outward turn below 80°,
excluding symmetry cuts. It samples tangential displacement over cut triangles and at three
points along aligned edges. A relative 10⁻⁹ threshold filters roundoff. Equal adjacent
patches, a purely normal spring or zero tangential motion alone do not trigger this warning.

The existing peak comparison includes tetrahedra touching a marked node. An unmarked
node reaching 99% of the peak suppresses the warning. The same comparison applies to
the nodes retained by `clear_of`. No additional nodes are removed. Stresses, displacements,
reactions and safety factors are unchanged.

This is a screen for possible singularities. Finite moments and samples can miss a small
transition or pick up motion close to an exact zero. An empty `suspect` does not establish
convergence. Check refinement at a fixed physical location and document any assumed
transition in the layer before interpreting a stress or a safety factor.

Run `blood test --release -k "elastic edge"` for the small sleeve, strip, adjoining patches
and pure compression controls.
