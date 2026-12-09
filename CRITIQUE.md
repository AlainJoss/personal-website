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

---

# Round 2 changes

Alain's decisions for this round were given up front; this section records what was done and why.

**Positioning and copy**
- `h1` is "Full-stack data scientist.", subline "From raw data to production systems.", then one
  line that says what full stack means (data pipelines, databases, machine learning models, and
  the cloud services that run and monitor them). Why: the site now addresses clients and
  collaborators as well as employers, and "machine learning engineer" alone undersold the range.
- "Machine learning engineer" stays in the first About sentence and in the meta and og
  descriptions, so the page is still found under that term. `<title>` is
  "Alain Joss – Full-stack data scientist".
- The hero paragraph is about him: work across research and industry, the SLF pipeline, the
  Energy Now prototype, the two co-authored papers. The thesis and the degree are no longer in
  the hero. Why: the thesis is one project, and leading with the master's read as "student".
- "I'm looking for an ML engineering role at a startup" is removed. No job-search wording is
  left in the pages or the README.
- The CV button, the `cvHref` constant and the `cv.pdf` TODOs are removed (hero, contact,
  README). Contact has a "CV on request." line instead. This closes round 1's open issue 1: no
  dead link remains.
- Contact: one sentence inviting people to write directly, the address as text, one
  "Email me" button. Email is the single call to action on the page.
- GitHub and LinkedIn: both are real links in the repo (`https://github.com/alainjoss`,
  `https://linkedin.com/in/alainjoss`), so they were kept, as plain text links under the
  contact button instead of buttons. Neither URL was opened or verified this round.
- Middle dots replaced by " – " in the card context lines; em dashes in the page titles
  replaced by en dashes. `archive/` was left as it is.
- About gained one fact from the CV that was missing: the thesis was written at the Swiss Data
  Science Center.

**Layout and type**
- `global.css` was rewritten rather than patched. One type scale (`--text-xs` .75rem,
  `--text-sm` .875rem, `--text-base` 1.03125rem, `--text-lg` 1.25rem, `--text-xl` 1.5rem,
  `--text-2xl` 2.25rem) and one spacing scale (`--space-1` .25rem to `--space-6` 4rem).
- Body size everywhere is `--text-base` = 1.03125rem, the size the hero paragraph had (16.5px).
  Hero text, About, Contact and card descriptions and details all use it. It no longer shrinks
  on phones, so it is the same size at every width.
- `h1` went from up to 52px to 2.25rem (2rem on narrow screens). Section headings are 1.5rem,
  card titles 1.25rem.
- Everything is in rem, including radii and the 1.5px card and button borders (.09375rem). The
  1px tag border is the only px value left. Breakpoints are in em.
- Nav: "Alain Joss" capitalised on the left, links on the right, inside the same 70rem column
  as the content, so both edges line up with the page. The rule under the nav is gone.
- The rules between sections are gone. Sections are separated by `--space-6` and heading size.
- Dead CSS from older layouts (round 1 open issue 10, first half) was dropped in the rewrite.

**Cards and buttons**
- One `.card` style. The thesis is the first card in the grid, with the same style as the rest:
  context line, title, one-sentence description, three tags (flow matching, ML weather models,
  generative models) and the repository link. The Specify / Guide / Evaluate boxes and the
  orange offset shadow are removed.
- Cards that are links lift on hover with the food-web card's old treatment (move up-left by
  .125rem, .25rem ink shadow). Cards without a link do not move. Nothing has a shadow at rest.
- One `.button` style: outline, transparent, with that same hover lift. No filled button
  anywhere, including the 404 page.
- The grid is two columns on desktop (2 × 2 for four cards), one column below 44em. Why: three
  columns left the fourth card orphaned.
- The thin rule above the link label inside cards was removed along with the section rules.

**Judgement calls not covered by the brief**
- The thesis no longer has its own section, so the "Thesis" nav item was removed; the nav is
  Work / About / Contact. The thesis card sits under the "Work" heading, first in the grid.
  If the card should follow the hero with no heading in between, the heading is the one line
  to remove.
- The sticky header was kept.
- `theme-dark.css` was not touched. It still overrides `--hover-muted`, which no longer exists.

**Verification**
- `npm run build` passes after each commit (3 pages).
- Still not seen in a browser: none is installed in this environment. The layout was written
  and checked by reading the CSS only.

