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

Edit `src/content/site.md` to change any text on the site: browser tab, top bar, hero, project cards, about, contact and the 404 page. It is plain, labelled markdown with instructions at the top. `src/lib/siteText.ts` reads it at build time and fails the build with a message naming the file and line if a section or field is missing or malformed.

Edit the colors, the type scale (`--text-*`) and the spacing scale (`--space-1` to `--space-6`) in `src/styles/global.css`. Sizes are in rem.

## Saved dark palette

The inverted warm palette is preserved in `src/styles/theme-dark.css`. To restore it, import it immediately after `global.css` in each page (including the 404 page):

```astro
import '../styles/global.css';
import '../styles/theme-dark.css';
```

Also change the `theme-color` meta tags to `#292720`. Remove the optional import and restore `theme-color` to `#f2efe7` to return to the original light palette.
