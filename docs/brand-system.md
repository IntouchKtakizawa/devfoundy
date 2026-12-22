# DevFoundy brand system 3

The rules for the redesigned site. Values live in `assets/css/base.css`; this file explains how to use them.

## Idea

DevFoundy is an independent software studio run by one person. The site should read like the front door of a product company that happens to be very small: confident type, real screenshots, plain words. The products are the decoration.

Three things carry the identity:

1. **The asterisk.** Eight ink spokes on an orange square (`assets/prints/mark.svg`). There are eight core products, one per spoke. The mark can turn, in steps of 45°. It is never redrawn, outlined or recoloured.
2. **Orange `#fb633e`.** The only accent. It appears as a solid field, on primary buttons and on small details. It is never a gradient, a glow or a background tint behind text.
3. **Real product screens.** Shown large, in a plain rounded frame. Where a product has no screen yet, its print illustration from `assets/prints/` stands in.

The wordmark is "DevFoundy" at weight 800 with tight tracking, followed by an orange full stop. It keeps its Helvetica stack; do not set it in DF Sans.

## Colour

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Page | `--bg` | `#f5f5f3` | `#0f0e0e` |
| Raised | `--surface` | `#ffffff` | `#1a1918` |
| Recessed | `--sunken` | `#ebebe8` | `#080707` |
| Text | `--ink`, `--ink-2`, `--ink-3` | `#161514`, `#55524f`, `#6b6763` | `#f4f2ef`, `#b3aeaa`, `#938e89` |
| Lines | `--line`, `--line-2` | `#dcdcd8`, `#b7b6b1` | `#2b2927`, `#56524e` |
| Orange field | `--orange` with `--on-orange` text | same in both | same in both |
| Orange text | `--orange-text` | `#bb3710` | `#ff8a68` |
| Always-dark band | `--night`, `--on-night` | same in both | same in both |

- `#fb633e` on the light page is about 3:1. Use `--orange-text` for words and `--on-orange` (near black) on orange. Never white on orange.
- `--lavender`, `--pink`, `--lime`, `--cream`, `--indigo` and `--wash` are product fields. They sit behind that product's artwork and nowhere else.
- Dark is its own design, not an inversion: surfaces get lighter as they rise, and there are no shadows.

## Type

One family: **DF Sans**, a renamed subset of Mona Sans (SIL OFL, licence in `assets/fonts/OFL.txt`), weight 400–750 and width 100–115%. Headlines use extra width (`font-stretch: 108–112%`) and tight tracking. Japanese falls back to the system face.

- Sentence case everywhere. No uppercase labels, no tracked-out eyebrows, no numbered section markers.
- No serif or italic accent words, and no single word in a headline picked out in another colour.
- `--mono` is for code only.
- Body text is at least 16px and lines stay under about 70 characters.

## Layout

- `.page` holds the 1360px measure. Sections are separated by space first, by a line second, by a change of field last.
- Do not wrap things in cards by default. Use a card only when the whole block is one link or one control.
- Avoid three equal columns of icon, heading and text. Vary the composition between sections.
- Radii: 8px for controls, 14px for media, 22px for large fields.
- No gradients, glass, blobs, soft drop shadows or fake browser chrome.

## Motion

- Purposeful: it shows where something came from or that an input landed. Use `--out` for entrances and `--in-out` for moves.
- Content is never hidden waiting for a script. `.rise` adds a scroll-linked entrance only where the browser supports it.
- `prefers-reduced-motion` removes movement and keeps the state change.

## Status

Status comes from `scripts/site/products.mjs` and uses the `.status` component: Live, Beta, Demo, In development, Research. A version appears only when the product itself states it. The mark shape changes along with the colour.

## Voice

First person, plain, specific. "I", not a pretend "we". Say what a product does and what it does not do. No invented numbers, quotes, customers or partnerships. No "seamless", "powerful", "unlock" or "elevate". British spelling. Buttons say what happens: "Open app", "Read the entry".
