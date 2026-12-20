// Tests for scripts_lint_i18n.mjs. Run with: node --test scripts_lint_i18n.test.mjs
//
// scripts_lint_i18n_fixtures/pass is a complete passing site. Each folder under
// scripts_lint_i18n_fixtures/fail/ is an overlay: its files are copied over a fresh copy of
// pass, and paths listed in its optional _delete.txt are removed. The folder name is the
// check id (a "-suffix" names an extra variant of the same check) and the lint must report
// exactly that id, nothing else.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lint } from './scripts_lint_i18n.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, 'scripts_lint_i18n.mjs');
const fixtures = path.join(here, 'scripts_lint_i18n_fixtures');
const TODAY = '2026-10-13';

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function materialize(failName) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-lint-'));
  copyDir(path.join(fixtures, 'pass'), dir);
  const overlay = path.join(fixtures, 'fail', failName);
  for (const line of (fs.existsSync(path.join(overlay, '_delete.txt')) ? fs.readFileSync(path.join(overlay, '_delete.txt'), 'utf8') : '').split('\n')) {
    if (line.trim()) fs.rmSync(path.join(dir, line.trim()), { force: true });
  }
  const walk = (d, rel = '') => {
    for (const e of fs.readdirSync(path.join(d, rel), { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) walk(d, r);
      else if (e.name !== '_delete.txt') {
        fs.mkdirSync(path.dirname(path.join(dir, r)), { recursive: true });
        fs.copyFileSync(path.join(d, r), path.join(dir, r));
      }
    }
  };
  walk(overlay);
  return dir;
}

const run = (root) => lint({ root, today: TODAY, git: false });
const ids = (result) => [...new Set(result.errors.map((e) => e.id))];

