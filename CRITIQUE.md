# Critique of PR #1 (round 1)

Reviewed: `git diff origin/main...HEAD` and the resulting `src/pages/index.astro`,
`src/pages/about.astro`, `src/pages/404.astro`, `src/data/projects.ts`, `src/styles/global.css`.

Yardstick: a recruiter or founder must get, in 10 seconds, **what he builds, proof, CV, contact**.

Verdict: the PR swapped the headline and deleted the product cards, but the page underneath is
still the freelance one-pager. The first screen is a wall of text, the proof is buried in prose,
and the primary button is a dead link.

## 1. The hero is a CV paragraph, not a pitch

- Three dense paragraphs (about 110 words) in 16.5px monospace. Nobody reads that in 10 seconds.
- "ML engineer" is said three times before any proof: in the `h1`, again in the first hero
  paragraph ("Hi, I'm Alain. ML engineer in Zürich."), and again in About.
- Paragraph 2 crams the thesis, two papers and the SLF pipeline into two sentences. The thesis,
  which is the strongest thing he has, gets the same weight as everything else.
- Paragraph 3 spends three sentences on Energy Now and then tacks "I'm looking for an ML role at
  a startup" onto the end, where it reads as an afterthought.
- "I recently completed my master's" is vague and will age. The degree and year are the fact.

## 2. The thesis is not the flagship

- The card is titled "Guided weather generation". The actual thesis title, the words "master's
  thesis" and "Swiss Data Science Center" appear nowhere in the Projects section.
- It is one of two equal-sized cards, visually identical to the food-web card.
- "Flow matching" only appears as a tag. The second tag is "machine learning", which says nothing
  on an ML engineer's site.
- The link label is "Explore my master's thesis", but the link goes to a GitHub repository.

## 3. Half the proof claimed in the hero has no home on the page

- The SLF micro-CT pipeline (100 GB) and the Energy Now win are both named in the hero and then
  never appear again. The Projects section has two cards, so the page looks thinner than the
  hero says it is.
- The Scientific Data paper is mentioned with no link. (No link exists in the repo, so this
  cannot be fixed this round.)
- "Selected research and tools I've built or contributed to." sits directly above a subheading
  "Selected research". Redundant, and there are no "tools" left after the PR removed them.
- The `products` section type and the "Products in progress" heading are still in the code,
  kept alive by a filter. Dead code from the removed product section.

## 4. Freelance and product-pitch leftovers

- `<title>` and `og:title` are still "Alain Joss — Data science & ML engineering". That is a
  service offering, not a job title, and it is what shows in the browser tab, in search results
  and in every link preview. The PR fixed the description and left the title.
- The whole **Approach** section is a consulting pitch: "Understand the problem", "the people
  using the results", "Build across the stack", "Keep understanding intact". It contains zero
  facts. A client reads that; a founder hiring an engineer skips it.
- "An engineer at heart, curious across disciplines." Generic; could be on anyone's site.
- Contact heading "Let's build something useful." is the freelance call to action with the
  freelance body text removed.
- About, last paragraph: "tools that automate repetitive work while preserving understanding and
  helping people develop new mental models" is the pitch for the removed numerino/tabulino
  products. Without them it is abstract and unexplained.
- About, first paragraph: "curious about systems, I like moving between disciplines, and I
  particularly like building things" is filler, and the paragraph repeats the hero.

## 5. CTAs and contact

- **The primary button on the page is a 404.** `/cv.pdf` does not exist. This is known and has
  to stay a TODO until the real file is added, but it must not ship like this.
- The TODO comment is copy-pasted in two places, so the link can drift.
- The hero "Get in touch" only scrolls to the bottom of the page, where there is a second
  "Get in touch" that does the real thing. Contact is two clicks away from the first screen.
- The contact section has three ways to send the same email (button, pill, intro sentence) and
  never shows the address as text, so it cannot be copied.

## 6. Navigation, 404, housekeeping

- Nav item "Featured" points at the hero. It is the top of the page, not a feature, and it is
  permanently underlined on load.
- Five nav items for a page this small, one of them (Approach) leading to filler.
- 404 page: "Return to the project index" is wording from an older site. No description, no
  theme colour, no contact. Since the CV link currently 404s, this is the page the primary
  button leads to.
- No canonical URL or `og:url`.
- `about.astro` is a redirect to `/#about`. Fine as long as the `#about` section stays.
- README says "No backend or browser JavaScript is required", while `index.astro` ships a nav
  script, and it documents a `theme-color` value the site does not use.
- `global.css` carries dead rules from earlier layouts (`.about-page`, `.background-summary`,
  `.cursor`, `.intro-copy`, `.experience-note`, `footer`). There is no footer in the markup.

## What the PR got right

- The headline is specific and correct.
- CV as the filled primary button, contact as the outlined secondary: right hierarchy.
- Removing the half-built product cards was the right call.
- The paper styling was left alone.

---

# Changes made

Each item names the critique point it answers.

