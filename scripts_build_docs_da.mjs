#!/usr/bin/env node
// Danish docs generator: templates/docs-da + content/da/docs/<slug>.html -> da/<slug>/index.html.
//   node scripts_build_docs_da.mjs --write   regenerate every Danish docs page
//   node scripts_build_docs_da.mjs --check   fail if a page on disk differs from its source
// A content file has the same sections as the English docs sources (@@ meta, @@ jsonld 0 and up, @@ body).
// Meta fields: title, canonical, description, og:title, og:description, og:image, og:type, article:*_time,
// nav_title (sidebar label), order (sidebar order). The hreflang links come from the groups in i18n.json,
// so a page in a twin group lists every member and x-default. The sidebar lists the older Danish pages
// plus every page in content/da/docs, and marks the current one.
// Production serves the committed pages, so --write output is committed with the change.
import fs from 'node:fs';
import path from 'node:path';
import { parseContent } from './scripts_pages_lib.mjs';
import { hreflangFor } from './scripts_build_marketplace_pages.mjs';

export const CONTENT_DIR = 'content/da/docs';
const TPL = 'templates/docs-da';
const ORIGIN = 'https://maskin.io';
const OLDER = [
  ['/da/', 'Maskin på dansk'], ['/da/hvad-er-en-ai-agent/', 'Hvad er en AI-agent?'], ['/da/ai-agenter/', 'AI-agenter'],
  ['/da/ai-automatisering/', 'AI-automatisering'], ['/da/konkurrentanalyse/', 'Konkurrentanalyse'],
  ['/da/taerskelvaerdier-udbud/', 'Tærskelværdier og udbud'], ['/da/ai-storskalaprojekter/', 'AI-storskalaprojekter'],
  ['/da/ai-vaerktoejer/', 'AI-værktøjer'], ['/da/saet-stroem/', 'Sæt strøm til din forretning'],
  ['/da/bogforing/', 'Få kvitteringer ind som udkast'], ['/da/producenter/', 'Leverandørovervågning for producenter'],
  ['/da/produktteams/', 'Produktindsigt for produktteams'],
];
const read = (f) => fs.readFileSync(f, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function listContent() {
  return fs.existsSync(CONTENT_DIR) ? fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.html')).sort().map((f) => path.join(CONTENT_DIR, f)) : [];
}
export const outPathFor = (cp) => path.join('da', path.basename(cp, '.html'), 'index.html');

function sidebar(current, pages) {
  const li = ([href, label]) => `<li><a${href === current ? ' class="is-active" aria-current="page"' : ''} href="${href}">${label}</a></li>`;
  const docs = pages.map((p) => [new URL(p.meta.canonical).pathname, p.meta.nav_title]);
  return '<aside class="doc-sidebar" id="docsidebar">'
    + `<nav class="doc-sidebar__group" aria-label="Dansk"><p class="doc-sidebar__title">Dansk</p><ul class="doc-sidebar__list">${OLDER.map(li).join('')}</ul></nav>`
    + `<nav class="doc-sidebar__group" aria-label="Dokumentation på dansk"><p class="doc-sidebar__title">Dokumentation på dansk</p><ul class="doc-sidebar__list">${docs.map(li).join('')}</ul></nav>`
    + '</aside>';
}

export function renderPage(page, pages) {
  const { meta, sections } = page;
  for (const k of ['title', 'canonical', 'description', 'og:title', 'og:description', 'og:image', 'nav_title']) {
    if (!meta[k]) throw new Error(`${meta.canonical || '(page)'}: missing meta ${k}`);
  }
  const canonicalPath = new URL(meta.canonical).pathname;
  const values = { title: esc(meta.title), description: esc(meta.description), canonical: meta.canonical,
    'og:type': meta['og:type'] || 'article', 'og:url': meta.canonical, 'og:title': esc(meta['og:title']),
    'og:description': esc(meta['og:description']), 'og:image': meta['og:image'],
    'og:image:width': meta['og:image:width'] || '1200', 'og:image:height': meta['og:image:height'] || '630',
    'twitter:title': esc(meta['twitter:title'] || meta['og:title']), 'twitter:description': esc(meta['twitter:description'] || meta['og:description']),
    'twitter:image': meta['twitter:image'] || meta['og:image'] };
  const opt = (tag) => (tag ? `\n${tag}` : '');
  values.hreflang = hreflangFor(canonicalPath.replace(/^\//, ''));
  values.robots_line = opt(meta.robots && `<meta name="robots" content="${meta.robots}">`);
  values.og_image_alt_line = opt(meta['og:image:alt'] && `<meta property="og:image:alt" content="${esc(meta['og:image:alt'])}">`);
  values.article_lines = ['published', 'modified'].map((k) => opt(meta[`article:${k}_time`] && `<meta property="article:${k}_time" content="${meta[`article:${k}_time`]}">`)).join('');
  values.cta_off_comment = '';
  values.head_extra = '';
  values.jsonld_blocks = Object.keys(sections).filter((k) => k.startsWith('jsonld ')).sort().map((k) => `<script type="application/ld+json">${sections[k]}</script>\n`).join('');
  const head = read(`${TPL}/head.html`).replace(/%%([^%]+)%%/g, (_, n) => { if (!(n in values)) throw new Error(`template token ${n} has no value`); return values[n]; });
  return head + read(`${TPL}/pre.html`) + sidebar(canonicalPath, pages) + '\n' + read(`${TPL}/mainopen.html`) + sections.body + read(`${TPL}/tail.html`);
}

export function loadPages() {
  return listContent().map((cp) => ({ cp, ...parseContent(read(cp)) }))
    .sort((a, b) => Number(a.meta.order || 99) - Number(b.meta.order || 99) || a.cp.localeCompare(b.cp));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const check = args.includes('--check');
  if (!write && !check) { console.error('usage: --write | --check'); process.exit(2); }
  const pages = loadPages();
  const bad = [];
  let same = 0;
  for (const p of pages) {
    const html = renderPage(p, pages);
    const dst = outPathFor(p.cp);
    if (write) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, html); }
    if (check) { if (fs.existsSync(dst) && read(dst) === html) same++; else bad.push(dst); }
  }
  if (check) {
    console.log(`Danish docs pages: ${same} identical to the generated page, ${bad.length} differ`);
    for (const b of bad) console.log(`  DIFF ${b}`);
    process.exit(bad.length ? 1 : 0);
  }
  console.log(`Wrote ${pages.length} Danish docs pages.`);
}
