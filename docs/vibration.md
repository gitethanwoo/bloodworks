# Natural frequencies of a held solid

Use `bw.fea.solve_modes` to find the frequencies and shapes of the lowest undamped modes. The supports must prevent rigid motion. A mode shows how points move together. Its amplitude and sign do not predict the motion under a particular excitation.

```blood
let mesh = bw.tet.TetMesh.block(bw.solid.v3(200.0, 5.0, 10.0), (16, 2, 2))
let r = bw.fea.solve_modes(mesh, bw.fea.ModalStudy {
    material: bw.fea.Material.al_6061_t6()
    supports: [.Fixed { face: "left" }]
    count: 4
})?
let first_hz = r.modes[0].frequency_hz
```

The directions in `shape` correspond to `r.nodes`, including edge nodes. For display, add the vectors multiplied by a chosen distance in mm and draw the triangles in `r.skin`. The largest vector has length one. A repeated frequency admits multiple equally valid sets of mode shapes.

## Reproduce the checks

Run `blood test --release -k modal pkg/fea`. The inputs and tolerances live in [modal_tests.blood](../pkg/fea/modal_tests.blood).

### Cantilever bending in two directions

[Jérémy Bleyer's FEniCS example](https://comet-fenics.readthedocs.io/en/latest/demo/modal_analysis_dynamics/cantilever_modal.html) gives both Euler–Bernoulli beam frequencies and a separate 3D solid calculation with SLEPc. Interpreting the example in SI units gives a 20,000 × 500 × 1,000 mm beam, E = 0.1 MPa, density = 0.001 kg/m³, ν = 0, clamped on x = 0. These are benchmark parameters. The FEniCS values below come from the finer published mesh with 400 axial divisions and linear tetrahedra. Bloodworks uses quadratic tetrahedra with six per grid cell. All frequencies are in Hz.

| Grid or reference | First Y | First Z | Second Y | Second Z |
|---|---:|---:|---:|---:|
| 8 × 1 × 1 | 2.02368 | 4.04025 | 12.85110 | 25.38846 |
| 16 × 2 × 2 | 2.01932 | 4.03286 | 12.65759 | 25.06703 |
| 32 × 4 × 4 | 2.01852 | 4.03197 | 12.62273 | 25.02785 |
| Beam theory | 2.01925 | 4.03850 | 12.65443 | 25.30886 |
| FEniCS | 2.04991 | 4.04854 | 12.81504 | 25.12717 |
| Fine grid vs beam | −0.036% | −0.162% | −0.250% | −1.110% |
| Fine grid vs FEniCS | −1.531% | −0.409% | −1.501% | −0.395% |

The test checks the clamp, tip direction, decreasing change between successive refinements and both comparisons. The largest relative residual on the finest grid was 3.32 × 10⁻⁷ or less. That residual measures how well the discrete equations were solved. Mesh error is separate. Beam theory neglects shear deformation and rotary inertia, and the published linear solid results also vary with mesh size.

### Exact 3D longitudinal modes

A 100 × 10 × 10 mm rod has E = 100,000 MPa, density = 4,000 kg/m³ and ν = 0. The left end is held, the right free, and each long side constrained only along its normal. These conditions admit the exact 3D displacement `(sin(k x), 0, 0)`. Vanishing axial stress at the free end gives `cos(k L) = 0`. At a wave speed of 5,000 m/s the first three frequencies are 12,500, 37,500 and 62,500 Hz. On a 16 × 1 × 1 quadratic grid, each frequency agrees within 0.01% and each normalized displacement vector is within 0.003 of the exact shape after accounting for sign.

A single linear tetrahedron checks repeated frequencies analytically. With its base held and unit height, the apex has two equal shear stiffnesses and one axial stiffness. Its consistent mass is one tenth of the total mass in each direction. A separate test rejects loose solids, invalid density and impossible mode counts.

## Solver and limits

The solver assembles elastic stiffness K and consistent mass M in the local support directions, eliminating restrained directions from both. It integrates products of shape functions exactly for straight TET4 and TET10 elements. Curved TET10 mass uses a 14-point approximation. Density in kg/m³ is multiplied by 10⁻¹² to give inertia per mm³ consistent with N, mm and seconds.

Like the FEniCS example, the solver targets low frequencies by inverting at zero shift. Bloodworks factors K = L Lᵀ once and uses block iteration and Rayleigh–Ritz extraction on the symmetric operator L⁻¹ M L⁻ᵀ. Its largest eigenvalues are 1/ω². Each reported mode must satisfy ‖K u − ω² M u‖ / ‖ω² M u‖ ≤ 10⁻⁶ on the free directions within 80 iterations.

Request 1 to 16 modes. The direct solver limits each matrix to eight million stored lower-triangle entries after ordering by coordinate. Large meshes or tightly clustered modes can be refused. This version covers one homogeneous, isotropic solid with rigid or elastic supports. Free–free modes, bonded assemblies, preload, gyroscopic forces, damping, frequency response and transient forcing remain outside its scope.
