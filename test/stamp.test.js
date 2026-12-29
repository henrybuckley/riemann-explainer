const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { stamp } = require('../tools/stamp-version.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('every script in src and the style sheet gets the version', () => {
  const stamped = [...stamp(html, 80).matchAll(/(?:src|href)="([^"]+)\?v=80"/g)].map((m) => m[1]).sort();
  const expected = [...fs.readdirSync(path.join(root, 'src')).map((f) => `src/${f}`), 'style.css'].sort();
  assert.deepStrictEqual(stamped, expected);
});

test('stamping changes nothing else, and a second stamp replaces the first', () => {
  const plain = html.replace(/\?v=\d+"/g, '"');
  assert.strictEqual(stamp(html, 80).replaceAll('?v=80"', '"'), plain);
  assert.strictEqual(stamp(stamp(html, 80), 81), stamp(html, 81));
});
