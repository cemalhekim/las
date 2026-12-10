# LAS: Lab Automation Systems

A modular 3-axis experiment room for labs. Swap the bed module and the end effector, and the same kit runs a different experiment.

## Status (December 2026)

- Concept stage, validating with labs.
- Letters of intent from BAM Division 6.2 (Material and Surface Technologies) and the McMahon Group (FU Berlin).

## Layout

```
presentation/
  deck.src.html          deck source, render images as __RENDER__ / __SYSTEM__ placeholders
  build.py               inlines the renders into las-presentation.html
  las-presentation.html  built, self-contained deck (open in any browser)
  images/                renders and figures used by the deck
renders/                 three.js scene that produces the product renders
research/links.md        market research, competitors, partners, funding routes
```

## Presentation

Edit `presentation/deck.src.html`, then rebuild:

```sh
python3 presentation/build.py
```

- Navigation: arrow keys or the buttons at the bottom. Press `E` to edit text in the browser.
- Online version: https://claude.ai/artifact/HkFUmN9gchpSqYKSZTiXJn
- Built with the fixed 1920x1080 approach from https://github.com/zarazhangrui/frontend-slides

## Renders

See [`renders/README.md`](renders/README.md). New renders go to `presentation/images/las-kit-render.jpg` and `las-multikit-render.jpg`; rebuild the deck afterwards.
