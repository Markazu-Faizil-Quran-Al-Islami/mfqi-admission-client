# The approved design sample (reference)

The owner approved this look on 2026-12-11 ("everything is right as designed; no section of the old site may be left out"). `DESIGN.md` version 2 is written from it.

| File | Shows |
|---|---|
| `home-bn-light.html`, `home-bn-light-1440.jpg`, `home-bn-light-390.jpg` | Bengali, light: top bar, header, hero, world-stage panel, board results (2026), international achievements (3 of the 13 cards), departments, the admission band |
| `home-bn-dark.html`, `home-bn-dark-1440.jpg` | Bengali, dark: top bar to board results |
| `home-ar-light.html`, `home-ar-light-1440.jpg`, `home-ar-light-390.jpg` | Arabic, right to left: top bar to board results |

How to read it:

- It is a static picture of the look: inline styles, no working tabs, switches or menu, and only some sections. It is not production code; do not copy its markup or inline styles into components.
- Colors, type sizes, radii, the rings and arcs, and the layout of each part are exact. Open an HTML file in a browser (the pictures load from `public/images/home/`; the fonts load from Google, so it needs a connection).
- Spacing values that fall between two steps of the `DESIGN.md` §5 scale snap to the nearer step.
- Sections the sample does not show follow the "by analogy" parts of `DESIGN.md` §7.