test('passing fixture site has no errors', () => {
  const result = run(path.join(fixtures, 'pass'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.pageCount, 3);
});

const failNames = fs.readdirSync(path.join(fixtures, 'fail'));

test('every check L1 to L18 has a failing fixture', () => {
  const covered = new Set(failNames.map((n) => n.split('-')[0]));
  // L14 (native review gate) was removed 2026-10-23; the id stays retired so the others keep their numbers.
  for (let i = 1; i <= 18; i++) if (i !== 14) assert.ok(covered.has(`L${i}`), `no failing fixture for L${i}`);
});

for (const name of failNames) {
  const expected = name.split('-')[0];
  test(`fixture ${name} fails with exactly ${expected}`, () => {
    const dir = materialize(name);
    try {
      assert.deepEqual(ids(run(dir)), [expected]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('cli: exit 0 and one quiet line on the passing site', () => {
  const out = execFileSync('node', [script, '--root', path.join(fixtures, 'pass'), '--today', TODAY, '--no-git']).toString();
  assert.equal(out.trim(), 'i18n-lint ok, 3 pages');
});

test('cli: exit 1 and the error id on a failing site', () => {
  const dir = materialize('L12');
  try {
    const r = spawnSync('node', [script, '--root', dir, '--today', TODAY, '--no-git'], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^L12 /m);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('self-check: the real repo passes the source lint', () => {
  const result = lint({ root: here, git: false });
  assert.deepEqual(result.errors, []);
});

test('L8: a link to an external_paths entry resolves, the same link without the entry fails L8 only', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-lint-'));
  copyDir(path.join(fixtures, 'pass'), dir);
  try {
    const hubFile = path.join(dir, 'da', 'index.html');
    fs.writeFileSync(hubFile, fs.readFileSync(hubFile, 'utf8').replace('</ul>', '<li><a href="/bookseb">/bookseb</a></li>\n</ul>'));
    assert.deepEqual(ids(run(dir)), ['L8']);
    const manifestFile = path.join(dir, 'i18n.json');
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    manifest.external_paths = ['/bookseb'];
    fs.writeFileSync(manifestFile, JSON.stringify(manifest));
    assert.deepEqual(run(dir).errors, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// A manifest page with "hidden": true keeps serving but is out of search: absent from the sitemap (L7),
// noindex (L13). Every other page keeps the old rules.

// L12 price exception (closed 14 Dec 2026): the approved ladder is allowed inside id="pricing" and
// inside the FAQ cost answer (id="faq"), which repeats the numbers in text and JSON-LD.
function pricingSite(block) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-lint-'));
  copyDir(path.join(fixtures, 'pass'), dir);
  const hubFile = path.join(dir, 'da', 'index.html');
  fs.writeFileSync(hubFile, fs.readFileSync(hubFile, 'utf8').replace('<p></p>', block));
  return dir;
}

const LADDER = '<section id="pricing"><h2>Enkel pris pr. bruger.</h2>'
  + '<p>0 kr</p><p>349 kr</p><p>995 kr</p><p>4.995 kr</p><p>1.295 kr</p></section>';

test('L12 price exception: the approved ladder inside the pricing section passes', () => {
  const dir = pricingSite(LADDER);
  try { assert.deepEqual(run(dir).errors, []); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: an approved amount outside the pricing section still fails L12', () => {
  const dir = pricingSite(LADDER + '<p>Starter koster 349 kr.</p>');
  try { assert.deepEqual(ids(run(dir)), ['L12']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: an amount that is not on the ladder inside the pricing section fails L12', () => {
  const dir = pricingSite('<section id="pricing"><p>649 kr</p></section>');
  try { assert.deepEqual(ids(run(dir)), ['L12']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: the approved ladder inside the FAQ answer passes', () => {
  const dir = pricingSite('<section id="faq"><p>Starter er 179 kr, Standard 349 kr, Pro 995 kr.</p></section>');
  try { assert.deepEqual(run(dir).errors, []); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: the JSON-LD twin is not scanned for prices', () => {
  const dir = pricingSite('<script type="application/ld+json">{"@type":"Answer","inLanguage":"da","text":"Ultra 8.999 kr"}</script>');
  try { assert.deepEqual(run(dir).errors, []); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// The top-up callout names the 50 kr credit minimum, which is on the ladder. The allowance is the
// amount, not the sentence: a different amount in the same callout still fails L12.
const TOPUP = '<section id="pricing"><p class="pricing-topup">Tilføj kreditter når som helst på alle planer. '
  + 'Indtast et valgfrit beløb fra 50 kr eller vælg en forudindstilling.</p></section>';

test('L12 price exception: the top-up callout with the 50 kr minimum inside the pricing section passes', () => {
  const dir = pricingSite(TOPUP);
  try { assert.deepEqual(run(dir).errors, []); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: the top-up callout with an amount off the ladder still fails L12', () => {
  const dir = pricingSite(TOPUP.replace('fra 50 kr', 'fra 40 kr'));
  try { assert.deepEqual(ids(run(dir)), ['L12']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('L12 price exception: the top-up callout outside the pricing section fails L12', () => {
  const dir = pricingSite(TOPUP.replace('<section id="pricing">', '<div>').replace('</section>', '</div>'));
  try { assert.deepEqual(ids(run(dir)), ['L12']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// A typo that carries an approved amount as its ending must not read as approved: 1.349 kr is not 349 kr.
for (const amount of ['1.349 kr', '1349 kr', '1995 kr', '14.995 kr']) {
  test(`L12 price exception: ${amount} inside the pricing section fails L12`, () => {
    const dir = pricingSite(`<section id="pricing"><p>${amount}</p></section>`);
    try { assert.deepEqual(ids(run(dir)), ['L12']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
}

function hiddenSite({ hidden = true, sitemap = true, noindex = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-lint-'));
  copyDir(path.join(fixtures, 'pass'), dir);
  const target = '/da/ai-automatisering/';
  if (hidden) {
    const mf = path.join(dir, 'i18n.json');
    const manifest = JSON.parse(fs.readFileSync(mf, 'utf8'));
    manifest.pages.find((p) => p.path === target).hidden = true;
    fs.writeFileSync(mf, JSON.stringify(manifest));
  }
  if (!sitemap) {
    const sf = path.join(dir, 'sitemap.xml');
    fs.writeFileSync(sf, fs.readFileSync(sf, 'utf8').replace(/ *<url>\s*<loc>https:\/\/maskin\.io\/da\/ai-automatisering\/<\/loc>[\s\S]*?<\/url>\n/, ''));
  }
  if (noindex) {
    const pf = path.join(dir, 'da', 'ai-automatisering', 'index.html');
    fs.writeFileSync(pf, fs.readFileSync(pf, 'utf8').replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<meta name="robots" content="noindex, follow">'));
  }
  return dir;
}

test('hidden: a hidden page that is noindex and out of the sitemap passes', () => {
  const dir = hiddenSite({ sitemap: false });
  try { assert.deepEqual(run(dir).errors, []); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('hidden: a hidden page still in the sitemap fails L7 only', () => {
  const dir = hiddenSite({ sitemap: true });
  try { assert.deepEqual(ids(run(dir)), ['L7']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('hidden: a hidden page without noindex fails L13 only', () => {
  const dir = hiddenSite({ sitemap: false, noindex: false });
  try { assert.deepEqual(ids(run(dir)), ['L13']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('hidden: a page that is not hidden still fails on noindex (L13) and on a missing sitemap line (L7)', () => {
  const dir = hiddenSite({ hidden: false, sitemap: false });
  try { assert.deepEqual(ids(run(dir)).sort(), ['L13', 'L7']); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('hidden: a non-boolean hidden value fails L1', () => {
  const dir = hiddenSite({ hidden: false });
  try {
    const mf = path.join(dir, 'i18n.json');
    const manifest = JSON.parse(fs.readFileSync(mf, 'utf8'));
    manifest.pages.find((p) => p.path === '/da/ai-automatisering/').hidden = 'yes';
    fs.writeFileSync(mf, JSON.stringify(manifest));
    assert.ok(ids(run(dir)).includes('L1'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
