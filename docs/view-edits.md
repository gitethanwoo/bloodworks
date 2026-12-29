# Editing dimensions in the live viewer

Open **Assembly → Design Dimensions**. A slider and number field appear beside each editable size. Dragging previews the number. Releasing the slider, pressing Enter in the number field or leaving the field submits one change. Escape in the field cancels typing. Hover over either control for the allowed range and step. Overall dimensions and other measurements stay read-only.

The viewer sends the key, value and unit with the displayed design and version to `POST /parameters`. It waits for the rebuilt model before enabling another edit. A bad number restores the previous value. A server refusal shows its reason above the dimensions. If the reply was lost, check the value after reconnecting before retrying. Edits are separate from the markup and library Undo history.

## What stays in view

- The viewer keeps the camera, rotation point, hidden parts, selection, folded assembly and fastener groups, and exploded view. It also reopens the dimensions pane at its previous scroll position.
- **Isolate** shows one selected component, including after changes that add other parts. Click **Isolate** again to return to the earlier hidden set. If the isolated component disappears, that set returns automatically. Changing visibility manually ends isolation. **Show Hidden** reveals everything.
- A partially exploded assembly follows the first surviving member of the active group and keeps the progress within that step. If none survives, the slider keeps its fraction of the full sequence. With no steps left, the slider closes.
- After a shape changes, a face needs a unique matching name and kind. An edge needs a unique match by curve kind and adjoining named faces. The viewer retains surviving measurements and otherwise selects the part if possible. Clicked-point distances on changed shapes require a fresh pick.

Live builds keep the view in memory. Reloading uses the tab's session storage, keyed by the design program on the viewer's origin. A different design with the same title starts independently. Reload recovery depends on browser storage. The camera stays in place even after a large change. Use **F** to fit the revised model.

## Verification

Run `osascript -l JavaScript app/view/client_tests.js` from the repository root on macOS. It runs the actual page in a temporary WebKit view with a fixture assembly, a simulated server and a stub for the optional parts tree. It tests drag and typed input, rejection and retry, conflicting updates, a reconnect with a reused version number, a page reload, and a switch to another design.

For an end-to-end check, run `blood run view.main --release -- sconce.show --port 4188` in a test checkout and open the printed address.

1. Open **Design Dimensions**. Hide one part, pick another and click **Isolate**. Pause **Exploded View** with its slider, then turn and zoom the model.
2. In **Whole sconce scale**, drag **Reference plate width** from 123 to 125 mm. Verify the new model keeps the selected component, orientation, zoom and exploded step. Reload and click **Isolate** again. The first part should still be hidden.
3. Enter 124.5 mm. Verify the step error and restored 125 mm. The slider should stay in place. Drag to 123 mm and back to 125 mm before releasing. Both fields should read 125 mm without a rebuild. Then release at 123 mm to restore the original width. On **fan.show**, try **Rotor → Blades** to exercise a count in a second design.
4. In **Wall plate only**, change **Plate size factor** to 1.4. At a 123 mm reference width the finished side should read 172.2 mm. Verify that the glass and arm keep their sizes, then reset the factor.
