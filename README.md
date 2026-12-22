# DevFoundy

The official DevFoundy website — products, development journal, music, educational resources and courses.

## Website

[Visit DevFoundy](https://devfoundy.devfoundy.workers.dev/)

## Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | Main landing page |
| `projects.html` and `products/` | Product catalogue, and one page per product |
| `changelog.html` | Dated releases |
| `journal.html` and `blog/` | Development journal and articles |
| `resources.html` and `resources/` | Learning resources |
| `course/` | Course materials |
| `music.html` and `assets/music/` | DevFoundy Music showcase |
| `my-story.html`, `contact.html` | About and contact |
| `assets/` | Styles, scripts, images, fonts and Japanese text |
| `scripts/` | The build, and the product and journal data it reads |
| `docs/brand-system.md` | Design rules |
| `archive/` | Retired media, kept for reference |

## Local preview

This is a static website with its finished HTML committed. Nothing needs installing beyond Node 22 or later:

```sh
node scripts/serve.mjs    # http://localhost:8000
node scripts/build.mjs    # after changing shared parts, products or posts
```

See [the website maintenance guide](WEBSITE.md) for what is generated, how to add a product or post, and the checks before publishing.
