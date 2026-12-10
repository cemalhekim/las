# Renders

`scene.js` builds the LAS kit and the two-kit + robot arm scene with three.js (0.170.0).

```sh
cd renders
npm install
npm run serve        # python3 -m http.server 8765
```

- Single kit: http://localhost:8765/index.html?mode=hero&w=1200&h=900 → `presentation/images/las-kit-render.jpg`
- Two kits + robot arm: http://localhost:8765/index.html?mode=system&w=1600&h=800 → `presentation/images/las-multikit-render.jpg`

Screenshot the page (the canvas renders at 2x), save over the image, then run `python3 presentation/build.py`.
