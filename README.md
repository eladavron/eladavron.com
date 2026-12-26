# Elad Avron - Personal Website

<img src="src/img/ambious.png" alt="Elad Avron Logo" width="200"/>

Source code for my personal website built with [11ty (Eleventy)](https://www.11ty.dev/) static site generator.

It's nothing fancy, but it's mine.

The infrastructure and framework of website was built with the help of GitHub CoPilot using Claude Sonnet 4.5, but the *content* (text) is all my own.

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

The site is deployed to GitHub Pages automatically by the [Deploy to GitHub Pages](.github/workflows/deploy.yml) workflow on every push to `main`. It builds the site with Eleventy and publishes `_site/` to [www.eladavron.com](https://www.eladavron.com).

To redeploy without pushing, run the workflow manually from the repository's **Actions** tab, or with the GitHub CLI:

```sh
gh workflow run deploy.yml
```
