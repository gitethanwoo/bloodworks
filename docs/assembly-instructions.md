# Wall sconce assembly review

Generate the offline folder with `blood run sconce.show.main --release -- target/sconce-review --pages`. Open `target/sconce-review/index.html` and follow **Assembly sequence**, or open `instructions.html` directly. Keep the folder together so the drawing, parts list and PDF links work. The page prints with the browser's print command. It needs no network, script or sign-in. The review checkboxes do not write a record.

The 13 steps cover 23 instances in the exploded drawing and three on the bought list only. The two WS-19 screws belong with the bracket and WS-20 with the grip. WS-21 goes in the cup before WS-07. Part numbers are stable identifiers. Item numbers follow the drawing and can differ from the digits in a part number. Added library parts are marked outside the sequence.

## Reading the fit notes

- Look toward the wall from the room. In the exported frame +X is right, +Y is up and +Z points into the room. The WS-04 sketch looks into the pocket from behind, reversing left and right. The WS-07 sketch looks down with the wall at the top.
- The [part definitions](../app/sconce/show/facts.blood) supply part numbers and thread callouts. [Bought parts](../app/sconce/bought_parts.blood) supply screw orders. [Model levels](../app/sconce/params.blood) set the carrier, holder and gasket references. All dimensions are in mm.
- The [access checks](../app/sconce/checks_assembly.blood) describe clear space for drivers and a flat bar. The key size comes from the modeled socket. Confirm the actual recesses and supplier parts before selecting tools.
- Open items include torque, thread relief, grip and ring selection, free gasket thickness, permissible glass load, holder retention and wall attachment. The sequence describes a mechanical mock-up. It supplies no electrical or installation procedure.

## Checking a handoff

Run `blood test --release -k "sconce instructions"`. Tests check the unusual orientations against the solids, verify the relative links against generated files, recalculate dimensions after edits and reject incomplete steps, mismatched quantities, missing taps and stale screw sizes.

For a blind review, give the recipient only the exported folder. For each unresolved step record the part number, drawing item, view direction, attempted fit, tool or measurement needed, and the result. Check the rear screw corner, plate orientation, grip access, carrier rotation, two grub seats and glass stack before accepting the sequence. Physical assembly, insertion with actual flex and working tool clearance remain unverified.
