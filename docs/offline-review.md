# Review a saved design offline

From the repository root, use the packed model from any design’s `*.show` command. If you already have a model, skip the first line and pass its path on the second.

```sh
blood run actuator.show.main --release -- target/drive.model
blood run view.review.main --release -- target/drive.model target/review.html
```

Open `target/review.html` directly in a browser with JavaScript and WebGL 2. The review command refuses to overwrite an existing file. It embeds the complete model, including metadata and any parts you later hide, in one HTML file. You can move that file on its own. No server, network connection or browser setting change is needed.

- Drag to rotate. Scroll or pinch to zoom. Shift-drag or move two fingers together to pan. **Fit** recentres the visible parts.
- Pick a part in the model or search by name. The eye hides or restores a part. **Isolate** shows just the selection. Exit isolation to return to the previous visibility, or choose **Show all**.
- **Explode** and the slider separate parts along the reverse of their recorded assembly directions when supplied. The drawing keeps the original Y-up or Z-up convention. Bounds are in X, Y, Z order in millimetres.

**Geometry review only.** The mesh and its approximate bounds are read-only. Separation illustrates the assembly and does not check collisions, tolerances, motion or fitness for manufacture. Reloading resets the view.

## Regression checks

`blood test --release -k 'offline review'` checks the packed input, escaping and file protection. On macOS, use the default actuator review above and fresh output paths for the following checks. WebKit exercises the two axis conventions, picking, isolation, touch gestures and ordinary drawing-page links offscreen.

```sh
blood run sconce.show.main --release -- target/sconce.model
blood run view.review.main --release -- target/sconce.model target/sconce.html
blood run enclosure.show.main --release -- target/drawings --pages
osascript -l JavaScript app/view/review/webkit_tests.js target/review.html target/sconce.html target/drawings/index.html
osascript -l JavaScript app/pages/axes_tests.js
```