# Still weak / for round 3

1. **Nobody has looked at it rendered.** Two rounds of layout changes are unseen. Check the nav
   alignment, the 2 × 2 grid with uneven card heights (the thesis card has no detail line), and
   the body size on a phone, where 1.03125rem monospace gives short lines.
2. **"Industry" and "ship what I build" rest on thin evidence on the page.** The work shown is
   research assistant work, a challenge prototype and a thesis. The production claim (databases,
   cloud services, monitoring) appears only in its generic form, with no example. One concrete
   shipped system, named and described, would carry the headline. Needs Alain's input.
3. **Two of four cards have no link** (SLF pipeline, heat pump controller), and the Scientific
   Data paper is named without a link. No URLs for these are in the repo.
4. **The GitHub and LinkedIn URLs are unverified.** The thesis repository is under
   `github.com/AlainJoss`, which matches, but the LinkedIn address should be checked by hand.
5. **"CV on request" adds a step for employers.** That is the decision; revisit it if a CV
   exists that can be published.
6. **The thesis card still has no result or figure**, and now less text than before.
7. **No social preview image** (`og:image`).
8. **No stack named anywhere** (languages, frameworks, cloud). Only the generic form was
   allowed this round.
9. **The hero repeats the cards.** The SLF pipeline, the heat pump prototype and the papers are
   in the hero paragraph and again directly below. Once item 2 is solved, the hero could be
   shorter.
10. **Housekeeping:** `package.json` and `wrangler.jsonc` are still named `project-portfolio`;
    `theme-dark.css` is not wired to `prefers-color-scheme` and has a stale variable.

---

# Round 3 changes

Facts were taken only from the repo and from Alain's CV source (read as a reference, not added
to the repo). Card layout, card style and section spacing were left as they were in round 2.

**Hero**
- Removed the "Full stack means data pipelines, databases, machine learning models, and the
  cloud services that run and monitor them." line. Why: Alain's decision, and neither source
  backs databases, cloud services or monitoring.
- Headline and subline unchanged.
- The one long chained sentence is now four short ones. "I'm Alain, based in Zürich. I ship what
  I build." stands alone, then three sentences that each start from what he built (the micro-CT
  pipeline, the ML pipeline for the heat pump prototype, the graph algorithm and simulations
  behind the Communications Biology study). No job titles in the hero.
- "I work across research and industry" was dropped. Why: the CV lists research assistant and
  teaching assistant roles, a thesis and two competitions, and no industry position, so the
  page could not back "industry". If there is industry work that is not in the CV, it can go
  back in with one concrete example.
- Meta and og description: "databases" and "the cloud services that run and monitor them" were
  replaced by "data pipelines, machine learning models and simulations, and ships what he
  builds", for the same reason. "Machine learning engineer" is still in it.

