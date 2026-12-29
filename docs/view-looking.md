# What an agent can see of the live viewer

Anyone can work with their own agent, by voice or in writing, while the viewer is open beside it. Two things tell the agent what "this" and "here" mean. Both work in the folder that the viewer was started in.

- **The screen now.** `target/view/now.jpg` and `now.json` are always there and need no command. They are written once the view, the model or the pointer has come to rest for 0.3 s, and at least every 2 s while things keep moving. The JSON has what is picked and its sizes, what is pointed at, hidden parts, the camera, and the step of the exploded view. The picture shows the model with its marks and the pointer, not the panels around it.
- **Looking back.** `./target/bw looked --last 20 --frames 24` lists what the pointer rested on, went round, clicked or drew on, oldest first, with the part, face or edge and the place in mm. `target/view/looked.jpg` is one sheet of small frames, each with how long ago it was and the time of day. It goes back at most 180 s and draws at most 96 frames. Moments when nothing moved get no frame of their own.

A part that was changed or removed since then is marked in the list. The frames show the model as it is now, seen as it was seen then. Words spoken to the agent have no times here: match them by order and by how long the pointer stayed, and ask if two things fit.

## How it stays fast

Nothing is filmed. While the user works, the page keeps numbers only: the camera, the pointer, how far apart the parts are, and which are hidden. Which face is under the pointer is looked up once, when it rests. When an agent asks, the viewer paints those moments again and puts its own view back before the browser shows anything. A worker makes the JPEG, so the page does not wait for it, and the worker also finds the question while the page is behind another window.

Measured with the wall sconce (200,272 triangles, 1024 × 768, M5 Ultra): 0.002 ms for each movement of the pointer, 1.7 ms once when it rests, 3 ms of the page's time for a sheet of 21 frames, and 40 to 220 ms from the command to its answer with the page out of sight.

If no page answers within 2.5 s, the command ends with 3 and shows what the page left behind when it was last put out of sight, with its age.

The numbers stay in the page's memory and the pictures in `target/view` on this computer. Only the viewer's own page can write there. `app/view/client_tests.js` checks the list, the two pictures and that asking changes nothing on the screen.
