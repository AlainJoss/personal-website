/**
 * Reads src/content/site.md, the one file that holds every piece of text on the site,
 * and turns it into typed data for the pages. Runs at build time only.
 *
 * The file is a light, labelled markdown:
 *   ## Section            one per part of the page (Hero, Work, About, ...)
 *   ### Card title        one per project card, inside "## Work"
 *   Label: value          a labelled field, e.g. "Context: SLF - research assistant"
 *   [label](url)          a link
 *   - [label](#id)        a menu entry
 *   plain paragraphs      body text; a blank line separates paragraphs
 *   <!-- note -->         notes are ignored (and can switch a card off)
 *
 * Any problem (missing section, missing or misspelled label, broken link, ...) throws an
 * error that names the file and line, which fails the build.
 */
import rawSource from '../content/site.md?raw';

export type Link = { label: string; href: string };

export type Card = {
  context: string;
  title: string;
  description: string;
  /** Paragraphs after the first one. Rendered with class "card-detail". */
  details: string[];
  tags: string[];
  href?: string;
  linkLabel?: string;
  secondaryLink?: Link;
};

export type Site = {
  meta: { title: string; description: string };
  topBar: { name: string; skipLink: string; menu: Link[] };
  hero: { headline: string; subline: string; paragraphs: string[]; button: Link };
  work: { heading: string; cards: Card[] };
  about: { heading: string; paragraphs: string[] };
  contact: { heading: string; text: string; button: Link; links: Link[] };
  notFound: { title: string; eyebrow: string; headline: string; buttons: [Link, Link] };
};

const FILE = 'src/content/site.md';

type Line = { text: string; no: number };

function fail(no: number | undefined, message: string): never {
  throw new Error(FILE + (no ? ':' + no : '') + ': ' + message);
}

const lineOf = (src: string, index: number) => src.slice(0, index).split('\n').length;

/** Blank out <!-- ... --> notes but keep newlines, so line numbers stay correct. */
function stripNotes(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const start = src.indexOf('<!--', i);
    if (start === -1) { out += src.slice(i); break; }
    out += src.slice(i, start);
    const end = src.indexOf('-->', start + 4);
    if (end === -1) fail(lineOf(src, start), 'a note starts with "<!--" here but is never closed with "-->".');
    const nested = src.indexOf('<!--', start + 4);
    if (nested !== -1 && nested < end) fail(lineOf(src, nested), 'a note starts here with "<!--" while the note opened on line ' + lineOf(src, start) + ' is still open. Close the earlier note with "-->" first.');
    out += src.slice(start, end + 3).replace(/[^\n]/g, '');
    i = end + 3;
  }
  const stray = out.indexOf('-->');
  if (stray !== -1) fail(lineOf(out, stray), 'found "-->" without a matching "<!--".');
  return out;
}

const LINK = /^\[([^\[\]]+)\]\(([^()\s]+)\)$/;

function parseLink(value: string, no: number, what: string): Link {
  const m = LINK.exec(value.trim());
  if (!m) fail(no, what + ' must be a link written as [label](https://...), but it is "' + value.trim() + '".');
  return { label: m[1].trim(), href: m[2] };
}

const KNOWN_LABELS = [
  'Title', 'Description', 'Name', 'Skip link', 'Menu', 'Headline', 'Subline', 'Button',
  'Heading', 'Context', 'Tags', 'Link', 'Second link', 'Eyebrow',
];

type Item =
  | { kind: 'field'; label: string; value: string; no: number }
  | { kind: 'menu'; link: Link; no: number }
  | { kind: 'paragraph'; text: string; no: number };

/** Split the lines of one block (section or card) into fields, menu entries and paragraphs. */
function parseItems(lines: Line[], where: string): Item[] {
  const items: Item[] = [];
  let para: { text: string; no: number } | null = null;
  const flush = () => { if (para) { items.push({ kind: 'paragraph', ...para }); para = null; } };
  for (const { text, no } of lines) {
    const t = text.trim();
    if (t === '') { flush(); continue; }
    if (t.startsWith('#')) fail(no, 'unexpected heading "' + t + '" inside ' + where + '. Use "## " for sections and "### " for cards in "## Work".');
    const menu = /^[-*]\s+(.*)$/.exec(t);
    if (menu) {
      flush();
      items.push({ kind: 'menu', link: parseLink(menu[1], no, 'A menu entry'), no });
      continue;
    }
    const field = /^([A-Za-z][A-Za-z ]*?)\s*:(?:\s+(.*))?$/.exec(t);
    if (field) {
      const label = field[1].trim();
      const known = KNOWN_LABELS.find(k => k.toLowerCase() === label.toLowerCase());
      if (!known) {
        fail(no, 'unknown label "' + label + ':" in ' + where + '. Known labels: ' + KNOWN_LABELS.join(', ') + '. If this is body text, rephrase it so it does not start with a word followed by a colon.');
      }
      if (known !== label) fail(no, 'label "' + label + ':" in ' + where + ' should be written "' + known + ':".');
      flush();
      items.push({ kind: 'field', label: known, value: (field[2] ?? '').trim(), no });
      continue;
    }
    if (para) para.text += ' ' + t;
    else para = { text: t, no };
  }
  flush();
  return items;
}