**Headline backing (Feedback's point)**
- What the sources support, and where it now shows:
  - Scale: the SLF pipeline segments micro-CT scans of up to 100 GB (hero and card).
  - End to end: at WSL he worked on dataset collection, validation, analysis and visualization
    for the Swiss metaweb (Scientific Data), and on the algorithm and simulations for the
    Communications Biology paper. The food web card now says both, and its summary reads "from
    data collection to two published papers". Before, the data side was not on the page at all.
  - Reproducibility: he organized "Navigating Coding Nightmares", a workshop on reproducible
    data pipelines, at SLF. This replaces the SLF detail line that only restated the summary.
  - Shipped and judged: the heat pump prototype won first place in December 2024 and two team
    members are developing it into Elenir. The card now states the result and the date.
- **What the sources do not support: any production claim.** Nothing in the CV or the repo
  says a system was deployed, run in production, used by named users, or monitored. The heat
  pump controller is a prototype; the SLF pipeline is described as developed, with no statement
  about who runs it or how often; the thesis is research. So no "production", "deployed" or
  "in use" wording was added to any card. The subline "From raw data to production systems."
  was kept because the brief says so, but it is still ahead of the evidence on the page. The
  Finance app is the obvious place to close that gap.
- Hidden Finance app slot: a commented-out entry at the end of the `projects` array in
  `src/data/projects.ts`, with a TODO saying it goes live around Dec 31 and that Alain supplies
  the content. It is a comment, so it cannot render; the built page has four cards.

**Thesis card**
- TODO comment on the thesis entry in `projects.ts` for a one-sentence result and one number,
  both to come from Alain. Nothing was invented and the card text is unchanged.

**Hero buttons row**
- "Email me" button, then GitHub and LinkedIn as plain bold text links with no underline, each
  with the ↗ used on the cards. The arrow turns accent-coloured on hover and focus.
- The Email button carries the same ↗ (also in Contact and on the 404 page, so every Email
  button looks the same). `.button` gained a gap for it; nothing else about the button changed.
- GitHub and LinkedIn were removed from the Contact section, so each appears once. URLs are the
  ones already in the repo.

**About**
- Starts with the master's degree. "Based in Zürich" is no longer repeated.
- "Machine learning engineer" kept, in the first paragraph.
- Teaching line corrected to what the CV says: teaching assistant for the course Data Science
  for Environmental Systems at ETH Zurich, where he led tutorials and developed projects.
  Before, it read as if he had taught the subject.
- One CV item added: second place in the UBS Challenge at a 24-hour datathon hosted by the ETH
  Analytics Club in April 2024, with an anomaly detector built on social media data. The other
  new CV item, the SLF workshop, went on the SLF card instead, to keep About to three short
  paragraphs.

**Contact**
- The spelled-out address and "CV on request." are gone.
- New copy: "Working on something with data in it? Whether it's a collaboration, a project, or
  just a question, I'd be glad to hear about it." Then one "Email me" button.
- Email buttons on the home page: one in the hero, one in Contact.
- On the research: one web search for how personal and freelancer sites word this section. It
  returned general advice (a line or two of plain, low-jargon copy before the call to action)
  and no lines worth borrowing, so the three phrasings are written from that advice, not
  adapted from specific sites.

**Alternative contact phrasings (pick one, or keep the current one)**
1. "Got a project, an idea for a collaboration, or a data problem you keep circling? Send me a
   few lines. No brief needed."
2. "If you think we could build something together, or you just want to talk data, my inbox is
   open."

**Verification**
- `npm run build` passes (3 pages). Checked in the built HTML: four cards, no "Finance app", no
  "CV on request", no "Full stack means", the address only inside `mailto:` links.
- Still not seen in a browser: none is installed here. The new hero row and the longer food web
  card have not been looked at rendered.

# Still weak / for round 4

1. **The subline promises production systems and the page shows none.** See "Headline backing".
   Either the Finance app card supplies it, or Alain names a system that was deployed or used
   (who used it, for what, since when), or the subline changes.
2. **Three rounds, never seen rendered.** Check the hero row on a phone (button plus two links
   may wrap), and the 2 × 2 grid now that the food web card is clearly the longest.
3. **The thesis card has no result and no number.** TODO is in `projects.ts`.
4. **"I ship what I build" has no linked proof for two of three hero sentences.** The SLF
   pipeline and the heat pump controller still have no link. The CV has a LinkedIn post for the
   Energy Now win and a link to elenir.ch; both could go on the card if Alain wants them public.
5. **The Scientific Data paper has a URL in the CV** but the food web card can only link to one
   place, because the whole card is the link. Linking both papers needs a change to the card,
   which was out of bounds this round.
6. **The datathon result is only a sentence in About.** The CV has a GitHub repository for it;
   it could be a fifth card, or the Finance app can take that slot.
7. **Was the SLF pipeline used after he built it?** One sentence on who runs it and on how many
   scans would turn "built" into "in use". Needs Alain's input.
8. **The three hero sentences all open with "I've built".** Deliberate, to match the phrase he
   likes, but worth reading aloud once.
9. **No stack named anywhere.** The CV lists one (Python, PyTorch, scikit-learn, Polars, xarray,
   Zarr, Docker and more); it was not part of this round's brief.
10. **GitHub and LinkedIn URLs are still unverified** and are now on the first screen.
11. **Carried over:** no `og:image`; `package.json` and `wrangler.jsonc` are still named
    `project-portfolio`; `theme-dark.css` is not wired up and has a stale variable.

# Round 4 changes

Layout, spacing and card style are unchanged from round 3. All copy comes from the CV and the
repo. `npm run build` passes (3 pages). Still not seen in a browser: none is installed here.

**Subline**
- Now "From raw data to production." The headline stays. Alain plans to ship the finance app
  and the thesis demo on his VMs within about a month, which backs the claim.

**Hero**
- Back to the round-2 rhythm: one short line, one longer paragraph, then the Email button.
- The three "I've built ..." sentences and the "snow of up to 100 GB" phrasing are gone. The
  longer paragraph is two sentences of prose: how he works, then where that has taken him.
- "I work across research and industry" is back, by Alain's decision. A client confirmation is
  pending; he removes it if it falls through.
- Later removed again, by Alain's later decision: the hero paragraph now starts "I like to take a problem the whole way". He adds industry work when real projects come in.
- GitHub and LinkedIn are no longer in the hero. Only the Email button with its arrow.

**Food web card, now about both papers**
- Fixed the contribution: validation, analysis and visualization of the metaweb dataset. Data
  collection is no longer claimed anywhere, including the tags ("data validation" replaces
  "data collection").
- Two sentences, one per paper, then "Co-author of two papers published in Nature Portfolio
  journals."
- Title changed from "Food web resilience" to "Food web research", because the dataset paper is
  not about resilience.
- Both papers are linked: "Dataset paper" (Scientific Data, URL from the CV) and "Simulation
  paper" (Communications Biology). Two identical "Read the paper" labels would have been
  indistinguishable, so the labels say which is which without naming the journals.
- How: a card can now carry a `links` list in `projects.ts`. Such a card renders as an
  `<article>` with two separate anchors in the footer, because a link cannot contain links. The
  card looks the same at rest. What differs: the whole card is no longer clickable and does not
  lift on hover; each footer link turns its arrow accent-coloured on hover, like the plain
  links in Contact. The footer links sit side by side on the left instead of one label with
  the arrow pushed to the right edge.

**Micro-CT card**
- "Navigating Coding Nightmares" removed. The card detail is now just "Built for large-scale
  scientific data."

**About**
- First paragraph untouched, word for word.
- The rest is told in order instead of listed: WSL between the two degrees (the CV dates put it
  between the bachelor's and the start of the master's) and the two papers that came out of it,
  then the master's years (teaching at ETH, SLF, the thesis at the Swiss Data Science Center).
- A last paragraph for personality: the SLF workshop Navigating Coding Nightmares, and the two
  competitions (second in the UBS Challenge at the 24-hour datathon, first at the ETH Energy
  Now Challenge).
- "Machine learning engineer" stays, in the untouched first paragraph.

**Contact**
- Copy is Alain's pick, unpolished: "Got a project, an idea for a collaboration, or a data
  problem you keep circling? Send me a few lines." No "No brief needed".
- One Email button, with GitHub and LinkedIn beside it as plain links. This is now the only
  place those two links appear.

**Kept as they were**
- The thesis TODO for the result sentence and number. Nothing invented.
- The hidden, commented-out Finance app slot.

# Still weak / for round 5

1. **Four rounds, never seen rendered.** Look at the food web card footer (two links side by
   side) next to the thesis card footer (label left, arrow right), and at the Contact row on a
   phone, where the button plus two links may wrap.
2. **Three sentences are my reading, not CV facts.** Alain should confirm or cut each: "I like
   to take a problem the whole way" (hero), "The environmental sciences stayed with me through
   the master's" and "I care about code that other people can rerun" / "I like building against
   the clock" (About).
3. **"From raw data to production" and "research and industry" are both promises for now.** The
   first needs the finance app and the thesis demo live, the second the client confirmation.
   The Finance app slot is ready in `projects.ts`.
4. **The hero no longer names the SLF pipeline's scale or the papers.** That was the price of
   not reading like a list. The cards carry those details.
5. **The food web card is the only card that is not one big link.** If the mixed behaviour
   bothers Alain, the alternative is to make every card an article with footer links.
6. **The thesis card has no result and no number.** TODO is in `projects.ts`.
7. **The SLF and heat pump cards still have no link.** The CV has a LinkedIn post for the
   Energy Now win and a link to elenir.ch, if Alain wants them public.
8. **The datathon's anomaly detector has a GitHub repository in the CV** and is only a clause in
   About.
9. **No stack named anywhere.** The CV lists one.
10. **GitHub and LinkedIn URLs are still unverified.**
11. **Carried over:** no `og:image`; `package.json` and `wrangler.jsonc` are still named
    `project-portfolio`; `theme-dark.css` is not wired up and has a stale variable.
