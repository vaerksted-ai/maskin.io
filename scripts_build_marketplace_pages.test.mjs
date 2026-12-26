import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { listPages, renderPage, hreflangFor } from './scripts_build_marketplace_pages.mjs';

test('at least the hub and one flow page are generated', () => {
  const outs = listPages().map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).fields.out);
  assert.ok(outs.includes('marketplace/index.html'));
  assert.ok(outs.includes('marketplace/supplier-watch/index.html'));
});

test('every generated marketplace page on disk is identical to its source (run --write after editing)', () => {
  for (const file of listPages()) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const body = fs.readFileSync(file.replace(/\.json$/, '.html'), 'utf8');
    assert.equal(fs.readFileSync(doc.fields.out, 'utf8'), renderPage(doc, body), `${doc.fields.out} differs from ${file}`);
  }
});

test('a token without a value, or a string the template does not use, is an error', () => {
  const [file] = listPages().filter((f) => f.includes('supplier-watch'));
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const body = fs.readFileSync(file.replace(/\.json$/, '.html'), 'utf8');
  const missing = structuredClone(doc);
  delete missing.strings.description;
  assert.throws(() => renderPage(missing, body), /description/);
  const extra = structuredClone(doc);
  extra.strings.unused_thing = 'x';
  assert.throws(() => renderPage(extra, body), /unused_thing/);
});

test('the Danish hub and Supplier Watch page are generated from the same templates', () => {
  const outs = listPages().map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).fields.out);
  assert.ok(outs.includes('da/marketplace/index.html'));
  assert.ok(outs.includes('da/leverandoerovervaagning/index.html'));
});

test('hreflang comes from the twin groups in i18n.json, and a page in no group gets none', () => {
  const manifest = { groups: { g: { en: '/marketplace/x/', da: '/da/x/' } } };
  assert.equal(
    hreflangFor('da/x/', manifest),
    '\n<link rel="alternate" hreflang="en" href="https://maskin.io/marketplace/x/">' +
      '\n<link rel="alternate" hreflang="da" href="https://maskin.io/da/x/">' +
      '\n<link rel="alternate" hreflang="x-default" href="https://maskin.io/">',
  );
  assert.equal(hreflangFor('marketplace/other/', manifest), '');
});

test('every English listing describes its share image for X, with the same text as og:image:alt', () => {
  const dirs = fs.readdirSync('marketplace', { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(`marketplace/${e.name}/index.html`));
  assert.equal(dirs.length, 17);
  for (const { name } of dirs) {
    const html = fs.readFileSync(`marketplace/${name}/index.html`, 'utf8');
    const og = /<meta property="og:image:alt" content="([^"]+)">/.exec(html);
    const tw = /<meta name="twitter:image:alt" content="([^"]+)">/.exec(html);
    assert.ok(og && tw, `${name} is missing og:image:alt or twitter:image:alt`);
    assert.equal(tw[1], og[1], `${name}: twitter:image:alt differs from og:image:alt`);
  }
});
