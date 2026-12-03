// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/cardgame-md/scripts/cardgame-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'cardgame-md.mjs');
const ENGINE = path.join(root, 'skills', 'cardgame-md', 'scripts', 'cardgame-md.mjs');
const example = path.join(root, 'examples', 'hedgerow-keepers.json');
const csvExample = path.join(root, 'examples', 'wordloom.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cardgame-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
  assert.match(run(['themes', '--icons']).stdout, /sprout, leaf/);
});

test('validate: ok exits 0 and reports the card count; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  assert.match(ok.stdout, /41 cards \(19 Plant, 12 Weather, 5 Visitor, 5 Blight\)/);
  assert.match(ok.stdout, /9 per sheet: 5 sheets, 10 pages two-sided/);
  const csv = run(['validate', csvExample]);
  assert.equal(csv.status, 0, csv.stderr);
  assert.match(csv.stdout, /58 cards/);
  const bad = run(['validate', write('bad.json', { name: '', types: [{ id: 'a' }], cards: [{ title: 'X', type: 'b' }, { title: 'x', type: 'a' }], theme: 'pastel' })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /same title/);
  const broken = run(['validate', write('broken.json', '{ "name": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"name":"T","types":[{"id":"a"}],"cards":[{"title":"A","type":"a"}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate: --csv adds cards; a missing CSV exits 1', () => {
  const g = write('g.json', { name: 'G', types: [{ id: 'a' }], cards: [] });
  const c = write('more.csv', 'title,type,quantity\nOne,a,2\nTwo,a,1\n');
  const r = run(['validate', g, '--csv', c]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 cards/);
  const missing = run(['validate', write('m.json', { name: 'G', types: [{ id: 'a' }], cardsCsv: 'nope.csv' })]);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /cannot read the cards CSV/);
});

test('render writes four files; flags apply', () => {
  const dir = path.join(tmp, 'out');
  const r = run(['render', example, '--theme', 'noir', '--paper', 'letter', '--duplex', 'short', '--out-dir', dir]);
  assert.equal(r.status, 0, r.stderr);
  for (const part of ['cards', 'rules', 'box', 'table']) assert.ok(fs.existsSync(path.join(dir, `hedgerow-keepers-${part}.html`)), part);
  assert.match(r.stdout, /theme noir/);
  const cards = fs.readFileSync(path.join(dir, 'hedgerow-keepers-cards.html'), 'utf8');
  assert.match(cards, /class="card front theme-noir/);
  assert.match(cards, /@page\{size:215.9mm 279.4mm/);
  assert.match(cards, /flip on short edge/);
});

test('render --only writes the parts you ask for, next to the input by default', () => {
  const input = write('mini.json', { name: 'Mini', types: [{ id: 'a' }], cards: [{ title: 'A', type: 'a' }] });
  const r = run(['render', input, '--only', 'box,table']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(tmp, 'mini-box.html')));
  assert.ok(fs.existsSync(path.join(tmp, 'mini-table.html')));
  assert.ok(!fs.existsSync(path.join(tmp, 'mini-cards.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders three themes, or the ones you name', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv">/g) || []).length, 3);
  run(['preview', example, '--themes', 'neon,bright', '--out', out]);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv">/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'pastel']).status, 2);
  assert.equal(run(['render', example, '--size']).status, 2);
  assert.equal(run(['render', example, '--only', 'cards,poster']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon,pastel']).status, 2);
  assert.equal(run(['pdf']).status, 2);
  const out = run(['render', example, '--out', 'x.html']);
  assert.equal(out.status, 2);
  assert.match(out.stderr, /--out-dir/);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
