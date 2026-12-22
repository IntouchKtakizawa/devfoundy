# DevFoundy website maintenance

The live site is published at https://devfoundy.devfoundy.workers.dev/.

## Editing and previewing

The site is static HTML, CSS and JavaScript, and the finished HTML is committed. Cloudflare serves the repository as it is and runs no build. A script with no dependencies fills in the parts pages share, so after an edit:

```sh
node scripts/build.mjs           # write every generated file
node scripts/build.mjs --check   # change nothing; fails if something is out of date
node scripts/serve.mjs           # preview at http://localhost:8000
```

Node 22 or later is enough; there is nothing to install. Use `serve.mjs` rather than another local server: it answers like the live host, where `/projects.html` redirects to `/projects` and a wrong address gets `404.html`. The build writes links between pages without `.html` for the same reason, so either form is fine in a source file.

### What is generated

Never edit these by hand. The next build overwrites them.

| Output | Source |
| --- | --- |
| Anything between `<!-- df:NAME -->` and `<!-- /df:NAME -->` | `scripts/site/shell.mjs` (head, header, footer) and `scripts/site/regions/` |
| `products/*.html`, `changelog.html` and their Japanese | `scripts/site/pages/products.mjs`, with the data described below |
| Anything between `<!-- journal:NAME:start -->` and `:end` | `scripts/build-journal.mjs` and `scripts/site/posts.mjs` |
| `feed.xml`, `sitemap.xml` | `scripts/build-journal.mjs` |
| `assets/search.json`, `assets/music/peaks.json` | `scripts/site/pages/search.mjs`, `scripts/site/pages/music.mjs` |

Everything else in a page is written by hand. A page lists its own files in its head marker: `<!-- df:head css="home" js="home" -->` loads `assets/css/home.css` and `assets/js/home.js` as well as the shared ones. The `?v=` on each file is made from its contents, so it changes by itself.

`<!-- df:social -->` writes the canonical address and link-preview tags from the page's own `<title>` and description. Options: `image` (a name in `assets/og`), `type`, and `crumb` (the page's name in the breadcrumb data).

The design rules are in [docs/brand-system.md](docs/brand-system.md).

## Products and releases

- `scripts/site/products.mjs` is the one list of products: name, tagline, status, links, colour. The homepage, catalogue, product pages, footer, search and structured data read it. The honesty rules at the top of the file apply to every entry.
- `scripts/site/product-details.mjs` holds the longer copy, with English and Japanese side by side. A `version` or `licence` there corrects `products.mjs`.
- A dated product release goes in `RELEASES` in `products.mjs`, and its notes in `notes` in `product-details.mjs`.
- A release of this website goes in `CHANGELOG.md` and, on the day it is published, in `SITE_RELEASES` in `product-details.mjs`, which is what `/changelog` shows.
- A new product also needs a sharing image. The build stops and says so if it is missing.

## Journal posts

The steps are at the top of `scripts/site/posts.mjs`. In short: copy an existing `blog/*.html`, write the article body, add an entry at the top of `POSTS`, and run the build. It writes the title block, contents, related posts, feed and sitemap. It fails if a post is missing from the list.

## Japanese

- English is the page itself. Japanese is in `assets/i18n/<page>.json`, keyed by the exact English text. `common.json` covers text on every page, `journal.json` covers post titles and summaries, and `blog/<post>.json` covers one article. English visitors never download these files.
- An inline tag splits a sentence into separate texts, and each needs its own entry. When English changes, change its key too, or that text stays in English.
- The files for product pages, the catalogue and the changelog are generated. Their Japanese is the second argument of `t('English', '日本語')` in the scripts.
- Put `data-no-i18n` on anything that must stay as it is.

## Images

- **Screenshots** are in `assets/shots`, listed best first for each product in `manifest.json`. A desktop screen is 1440 by 900 with a copy 720 wide; a phone screen is 780 by 1688 with a copy 390 wide. All are WebP. Use sample data only, and check that no personal details are visible.
- **Sharing images** are in `assets/og`, 1200 by 630 and under 120 KB. `scripts/og-images.mjs` draws them from the product list, screenshots and illustrations. It is the only script that needs something installed (Playwright and Google Chrome), and the site build never runs it. Run it after adding or renaming a product, or changing its first screenshot. The steps are at the top of the file. Look at the result before committing it.
- Every journal post shares `assets/og/journal.jpg`. One image per post would add about 3 MB for 68 posts, and publishing a post would then need Playwright, while the picture would only repeat the title that link previews already show.
- `assets/og-devfoundy.jpg` is the sharing image from before 3.0. No page uses it, but older shared links may.

## Missing pages

`404.html` is the page for addresses that do not exist. It uses paths that start with `/`, so it works at any depth.

Cloudflare only serves it when the Worker's static assets setting `not_found_handling` is `"404-page"`. Without that setting, a wrong address shows a blank page. This repository has no Wrangler configuration, so the setting has to be made where the Worker is configured. If you use a `wrangler.toml` file, add this line to its existing `[assets]` section:

```toml
[assets]
not_found_handling = "404-page"
```

After changing it, open an address that does not exist, such as `/no/such/page`, and confirm that the page appears and that the response status is still 404.

## Before publishing

- Run `node scripts/build.mjs --check`. It must report 0 files out of date.
- Check the home, projects, journal and resources pages at desktop and mobile widths.
- Check internal navigation and newly added links, including paths to assets and blog articles.
- Test keyboard navigation, and check light, dark, English and Japanese.
- Check that new projects and courses are accurately labelled; avoid implying that planned features or offerings are already available.
- Commit the changes to a branch and inspect the pull request before merging.

## After publishing

Open the live site and confirm that the updated page and its assets load correctly. If the change is not visible immediately, check the Cloudflare deployment status before editing again.

## DevFoundy Music

- Track list: `assets/music/tracks.js`. Each track has `<id>.m4a` (AAC, about 192 kbps, `moov` before `mdat`), `<id>.json` (waveform and visualizer data at 12 fps, 24 bands) and `<id>.svg` (cover art).
- Player: `assets/music-player.js` is a small loader on every page. `assets/music-player-full.js` is downloaded when it is needed: a play button is used, a waveform comes into view, or music carries on from another page. The shared head adds both; `music="false"` on a page's head marker leaves them out.
- Audio is never loaded until a visitor presses play, and a fresh visit never autoplays.
- The live host ignores HTTP range requests, so there the player downloads a track in full before playing it. Hosts that answer `206` stream it directly. Check both paths when changing playback: `python3 -m http.server` ignores ranges too.
- Keep source masters out of the repository. Only publish audio you have the rights to distribute.
- After adding a track to `tracks.js`, run the build. It updates the music page, its structured data and `peaks.json`.
