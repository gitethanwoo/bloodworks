# From heat sources to stress

Use the same mesh for both solves. Set conductivity and expansion from the material data for the temperature range of interest. These inputs illustrate a plate with a heated face and an exposed surface.

```blood
let mesh = bw.tet.TetMesh.block(bw.solid.v3(20.0, 8.0, 10.0), (5, 3, 3))
let heat = bw.fea.solve_heat(mesh, bw.fea.HeatStudy {
    conductivity_w_m_k: 10.0
    boundaries: [
        .Flux { face: "left", inward_w_m2: 10000.0 }
        .Convection { face: "right", h_w_m2_k: 500.0, ambient_c: 15.0 }
    ]
})?
let stress = bw.fea.solve_stress(mesh, bw.fea.StressStudy {
    material: bw.fea.Material.steel_304(), loads: []
    supports: [.Fixed { face: "left" }]
    thermal: .Some(bw.fea.Thermal {
        expansion_per_k: 1.7e-5, reference_c: 20.0, temperature_c: heat.temperature_c
    })
})?
```

The temperature falls linearly from 55 °C to 35 °C. The clamp keeps the hot end from expanding. Stress at the clamp rim is mesh dependent.

## Inputs and outputs

- Use `.Temperature { face: "left", celsius: 55.0 }` when the face temperature is known. Conflicting values at a shared node are an error.
- Positive flux adds heat. `source_w_m3` adds uniform internal generation. Unlisted faces are insulated. Every connected piece must have a temperature or a positive convection coefficient.
- The result gives temperatures in original node order, the vector heat flux in W/m² per tetrahedron, and signed watts supplied at each prescribed node. Summing `supplied_w` over the hot boundary gives its input power, including the contributions from shared edges.
- This is steady conduction in a homogeneous isotropic solid with straight four-node tetrahedra. The thermal solve ignores curved edge midpoints. Refine curved surfaces and steep gradients. Convection needs a supplied film coefficient. There is no transient heat storage, radiation, fluid coupling or conduction across separately meshed bonded parts.

## Reproduce the comparisons

```sh
blood build bw.main --release -o target/bw
./target/bw fea-test
./target/bw fea-test --json
```

Each run solves the coarse and fine grids from scratch. Exit 1 indicates a fine-grid error above the printed limit. Exit 3 means a solver could not complete. The limits are regression thresholds for these cases.

**Conduction with convection.** The [FEniCSx weak form](https://jsdokken.com/dolfinx-tutorial/stable/chapter3/robin_neumann_dirichlet.html) puts the surface film term on both sides of the system. In Bloodworks a flat triangle contributes h A / 12 times a matrix with 2 on the diagonal and 1 elsewhere. NAFEMS T4 uses a 600 × 1000 mm plate, conductivity 52 W/(m K), bottom at 100 °C, insulated left edge and convection at 750 W/(m² K) to 0 °C on the top and right. [ANSYS C6](https://ansyshelp.ansys.com/public/Views/Secured/corp/v252/en/ans_vm/Hlp_V_VMC6.html) compares mesh refinements. [COMSOL](https://doc.comsol.com/6.4/doc/com.comsol.help.models.mph.heat_convection_2d/heat_convection_2d.html) gives 18.25 °C as the reference and reports 18.265 °C. The 3D slice has insulated ends 20 mm apart. At (600, 200) mm, the average of the two end temperatures is 18.21588 °C on 30 × 50 × 1 cells and 18.24442 °C on 60 × 100 × 1. Percentage error uses the temperature rise above ambient.

**Coupled cylinder.** The [Nowacki case](thermal.md) here starts with the hot and cold boundary temperatures alone. With conductivity 4.2 W/(m K), the quarter cylinder takes π k L ΔT / (2 ln 2) = 95.17956 W. On uniform radial grids of 8 × 24 × 1 and 16 × 48 × 1 cells the solver gives 95.28011 and 95.20470 W. Passing the computed temperatures to the quadratic stress solver gives a bore hoop stress of −31.13106 MPa on the finer grid against −31.22964 MPa. The separate stress test supplies the analytical temperature field and checks the whole radial profile.

**Free vibration.** For the first two [cantilever modes](vibration.md), the command compares 16 × 1 × 1 and 32 × 2 × 2 quadratic grids with beam theory. The unit tests go to 32 × 4 × 4 and check four modes against both theory and an independent solid computation. The 3D frequencies need not approach the slender-beam approximation monotonically.