type CardBlock = { title: string; no: number; lines: Line[] };
type Block = { name: string; no: number; lines: Line[]; cards: CardBlock[] };

function splitBlocks(src: string): Block[] {
  const blocks: Block[] = [];
  let block: Block | null = null;
  let card: CardBlock | null = null;
  src.split('\n').forEach((text, idx) => {
    const no = idx + 1;
    const h3 = /^###\s+(.*?)\s*$/.exec(text);
    const h2 = /^##(?!#)\s*(.*?)\s*$/.exec(text);
    if (h3) {
      if (!block) fail(no, 'a card "### ..." appears before any "## " section.');
      if (h3[1] === '') fail(no, 'a card heading "###" has no title.');
      card = { title: h3[1], no, lines: [] };
      block.cards.push(card);
      return;
    }
    if (h2) {
      block = { name: h2[1], no, lines: [], cards: [] };
      card = null;
      blocks.push(block);
      return;
    }
    if (!block) {
      if (text.trim() !== '') fail(no, 'text appears before the first "## " section heading.');
      return;
    }
    (card ? card.lines : block.lines).push({ text, no });
  });
  return blocks;
}

type Field = { value: string; no: number };

/** Collect labelled fields of a block, checking for misplaced labels and stray paragraphs. */
function collectFields(items: Item[], where: string, allowed: string[], opts: { paragraphs?: boolean; menu?: boolean } = {}) {
  const fields = new Map<string, Field[]>();
  const paragraphs: Field[] = [];
  const menu: Link[] = [];
  for (const it of items) {
    if (it.kind === 'field') {
      if (!allowed.includes(it.label)) {
        fail(it.no, '"' + it.label + ':" does not belong in ' + where + '. Expected here: ' + allowed.map(a => a + ':').join(', ') + '.');
      }
      const list = fields.get(it.label) ?? [];
      list.push({ value: it.value, no: it.no });
      fields.set(it.label, list);
    } else if (it.kind === 'paragraph') {
      if (!opts.paragraphs) fail(it.no, where + ' has text that is not under a label: "' + it.text.slice(0, 60) + '".');
      paragraphs.push({ value: it.text, no: it.no });
    } else {
      if (!opts.menu) fail(it.no, where + ' has a list entry "- ...", which is only used for the menu in "## Top bar".');
      menu.push(it.link);
    }
  }
  const many = (label: string): Field[] => fields.get(label) ?? [];
  const one = (label: string, required = true): string => {
    const list = many(label);
    if (list.length > 1) fail(list[1].no, '"' + label + ':" appears twice in ' + where + '. Keep one.');
    if (list.length === 0 || list[0].value === '') {
      if (required) fail(list[0]?.no, where + ' is missing "' + label + ':".');
      return '';
    }
    return list[0].value;
  };
  return { one, many, paragraphs, menu };
}

const SECTIONS = ['Browser tab and search results', 'Top bar', 'Hero', 'Work', 'About', 'Contact', 'Page not found'];
const q = (s: string) => '"## ' + s + '"';

