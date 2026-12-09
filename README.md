# Project portfolio

A fully static Astro site, deployed as Cloudflare Workers static assets. No backend. The only browser JavaScript is a small script that highlights the current section in the navigation.

## Local development

```sh
npm install
npm run dev
```

## Build and deploy

```sh
npm run build
npx wrangler login
npm run deploy
```

Set your desired Worker name in `wrangler.jsonc` before deployment. For Cloudflare Workers Builds, use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. The assets directory is `dist`.

## Content

Edit `src/data/projects.ts` to update the thesis block (`thesis`), the card content (`projects`) and external links. The CV button links to `/cv.pdf`: add the file at `public/cv.pdf` (not in the repo yet). The forecasting project is hidden until it has content. Replace `forecasting: Project | null = null` with a project object to populate it.

Edit the color variables and layout in `src/styles/global.css`.

## Saved dark palette

The inverted warm palette is preserved in `src/styles/theme-dark.css`. To restore it, import it immediately after `global.css` in each page (including the 404 page):

```astro
import '../styles/global.css';
import '../styles/theme-dark.css';
```

Also change the `theme-color` meta tags to `#292720`. Remove the optional import and restore `theme-color` to `#eadbbc` to return to the original light palette.
