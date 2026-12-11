# The madrasa's old website (reference)

`https://mfqi.netlify.app`, as the owner supplied it on 2026-12-11. It is the source of every word, link and picture of the new home page (`docs/11-HOMEPAGE.md`). Nothing here is served to visitors.

| File | What it is |
|---|---|
| `index.html`, `style.css`, `script.js`, `i18n.js` | The old site's own files, unchanged |
| `i18n.json` | `window.I18N` from `i18n.js` as JSON: 129 keys in each of `bn`, `en`, `ar` |
| `winners.json` | From `script.js` and `i18n.js`: `winners` (21 cards; Bengali), `winners_i18n` (their English and Arabic text, same order), `flags`, `intl_countries`, `intl_ranks`, `nat_ranks` |
| `dom-bn.json`, `dom-en.json`, `dom-ar.json` | The page as Chrome rendered it with `?lang=bn`, `en`, `ar`: 20 blocks in page order; each node has its tag, id, class, own text, `href`, `src`, `alt`, `placeholder` and `data-` attributes |
| `MFQI-website-details.md` | The owner's written description of the site (Bengali) |

The pictures are in `public/images/home/` with the old names: a `src` of `images/gallery/x.jpg` is `public/images/home/gallery/x.jpg`. The old page uses 67 picture files 116 times; `favicon.png` is its tab icon.

The three rendered pages have the same structure (identical element counts per block; one extra `<em>` in the Bengali support section).

The old site's look (its CSS, emoji, gold color, animations) is not a reference. The look is `DESIGN.md` and `docs/handoff/design-sample/`.
