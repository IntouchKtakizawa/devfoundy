# DevFoundy brand system (source of truth)

Recorded from the live code on 2026-12-14, before the DevFoundy 2.0 refinement.
These values are fixed. The 2.0 work changes layout, motion and composition only.

## Logo and marks

| Asset | File | Rule |
| --- | --- | --- |
| Asterisk mark | `assets/prints/mark.svg` | Orange `#fb633e` square, ink 8-spoke asterisk. Used as favicon and before the wordmark. |
| Wordmark | `.brand` in `assets/theme.css` | "DevFoundy" in the display face, weight 800, tracking `-.075em`, followed by an orange full stop. |
| Tiny star | `.tiny-star` in `assets/studio-home.css` | Clip-path asterisk used before mono labels. |
| Mascot | `assets/prints/desktop.svg` | Cream desktop computer with a smiling blue screen on an orange field. |
| Product prints | `assets/prints/{stagewrite,sleeve,kinetic,folders,notebook}.svg` | Halftone print illustrations; each sets a product's colour field. |

## Colour

Effective values (the legacy `--tone-*` names in `theme.css` map to these).

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Paper (page) | `--studio-paper` | `#faf8f1` | `#1a191e` |
| Ink (text, buttons) | `--studio-ink` | `#212023` | `#f7f2e4` |
| Muted text | `--tone-657068` | `#5c585b` | `#c2bdc4` |
| Rule | `--studio-rule` | `#cbc7bc` | `#524e57` |
| Surface | `--tone-fffefa` | `#fffdf6` | `#25232a` |
| Blue (italic accent, hover) | `--studio-blue` | `#3339a9` | `#c0bbff` |
| Blue hover | `--tone-3d604b` | `#293093` | `#cfcaff` |
| Band indigo | `.studio-band` | `#292e93` on `#fff3d8` text | same |
| Orange (mark) | `--studio-orange` | `#fb633e` | `#fb633e` |
| Orange (accent text) | `--tone-779855` | `#ec6741` | `#ff9975` |
| Lavender wash | `--tone-d9edac` | `#e6e5f8` | `#353347` |

Print fields (from the product prints): lavender `#b3a4ee` (StageWrite), pink `#f898ac` (Sleeve), lime `#cbdf7f` (KineticForm), cream `#faf0d0`.

Contrast: orange `#fb633e` on paper is about 3:1. Use it for large display text, marks and decoration only, never body copy.

## Typography

| Role | Stack | Usage |
| --- | --- | --- |
| Display / body | `--studio-display`: "Helvetica Neue", Helvetica, Arial | Headlines at weight 700–720 with tight tracking (`-.07em` to `-.082em`). |
| Italic accent | `--studio-serif`: "Iowan Old Style", Palatino, Georgia | Italic 500, in blue, for the emphasised word in a headline (`h1 em`). |
| Labels | `--studio-mono`: ui-monospace, SFMono-Regular | Uppercase, `.08em` tracking, about `.75rem`. |

The inline `@import` of DM Sans and Manrope in `index.html` is overridden by `theme.css` and is not part of the rendered identity.

## Shape and surface

- Radius 3px on buttons and panels; hard 1px ink rules between sections.
- Print shadow: `5px 5px 0 var(--studio-ink)` on framed illustrations. No soft drop shadows, no glass.
- Width `--studio-width: 1392px`; gutter `clamp(1.2rem, 5vw, 5rem)`.

## Voice

First person, plain, specific. No invented numbers, testimonials or partnerships. Statuses come from the products' own pages.
