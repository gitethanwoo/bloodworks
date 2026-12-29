# Bending from a temperature gradient

**Zero mean temperature rise can still produce bending stress.** A guided plate at −20°C on its base and 60°C on top, stress-free at 20°C, needs no net force at either guide. Each guide carries a moment of 5,376 N·mm. Replacing the temperature field by its mean would erase both the moment and the bow.

Run `blood test --release -k "thermal gradient" pkg/fea`. The [tests](../pkg/fea/thermal_gradient_tests.blood) solve steady conduction on 96 irregular tetrahedra, then give the resulting temperatures in mesh order to the [thermal stress solver](thermal.md). The 20 × 8 × 4 mm plate uses E = 210,000 MPa, ν = 0.3, α = 12 × 10⁻⁶/K and conductivity 16 W/(m·K). The four sides are insulated. Each case transfers 51.2 W from hot to cold. There are no mechanical loads.

| Support | Base → top (°C) | Base centre Z movement (mm) | Thickness change (mm) | Rear force Y (N) | Rear moment X (N·mm) |
| --- | --- | ---: | ---: | ---: | ---: |
| Free | 0 → 80 | +0.01392 | +0.000960 | — | — |
| Guided | −20 → 60 | +0.01560 | 0 | 0 | +5,376 |
| Guided | 80 → 0 | −0.01560 | +0.001248 | −4,032 | −5,376 |

## Exact three-dimensional solution

Use plate coordinates in mm, from the lower corner to (L, W, H) = (20, 8, 4). The temperature rise from 20°C is θ = a + bz. Opposite faces at prescribed temperatures give this linear profile exactly. In the free case a pin at the origin holds all translations, a slide at (L, 0, 0) permits only X movement and a roller at (0, W, 0) holds only Z. Together they remove the six rigid motions without straining the plate. Set c = α.

In the guided case, frictionless bilateral guides at y = 0 and W prevent widening. The origin is also held in X and Z, and a roller at (L, 0, 0) holds Z. The only local stress is σyy = −Eαθ, giving zero strain along Y. Poisson expansion changes the X and Z strains to cθ with c = (1 + ν)α. This stress is in equilibrium and has zero traction on the other four faces. Integrating over the rear face gives force −EαLH(a + bH/2) along Y and moment EαbLH³/12 about X through its centre. The opposite guide carries equal and opposite resultants.

The following displacement field satisfies the supports. Omit the Y displacement and the y(W − y) term in the guided case.

```text
ux = c [θx − bLz/2]
uy = c [θy − bWz/2]
uz = c [az + b(z² + x(L − x) + y(W − y))/2]
```

Differentiation gives the stated normal strains and zero local shear. Straight-sided ten-node tetrahedra can reproduce this quadratic field exactly. The guided model is tilted so the local Y direction is (−0.48, 0.64, 0.60) in world axes. All six global stress components then vary through the thickness. The tests check every corner and midside displacement within 10⁻¹⁰ mm, each stress component within 10⁻⁷ MPa, guide forces within 10⁻⁶ N and moments within 10⁻⁵ N·mm. They also compare serial and parallel guided solves and detect a free rotation if the last roller is removed.

These are exact small-strain checks with illustrative constant properties and ideal supports. They give no prediction for unilateral contact, plasticity or large rotations.
