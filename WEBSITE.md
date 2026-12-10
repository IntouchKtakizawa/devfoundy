# DevFoundy website maintenance

The GitHub Pages version is published at https://devfoundy.github.io/DevFoundy/ from the root of the `main` branch.

## Editing and previewing

The site uses static HTML, CSS and JavaScript, with no build or installation step. Edit the relevant page rather than adding everything to `index.html`; see the page map in [README.md](README.md).

Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000` to preview locally.

## Before publishing

- Check the home, projects, journal and resources pages at desktop and mobile widths.
- Check internal navigation and newly added links, including paths to assets and blog articles.
- Test keyboard navigation and confirm that text remains readable in supported themes.
- Check that new projects and courses are accurately labelled; avoid implying that planned features or offerings are already available.
- Commit the changes to a branch and inspect the pull request before merging.

## After publishing

Open the live site and confirm that the updated page and its assets load correctly. If the change is not visible immediately, check the GitHub Pages deployment status before editing again.
