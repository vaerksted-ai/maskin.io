#!/usr/bin/env node
// Marketplace flow-page generator (one template + one strings file and one body file per page and language).
//   node scripts_build_marketplace_pages.mjs --write   regenerate every page that has content/<lang>/marketplace/<slug>.json
//   node scripts_build_marketplace_pages.mjs --check   fail if any generated page on disk differs from its source
// content/<lang>/marketplace/<slug>.json has "fields" (out, lang, og_locale, home_href, hub_href, canonical_path) and "strings".
// content/<lang>/chrome.json holds the strings every page of that language shares (nav, footer, breadcrumb names); a page's own strings win.
// content/<lang>/hub-data.json (optional) holds the hub's own words and the per-flow titles, descriptions and links for that language.
// The hreflang links come from the "groups" in i18n.json, so a page in a twin group lists every member and x-default.
// A page can name its own template in fields.template (the hub does); the default is the flow-page template.
// The page body (everything inside <main>) lives next to it in content/<lang>/marketplace/<slug>.html.
// Strings whose key starts with "ld." sit inside JSON-LD and are JSON-escaped on the way in.
// Production serves the committed pages, so --write output is committed with the change.
import fs from 'node:fs';
import path from 'node:path';
import { loadData, render as renderHubRegions } from './scripts_build_marketplace_hub.mjs';

export const TEMPLATE = 'templates/marketplace-flow/index.html';
export const CONTENT = 'content';
const FIELDS = ['out', 'lang', 'og_locale', 'home_href', 'hub_href', 'canonical_path'];
const ORIGIN = 'https://maskin.io';

function readJson(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

// hreflang block for a page, from the twin groups in i18n.json. Empty when the page is in no group.
export function hreflangFor(canonicalPath, manifest = readJson('i18n.json')) {
  const here = `/${canonicalPath}`;
  for (const members of Object.values(manifest?.groups || {})) {
    if (!Object.values(members).includes(here)) continue;
    const rows = [...Object.entries(members).map(([lg, p]) => [lg, ORIGIN + p]), ['x-default', ORIGIN + '/']];
    return rows.map(([lg, href]) => `\n<link rel="alternate" hreflang="${lg}" href="${href}">`).join('');
  }
  return '';
}

export function listPages() {
  const out = [];
  for (const e of fs.readdirSync(CONTENT, { withFileTypes: true })) {
    const dir = path.join(CONTENT, e.name, 'marketplace');
    if (!e.isDirectory() || !fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) out.push(path.join(dir, f));
  }
  return out.sort();
}

export function renderPage(doc, body, template = fs.readFileSync(doc.fields?.template || TEMPLATE, 'utf8')) {
  for (const f of FIELDS) if (typeof doc.fields?.[f] !== 'string') throw new Error(`fields.${f} is missing`);
  const chrome = readJson(path.join(CONTENT, doc.fields.lang, 'chrome.json'))?.strings || {};
  const strings = { ...chrome, ...doc.strings };
  const values = { ...doc.fields, main: body, hreflang: hreflangFor(doc.fields.canonical_path),
    og_image_width: '1200', og_image_height: '630',
    og_image_alt_line: strings.og_image_alt ? `\n<meta property="og:image:alt" content="${strings.og_image_alt}">` : '',
    twitter_image_alt_line: strings.og_image_alt ? `\n<meta name="twitter:image:alt" content="${strings.og_image_alt}">` : '',
    head_extra_early: '', head_extra: '', body_extra: '', webpage_extra: '', graph_extra: '' };
  for (const [k, v] of Object.entries(strings)) values[k] = k.startsWith('ld.') ? JSON.stringify(v).slice(1, -1) : v;
  const used = new Set();
  const html = template.replace(/%%([^%]+)%%/g, (_, name) => {
    if (!(name in values)) throw new Error(`template token ${name} has no value`);
    used.add(name);
    return values[name];
  });
  const unused = Object.keys({ ...doc.fields, ...doc.strings }).filter((k) => !used.has(k) && k !== 'out' && k !== 'template' && k !== 'og_image_alt');
  if (unused.length) throw new Error(`strings not used by the template: ${unused.join(', ')}`);
  // The hub's card grid, group pills and JSON-LD list come from marketplace/flows.json, as before.
  return html.includes('<!-- hub:grid:start -->') ? renderHubRegions(html, loadData(), readJson(path.join(CONTENT, doc.fields.lang, 'hub-data.json'))) : html;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const write = args.includes('--write');
  if (!check && !write) { console.error('usage: --write | --check'); process.exit(2); }
  let exact = 0;
  const bad = [];
  for (const file of listPages()) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const body = fs.readFileSync(file.replace(/\.json$/, '.html'), 'utf8');
    const html = renderPage(doc, body);
    const dst = doc.fields.out;
    if (write) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.writeFileSync(dst, html);
    }
    if (check) {
      if (fs.existsSync(dst) && fs.readFileSync(dst, 'utf8') === html) exact++;
      else bad.push(dst);
    }
  }
  if (check) {
    if (bad.length) { console.error(`marketplace pages differ from their source: ${bad.join(', ')}`); process.exit(1); }
    console.log(`marketplace pages: ${exact} identical`);
  } else console.log('marketplace pages: written');
}
