# Archived: DevFoundy studio reel (2026)

The home page's "Studio reel." section showed this film from 4 December 2026 until 10 December 2026. On 10 December the StageWrite Studio trailer replaced it, and the section became "Flagship project.". The reel has been kept for later marketing use.

Nothing on the site links to this folder. GitHub Pages still serves it, because the repository has `.nojekyll`. Anyone with a direct URL can therefore open these files.

## What it is

A 45-second promotional film for DevFoundy as a studio. It was made in code with Remotion, Claude and Codex.

| File | Spec |
| --- | --- |
| `devfoundy-reel-1080p.mp4` | 1920×1080, 30 fps, H.264 + AAC, 45.0 s, 4.8 MB |
| `devfoundy-reel-720p.mp4` | 1280×720, 30 fps, H.264 + AAC, served to screens up to 760 px wide, 2.3 MB |
| `devfoundy-reel-poster.jpg` | Poster frame, 1600×900 |

The MP4s were rendered with Remotion 4.0.545.

## Production source

This repository has no source for the reel. On 10 December 2026, a search of `~/Claude code` and `~/Desktop/Devfoundy content` found no project that renders a 45-second film at 30 fps. Two related projects exist, but neither is this film:

- `~/Claude code/devfoundy-promo` renders a 30-second promo.
- `examples/original-devfoundy-promo` in the Devfoundy-content-formula repository is a 30-second film at 60 fps.

To re-render the reel, the source must be found first.

## Restoring it on the home page

Move the files back to `assets/reel/`. Then put this section in `index.html`, between the `studio-band` strip and the "Selected work" section:

```html
<section class="studio-reel" id="studio-reel" aria-labelledby="reel-title">
  <div class="work-head"><h2 id="reel-title">Studio reel<span aria-hidden="true">.</span></h2><div class="studio-label"><span aria-hidden="true" class="tiny-star"></span>45 seconds · sound on</div></div>
  <figure class="reel-frame">
    <video controls playsinline preload="none" poster="assets/reel/devfoundy-reel-poster.jpg" width="1920" height="1080" aria-describedby="reel-caption">
      <source src="assets/reel/devfoundy-reel-720p.mp4" type="video/mp4" media="(max-width: 760px)">
      <source src="assets/reel/devfoundy-reel-1080p.mp4" type="video/mp4">
      <a href="assets/reel/devfoundy-reel-1080p.mp4">Watch the DevFoundy studio reel (MP4, 45 seconds)</a>
    </video>
    <figcaption id="reel-caption"><span>A 45-second film made in code with Remotion, Claude and Codex.</span><span>DevFoundy · 2026</span></figcaption>
  </figure>
</section>
```

`assets/studio-home.css` and `assets/language.js` were removed in version 3.0 of the site. Use `assets/css/home.css` and `assets/i18n/index.json` instead, and adapt the rules to the current design tokens.

The section also needs these rules in `assets/studio-home.css`:

```css
.studio-reel { padding-top: var(--section-gap); }
.studio-reel .work-head .studio-label { color: var(--tone-657068); }
.reel-frame { margin: 0; }
.reel-frame video {
  display: block; width: 100%; height: auto; aspect-ratio: 16 / 9;
  background: #1a191e; border: 1px solid #302c32; border-radius: 4px;
}
.reel-frame figcaption {
  display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-top: .85rem;
  font: 600 var(--label)/1.4 var(--studio-mono); text-transform: uppercase; letter-spacing: .08em;
  color: var(--tone-657068);
}
```

And these Japanese strings in `assets/language.js`:

```js
"Studio reel": "スタジオリール",
"45 seconds · sound on": "45秒 · 音声あり",
"A 45-second film made in code with Remotion, Claude and Codex.": "Remotion、Claude、Codexを使い、コードで制作した45秒の映像。",
```
