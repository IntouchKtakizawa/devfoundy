# DevFoundy website maintenance

The live site is published at https://devfoundy.devfoundy.workers.dev/.

## Editing and previewing

The site uses static HTML, CSS and JavaScript, with no build or installation step. Edit the relevant page rather than adding everything to `index.html`; see the page map in [README.md](README.md).

Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000` to preview locally.

## Missing pages

`404.html` is the page for addresses that do not exist. It uses paths that start with `/`, so it works at any depth.

Cloudflare only serves it when the Worker's static assets setting `not_found_handling` is `"404-page"`. Without that setting, a wrong address shows a blank page. This repository has no Wrangler configuration, so the setting has to be made where the Worker is configured. If you use a `wrangler.toml` file, add this line to its existing `[assets]` section:

```toml
[assets]
not_found_handling = "404-page"
```

After changing it, open an address that does not exist, such as `/no/such/page`, and confirm that the page appears and that the response status is still 404.

## Header and translations

- Every page with the main header uses the same links in the same order: Products, Projects, Journal, About, Academy, Get in touch. The shared header styles are in `assets/theme.css`.
- Japanese text for `index.html` is in `assets/language.js`. The other pages use `assets/site-language.js`, which matches the English text on the page with an entry in `assets/page-translations.js` or `assets/journal-translations.js`. When you change English copy, update its entry as well, or that text stays in English.
- Add new entries for a page to the readable block at the end of `assets/page-translations.js`. `404.html` carries its own entries, because its address is never known in advance.
- Cloudflare serves `projects.html` as `/projects`. The dictionaries are registered under both names. A local `http.server` does not do this, so check Japanese on the live site too.

## Before publishing

- Check the home, projects, journal and resources pages at desktop and mobile widths.
- Check internal navigation and newly added links, including paths to assets and blog articles.
- Test keyboard navigation and confirm that text remains readable in supported themes.
- Check that new projects and courses are accurately labelled; avoid implying that planned features or offerings are already available.
- Commit the changes to a branch and inspect the pull request before merging.

## After publishing

Open the live site and confirm that the updated page and its assets load correctly. If the change is not visible immediately, check the Cloudflare deployment status before editing again.
