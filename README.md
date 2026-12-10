# alainjoss.ch

Static Astro site, deployed as Cloudflare Workers static assets.

**Edit the text:** all text on the site lives in `src/content/site.md`. Edit only that file; the
instructions are at its top. If something in it is broken, the build fails and names the line.

**Preview:** run `~/refresh-preview.sh` on the VM (builds and publishes to https://personal-website.exe.xyz).

**Deploy:** push to `main`. Cloudflare Workers Builds runs `npm run build` and publishes `dist`.
