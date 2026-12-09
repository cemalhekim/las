# Renders

`scene.js` builds the LAS kit and the two-kit + robot arm scene with three.js (0.170.0).

1. `npm install three@0.170.0` in this folder
2. Serve the folder, e.g. `python -m http.server 8765`
3. Open `http://localhost:8765/index.html?mode=hero&w=1200&h=900` (single kit)
   or `?mode=system&w=1600&h=800` (two kits + robot arm)
4. Take a screenshot of the page (the canvas renders at 2x).
