# Elad Avron - Personal Website

<img src="src/img/ambious.png" alt="Elad Avron Logo" width="200"/>

Source code for my personal website built with [11ty (Eleventy)](https://www.11ty.dev/) static site generator.

It's nothing fancy, but it's mine.

The infrastructure and framework of website was built with the help of GitHub CoPilot using Claude Sonnet 4.5, but the *content* (text) is all my own. Later modifications of the infra and designs were made with Claude Opus 5.5.

## Writing Content

Pages in `src/` are plain Markdown with no inline HTML (enforced by `src/.markdownlint.json`). The page's `layout` turns that Markdown into the styled designs at build time (see `lib/designs.js`), following these conventions:

| Layout | Markdown | Becomes |
| --- | --- | --- |
| `home.njk` | A leading `# Heading` followed by a `>` blockquote; the quote's last paragraph is the attribution | Hero with quote |
| | A paragraph containing only an image | Profile picture |
| `timeline.njk` | Each `## Section` | Timeline |
| | Each `### ![Logo](/img/logo.png) Name *2020-2021*` heading (name optional), followed by a list or paragraph | Timeline entry with its dates |
| `projects.njk` | Each `## ![Icon](/img/icon.svg) Name` heading (one that starts with an image) | Project card; consecutive cards form a grid |
| | Inside a card, a paragraph of only image links | Badge row |
| | Inside a card, a paragraph of only plain links | Card links |
| `contact.njk` | A `### Heading` followed by a list of `**Label:** [text](url)` items | Contact card, with icons for email, GitHub, LinkedIn, and Bluesky links |

Other Markdown renders as usual. For a plain page, use `layout: base.njk`.

## Local Preview

Requires [Node.js](https://nodejs.org/).

```sh
npm install   # first time only
npm start     # build and serve with live reload
```

The site is served at <http://localhost:8080> and rebuilds automatically when files in `src/` change. Stop the server with `Ctrl+C`.

To use a different port, pass it through to Eleventy:

```sh
npm start -- --port 8089
```

To build the site into `_site/` without serving it, run `npm run build`.

## Deploying

The site is deployed to GitHub Pages automatically by the [Deploy to GitHub Pages](.github/workflows/deploy.yml) workflow on every push to `main` that changes the site's build inputs (`src/`, `lib/`, `.eleventy.js`, `package.json`, or the workflow itself); changes to other files, such as this README, don't trigger a deploy. It builds the site with Eleventy and publishes `_site/` to [www.eladavron.com](https://www.eladavron.com).

To redeploy without pushing, run the workflow manually from the repository's **Actions** tab, or with the GitHub CLI:

```sh
gh workflow run deploy.yml
```
