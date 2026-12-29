# Static 3D previews

Each assembly and part page reads the vertical axis from its own `model.js`. With `y_up: true` the front view looks from +Z with +Y up, as on the sconce. With `y_up: false` it looks from +Y with +Z up and −X to the right, as on the fan. Orbit, lighting and picking use that frame. The live viewer uses the same axes with perspective, while these pages use orthographic projection.

Regenerate old page folders with `--pages` to include the new `page.js`. Run `blood test --release -k 'static preview axes'` for the embedded model flags. On macOS, `osascript -l JavaScript app/pages/axes_tests.js` checks the projection and lighting math without a browser. To check interaction, rotate each assembly, select a visible part and confirm that its page opens upright.