export function parseSite(source: string): Site {
  const blocks = splitBlocks(stripNotes(source.replace(/\r\n?/g, '\n')));
  const byName = new Map<string, Block>();
  for (const b of blocks) {
    const known = SECTIONS.find(s => s.toLowerCase() === b.name.toLowerCase());
    if (!known) fail(b.no, 'unknown section "## ' + b.name + '". The sections are: ' + SECTIONS.map(s => '## ' + s).join(', ') + '.');
    if (known !== b.name) fail(b.no, 'section "## ' + b.name + '" should be written "## ' + known + '".');
    if (byName.has(known)) fail(b.no, 'section "## ' + known + '" appears twice.');
    if (b.cards.length && known !== 'Work') fail(b.cards[0].no, '"### ' + b.cards[0].title + '" is inside "## ' + known + '". Cards ("### ") only belong in "## Work".');
    byName.set(known, b);
  }
  for (const s of SECTIONS) if (!byName.has(s)) fail(undefined, 'section "## ' + s + '" is missing.');
  if (blocks.map(b => b.name).join('|') !== SECTIONS.join('|')) {
    fail(undefined, 'the sections are out of order. Keep them in page order: ' + SECTIONS.map(s => '## ' + s).join(', ') + '.');
  }
  const get = (s: string) => byName.get(s)!;

  // Browser tab
  let where = q(SECTIONS[0]);
  const metaF = collectFields(parseItems(get(SECTIONS[0]).lines, where), where, ['Title', 'Description']);
  const meta = { title: metaF.one('Title'), description: metaF.one('Description') };

  // Top bar
  where = q('Top bar');
  const topB = get('Top bar');
  const topF = collectFields(parseItems(topB.lines, where), where, ['Name', 'Skip link', 'Menu'], { menu: true });
  if (topF.menu.length === 0) fail(topB.no, where + ' has no menu entries. Write them as "- [Work](#work)".');
  const topBar = { name: topF.one('Name'), skipLink: topF.one('Skip link'), menu: topF.menu };

  // Hero
  where = q('Hero');
  const heroB = get('Hero');
  const heroF = collectFields(parseItems(heroB.lines, where), where, ['Headline', 'Subline', 'Button'], { paragraphs: true });
  const heroButtons = heroF.many('Button');
  if (heroButtons.length !== 1) fail(heroButtons[1]?.no ?? heroB.no, where + ' needs exactly one "Button: [label](mailto:...)", found ' + heroButtons.length + '.');
  if (heroF.paragraphs.length === 0) fail(heroB.no, where + ' has no text paragraph.');
  const hero = {
    headline: heroF.one('Headline'),
    subline: heroF.one('Subline'),
    paragraphs: heroF.paragraphs.map(p => p.value),
    button: parseLink(heroButtons[0].value, heroButtons[0].no, 'The hero "Button:"'),
  };

  // Work
  where = q('Work');
  const workB = get('Work');
  const workF = collectFields(parseItems(workB.lines, where), where, ['Heading']);
  if (workB.cards.length === 0) fail(workB.no, where + ' has no project cards ("### Card title").');
  const cards: Card[] = workB.cards.map(c => {
    const cw = 'card "### ' + c.title + '"';
    const f = collectFields(parseItems(c.lines, cw), cw, ['Context', 'Tags', 'Link', 'Second link'], { paragraphs: true });
    if (f.paragraphs.length === 0) fail(c.no, 'Card "### ' + c.title + '" has no text paragraph.');
    const tags = f.one('Tags', false).split(',').map(t => t.trim()).filter(Boolean);
    const links = f.many('Link');
    const seconds = f.many('Second link');
    if (links.length > 1) fail(links[1].no, cw + ' has two "Link:" lines. Use "Second link:" for the second one.');
    if (seconds.length > 1) fail(seconds[1].no, cw + ' has two "Second link:" lines.');
    if (seconds.length && !links.length) fail(seconds[0].no, cw + ' has "Second link:" but no "Link:".');
    const card: Card = {
      context: f.one('Context'),
      title: c.title,
      description: f.paragraphs[0].value,
      details: f.paragraphs.slice(1).map(p => p.value),
      tags,
    };
    if (links.length) {
      const l = parseLink(links[0].value, links[0].no, 'The "Link:" of ' + cw);
      card.href = l.href;
      card.linkLabel = l.label;
    }
    if (seconds.length) card.secondaryLink = parseLink(seconds[0].value, seconds[0].no, 'The "Second link:" of ' + cw);
    return card;
  });
  const work = { heading: workF.one('Heading'), cards };

  // About
  where = q('About');
  const aboutB = get('About');
  const aboutF = collectFields(parseItems(aboutB.lines, where), where, ['Heading'], { paragraphs: true });
  if (aboutF.paragraphs.length === 0) fail(aboutB.no, where + ' has no text paragraph.');
  const about = { heading: aboutF.one('Heading'), paragraphs: aboutF.paragraphs.map(p => p.value) };

  // Contact
  where = q('Contact');
  const contactB = get('Contact');
  const contactF = collectFields(parseItems(contactB.lines, where), where, ['Heading', 'Button', 'Link'], { paragraphs: true });
  const contactButtons = contactF.many('Button');
  if (contactButtons.length !== 1) fail(contactButtons[1]?.no ?? contactB.no, where + ' needs exactly one "Button:", found ' + contactButtons.length + '.');
  if (contactF.paragraphs.length !== 1) fail(contactF.paragraphs[1]?.no ?? contactB.no, where + ' needs exactly one text paragraph, found ' + contactF.paragraphs.length + '.');
  const contact = {
    heading: contactF.one('Heading'),
    text: contactF.paragraphs[0].value,
    button: parseLink(contactButtons[0].value, contactButtons[0].no, 'The contact "Button:"'),
    links: contactF.many('Link').map(l => parseLink(l.value, l.no, 'A contact "Link:"')),
  };

  // Page not found
  where = q('Page not found');
  const nfB = get('Page not found');
  const nfF = collectFields(parseItems(nfB.lines, where), where, ['Title', 'Eyebrow', 'Headline', 'Button']);
  const nfButtons = nfF.many('Button');
  if (nfButtons.length !== 2) fail(nfB.no, where + ' needs exactly two "Button:" lines, found ' + nfButtons.length + '.');
  const notFound = {
    title: nfF.one('Title'),
    eyebrow: nfF.one('Eyebrow'),
    headline: nfF.one('Headline'),
    buttons: [
      parseLink(nfButtons[0].value, nfButtons[0].no, 'A "Button:" on the "Page not found" page'),
      parseLink(nfButtons[1].value, nfButtons[1].no, 'A "Button:" on the "Page not found" page'),
    ] as [Link, Link],
  };

  return { meta, topBar, hero, work, about, contact, notFound };
}

/** The site text. Import this from pages. */
export const site: Site = parseSite(rawSource);
