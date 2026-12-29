# Evidence for nominal interference depth

For [STEP replay](step-oracle.md), declare each pair by its two exact occurrence names and bind both records to the same STEP digest. Keep design intent separate from observations. **A positive interference still fails replay**, even when its depth matches a declared range.

Use `depth_mm.kind = radial` for a coaxial fit. Measure the actual outer radius of the shaft or insert minus the actual inner radius of its seat. Record `method = coaxial_radii`. Check the axes and the two parent surfaces against the intersection. For the cable, use `kind = per_side` and `method = offset_radii` as explained below. A shared volume alone cannot establish either depth.

## Design values for the reference assemblies

All dimensions are in mm. A dash leaves the bound unspecified. Omit that field in JSON. A nominal dimension on its own supplies no acceptance interval. Recalculate if the part, process, seat compensation or cable changes.

| Application and pair | Nominal | Min | Max |
| --- | ---: | ---: | ---: |
| Actuator 40 k6 output hub | 0.005 | 0.001 | 0.009 |
| Actuator 6 P7 planet pin | 0.007 | 0.004 | 0.010 |
| Actuator M3 motor and set screws | 0.25 | 0.23 | 0.27 |
| Actuator M4 flange screws | 0.35 | 0.33 | 0.37 |
| Actuator M3 inserts | 0.30 | 0.25 | 0.35 |
| Actuator and planetary M4 inserts | 0.35 | 0.30 | 0.40 |
| Planetary 42 N7 main outer seats | 0.01025 | 0.004 | 0.0165 |
| Planetary 30 k6 plate hubs | 0.00425 | 0.001 | 0.0075 |
| Planetary 22 and 24 N7 planet and sun seats | 0.00875 | 0.0035 | 0.014 |
| Printed enclosure M3 inserts | 0.30 | — | 0.31 |
| Milled enclosure M3 screws in the base | 0.25 | — | 0.26 |
| Either enclosure, cable against each half | 0.35 | — | 1.50 |
| Desk fan, three M2 ring inserts in the drum | 0.20 | — | 0.21 |
| Desk fan, two M3 stud inserts in the drum | 0.30 | — | 0.31 |
| Desk fan, three M3 lid inserts in the stand | 0.30 | — | 0.31 |

The [actuator](../app/actuator/fits.blood) and [planetary](../app/planetary/fits.blood) use [zone_fit](../pkg/parts/limits.blood). Divide the diameter deviations by two, reversing their signs and order for a hole. The model draws the seat at the zone midpoint and its mate at nominal size. The 6 mm pin is drawn nominally despite its m6 purchase specification.

The actuator represents thread engagement by half the pitch with a ±0.02 window. Both drives allow ±0.05 around half the difference between insert and hole diameters. The [example inserts](../pkg/parts/inserts.blood) need supplier confirmation. The [enclosure rules](../app/enclosure/checks_fit.blood) add 0.01 to the nominal radial depth as an upper limit only. The light enclosure uses the print rules and the alternative uses the mill rules.

The [desk fan insertion check](../app/fan/fits.blood) applies the melt allowance only to the named plastic part that receives each insert. Previously installed inserts must remain clear. The radial upper limit gives no minimum retention guarantee. Test the specified inserts in coupons of the actual printed material.

## Cable and scope

For each channel half, measure the distance between the parallel axes, add the undeformed cable radius and subtract the channel radius. Confirm the displacement points into that half and the maximum lies on the trimmed contact. Here 0.55 + 3 − 3.2 gives 0.35 per side.

The [combined squeeze rule](../app/enclosure/fits.blood) applies separately. The 6 mm cable in a 3.6 + 1.7 mm opening gives 0.70 total. Check the measured sum against 0.10 to 1.50 and side clearance against at least 0.02. Two individual upper bounds cannot enforce either requirement.

Depth alone says nothing about axial engagement, contact area, clamping reserve or deformed pressure. Check these separately. A nominal fit window in the drawing does not qualify supplier parts or the manufacturing process.
