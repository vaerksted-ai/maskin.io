import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { listPages, renderPage } from './scripts_build_marketplace_pages.mjs';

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
