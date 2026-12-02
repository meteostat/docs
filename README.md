# Website

> [!IMPORTANT]
> The docs have moved to [meteostat.net/docs](https://meteostat.net/docs) and are maintained in
> [meteostat/webapp](https://github.com/meteostat/webapp/tree/main/docs). `npm run build` turns every page of
> dev.meteostat.net into a redirect (see `scripts/redirects.mjs`).

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Installation

```bash
npm ci
```

## Local Development

```bash
npm run start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
