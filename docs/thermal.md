# Stress from temperature

Give `bw.fea.solve_stress` or `solve_stress_parallel` a temperature at every original node of each heated solid. Mechanical loads and supports work as usual. The following bar is held against lengthening and can expand sideways.

```blood
let m = bw.tet.TetMesh.block(bw.solid.v3(20.0, 8.0, 6.0), (4, 2, 2))
let r = bw.fea.solve_stress(m, bw.fea.StressStudy {
    material: bw.fea.Material.steel_304()
    thermal: .Some(bw.fea.Thermal {
        expansion_per_k: 1.7e-5, reference_c: 20.0, temperature_c: Vec.filled(m.nodes.len(), 70.0)
    })
    supports: [
        .Along { face: "left", direction: bw.solid.V3.X }, .Along { face: "right", direction: bw.solid.V3.X }
        .Along { face: "front", direction: bw.solid.V3.Y }, .Along { face: "base", direction: bw.solid.V3.Z }
    ]
    loads: []
})?
```

Here the expansion coefficient is illustrative. The expected lengthwise stress is −164.05 MPa from −EαΔT. Removing the right support lets this bar grow 0.017 mm with zero stress. To use a solved field, pass temperatures in the same mesh's node order. Set `JoinedPart.thermal` separately on each additional solid. An omitted field means zero thermal strain in that solid.

## Equations and limits

The mechanical model is linear, isotropic and static. It uses a stress-free reference temperature and constant material properties for each solid. The same one-way formulation appears in the [FEniCS thermoelasticity example](https://comet-fenics.readthedocs.io/en/latest/demo/thermoelasticity/thermoelasticity.html). Mechanical deformation cannot change the heat flow. A mechanical bond alone implies no thermal boundary condition. Creep, yielding, thermal contact resistance and temperature-dependent coefficients are outside this stress model.

With bulk modulus K, set p = 3Kα(T − T₀). The stress tensor is Cε(u) − pI. Bloodworks integrates p times the gradient of each displacement shape function on the right-hand side, using the same quadrature as stiffness. A bond adds the negative of the weighted thermal traction acting on the displacement jump. Support reactions use the full residual. Joint forces, nodal normal stresses and principal stresses include the pressure correction. External load totals exclude the thermal terms.

Temperature is linear in the four reference corner weights for both TET4 and TET10. At an edge midpoint the solver takes the average of the endpoint temperatures, even on curved elements. Use enough elements to resolve the temperature gradient separately from the displacement field.

## Independent reference

[Itasca's FLAC3D hollow-cylinder verification](https://docs.itascasoftware.com/pfc600/flac3d/zone/test3d/Thermal/HollowCylinderConduction/hollowcylinderconduction.html) gives the boundary conditions, numerical setup and analytical solution from W. Nowacki, *Thermoelasticity* (1962). The stress test prescribes the exact conduction profile T(r) = 100 ln(2000/r) / ln(2) °C for r in mm, isolating the mechanics. The quarter cylinder has a 1 m bore radius, 2 m outer radius and 0.1 m axial length. Its end planes cannot move axially. The radial cut planes have symmetry supports. The reference temperature is 0 °C, K = 48 GPa, G = 28 GPa and α = 5.4 × 10⁻⁶ /K.

Both meshes use straight-sided quadratic tetrahedra. Counts are radial × angular × axial subdivisions, six tetrahedra per cell. Each error is the largest absolute discrepancy over all original mesh nodes divided by the largest absolute reference value of the same component at those nodes. This keeps the comparison defined where radial stress vanishes.

| Mesh | Radial error | Hoop error | Axial error | Bore hoop (MPa) | Bore axial (MPa) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6 × 18 × 1 | 5.071% | 1.061% | 0.1203% | −30.8984 | −45.9301 |
| 12 × 36 × 1 | 1.518% | 0.328% | 0.0684% | −31.1272 | −45.9515 |
| Nowacki | — | — | — | −31.2296 | −45.9648 |

Run `blood test pkg/fea --release -k thermal`. The tests also check free and constrained expansion, cooling, mechanical superposition, hydrostatic stress on curved tetrahedra, a bond with dissimilar meshes and heating on one side, serial and parallel agreement, and invalid input. These are numerical verification cases. They do not establish real material properties or validate a particular design.
