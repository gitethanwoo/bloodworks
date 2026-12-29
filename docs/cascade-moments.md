# Cell velocities and pressure impulses on cut openings

The [blade geometry](cascade-cut-blade.md) can give several pieces of fluid in one square. Assign each a separate momentum. The trial in [moments_tests.blood](../pkg/flow/cut/moments_tests.blood) transfers normal flux to the pieces and applies the reverse operation to a force. Both operations use the actual openings, including the two sides of a periodic seam.

## Work and momentum

Let i have area Aᵢ and centroid cᵢ. On opening e use length Lₑ, midpoint fₑ and one normal speed uₑ. The sign sᵢₑ is +1 for the upstream index a and −1 for b in the fixed positive coordinate direction. Unwrap fₑ separately on each side. A closed side carries zero flux.

```text
Aᵢ Uᵢ = Σₑ sᵢₑ Lₑ uₑ (fₑ − cᵢ)
h Δuₑ = (fₑ − cₐ) · aₐ − (fₑ − cᵦ) · aᵦ
```

For incompressible flow the first line follows by integrating the divergence of position times velocity. Using the measured face mean leaves a midpoint approximation for the transverse first moment. It integrates a uniform, wall-tangent velocity exactly. The second line applies a local impulse aᵢ per unit mass to the openings. The two expressions make the cell and link work equal, including for a field with divergence.

```text
Σᵢ Aᵢ Uᵢ · aᵢ = Σₑ h Lₑ uₑ Δuₑ
```

A uniform impulse equals a uniform face increment plus a discrete gradient of the difference between each centroid and its parent square centre. The gradient lies in the space removed by pressure correction. This identity checks the mass weighting independently of the sampling error.

Let xᵢ denote the parent square centre and rᵢ = Σ sᵢₑ Lₑ uₑ the net outward volume flow per span. Then

```text
Σₑ h Lₑ uₑ nₑ = Σᵢ Aᵢ Uᵢ + Σᵢ (cᵢ − xᵢ) rᵢ
```

Here nₑ points in the positive coordinate direction. The residual term matters when applying the identity to a predictor before pressure correction.

## Wall impulse

Let pᵢ be the pressure impulse divided by density. Add (pₐ − pᵦ)/h to each face speed and apply a uniform drive d in the axial direction. On each straight wall side of i, use midpoint w and normal n pointing out of the fluid. The integrated impulse **on the wall** is

```text
Σwall L n [pᵢ + (w − cᵢ) · aᵢ + (w − xᵢ) · d].
```

To check, integrate the two linear functions around each piece. Their normal integrals give Aᵢ aᵢ and Aᵢ d. Subtracting the closed sides leaves only the increments on open faces. Thus the body impulse minus the wall impulse equals the link momentum change. Multiplying by density gives impulse per span. The bracket in this equation is a discrete balance term. It does not establish pointwise wall pressure accuracy.

Run `blood test --release -k 'cut moments' pkg/flow`. In an enclosed skew cavity spanning a periodic seam the only divergence-free velocity is zero. With one triangular lobe reduced to 2⁻²⁰ of its original unit width the wall still takes the entire applied impulse. Recording just pᵢ on each side fails this result in both orientations. The tests also check nonzero residuals, arbitrary force fields and both seam directions on a full grid.