**Hero (§1, §5)**
- Three paragraphs (about 110 words) cut to two short ones (about 50 words). The first says what
  he built for the thesis; the second gives the degree, the research assistant work, the Energy
  Now win and, once, at the end, that he is looking for a startup role.
- Dropped "Hi, I'm Alain. ML engineer in Zürich." because the `h1` already says it. Replaced
  "recently completed my master's" with "MSc in Data Science, University of Zürich, 2026".
- The detail that used to be crammed into hero prose (100 GB, the journals, Elenir) moved into
  the cards below, where it can be scanned.
- The secondary hero button is now "Email me" and opens a mail directly, instead of scrolling to
  a second button at the bottom. Contact is one click from the first screen.

**Thesis as flagship (§2)**
- New full-width block directly under the hero, the only card with the accent shadow. It is the
  largest thing on the page after the headline.
- It carries the real thesis title, "Master's thesis · Swiss Data Science Center" above it, a
  one-sentence statement of what it is, and three labelled steps (Specify, Guide, Evaluate).
  All wording is taken from the existing card and hero text; no results or numbers were added.
- Link label changed from "Explore my master's thesis" to "Thesis repository on GitHub", which
  is what the link is.
- Tags: dropped "machine learning", added "generative models" and "weather".

**Other work (§3)**
- The SLF micro-CT pipeline and the Energy Now controller now have their own cards, so the proof
  named in the hero exists on the page. They have no links because the repo has none; they
  render as plain cards with no footer.
- Each card has a context line (where, in what role). The food-web card now names both journals
  and its link label says which paper it opens.
- Removed the redundant "Selected research and tools..." intro and "Selected research"
  subheading, and the dead `products` section type with its "Products in progress" heading.
- The grid fits three cards per row on desktop instead of leaving an orphan in a two-column grid.

**Freelance and filler removed (§4)**
- `<title>` and `og:title`: "Data science & ML engineering" became "Machine learning engineer".
- Deleted the Approach section and its nav item. It was a consulting pitch with no facts in it.
- Contact heading "Let's build something useful." became "Contact".
- About: removed the "curious about systems..." sentence and the "automate repetitive work...
  mental models" paragraph. What is left is education, research and teaching: two paragraphs
  of facts that the hero does not already state.

**Contact and CV (§5)**
- The email address is now visible as text in the contact section, so it can be copied.
- One email route in the contact section instead of three; GitHub and LinkedIn are buttons next
  to the CV.
- The `/cv.pdf` path lives in one constant with one TODO comment. **The file is still missing
  and the button still 404s.** No PDF was fabricated.

**Navigation, 404, housekeeping (§6)**
- Nav is now Thesis / Work / About / Contact. "Featured" is gone; the wordmark links to the top.
  No nav item is underlined while the hero is on screen.
- 404 page: proper head, "Back to the homepage" and "Email me" buttons instead of "Return to the
  project index".
- Added canonical URL and `og:url` (`https://alainjoss.ch/`).
- README: corrected the "no browser JavaScript" claim and noted where the CV file goes.
- Removed CSS that belonged to the deleted Approach and project-subsection markup.

**Unchanged on purpose**
- The headline, the paper palette, the mono type, the card and button styles.
- `about.astro` still redirects to `/#about`, which still exists.
- The `forecasting` placeholder in `projects.ts`.

**Verification**
- `npm run build` passes (3 pages).
- Not checked in a browser: no browser is installed in this environment. The new flagship block
  and the three-column grid were written against the existing CSS but have not been seen
  rendered, on desktop or mobile.

# Still weak / for next round

1. **`public/cv.pdf` does not exist.** The primary button is a dead link. This blocks shipping.
2. **Nobody has looked at the new layout.** Check the flagship block and the card grid at
   desktop, tablet and phone widths before deploying.
3. **The flagship has no result and no picture.** It says what was built, not how well it worked.
   One number from the thesis and one figure (a generated extreme event next to a reference)
   would do more than any copy change. Needs Alain's input.
4. **Two of three "Other work" cards have no link.** SLF pipeline and Energy Now are claims
   without evidence. A repo, a write-up, the challenge page or an Elenir link would fix it.
5. **The Scientific Data paper is named but not linked.** The URL is not in the repo.
6. **The SLF card is thin.** Its detail line mostly restates its summary. Methods, stack or
   throughput would make it real.
7. **No social preview image** (`og:image`), so shared links show a bare text card.
8. **No stack anywhere.** A founder scanning for PyTorch, Python, cluster or cloud experience
   finds nothing. Add only what the CV supports.
9. **No availability or start date.** "Looking for a startup role" does not say from when.
10. **Leftover dead CSS** from older layouts (`.about-page`, `.background-summary`, `.cursor`,
    `.intro-copy`, `.experience-note`, `footer`), and `package.json` / `wrangler.jsonc` are
    still named `project-portfolio`.
11. **The dark palette is not wired up.** `theme-dark.css` exists but nothing follows
    `prefers-color-scheme`.
