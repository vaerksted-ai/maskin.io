import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadPages, renderPage, outPathFor } from './scripts_build_docs_da.mjs';

const pages = loadPages();

test('every Danish docs page on disk is identical to its generated page', () => {
  assert.ok(pages.length > 0);
  for (const p of pages) assert.equal(fs.readFileSync(outPathFor(p.cp), 'utf8'), renderPage(p, pages), outPathFor(p.cp));
});

test('each Danish docs page is Danish, self-canonical and lists its hreflang pair', () => {
  for (const p of pages) {
    const html = renderPage(p, pages);
    assert.match(html, /<html lang="da">/);
    assert.match(html, /property="og:locale" content="da_DK"/);
    assert.ok(html.includes(`<link rel="canonical" href="${p.meta.canonical}">`));
    assert.match(html, /rel="alternate" hreflang="en"/);
    assert.match(html, /rel="alternate" hreflang="da"/);
    assert.match(html, /rel="alternate" hreflang="x-default"/);
    assert.ok(html.includes('class="is-active" aria-current="page"'), 'sidebar marks the current page');
  }
});

test('a page in the take-down set stays out of search', () => {
  for (const p of pages.filter((x) => x.meta.robots)) assert.match(renderPage(p, pages), /<meta name="robots" content="noindex, follow">/);
});
