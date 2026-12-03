// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, in every output and theme;
//   2. a seeded property test with random hostile text (replay with the seed).
// The renderers are called directly, without validation, so the escaping
// itself is what is tested.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCards, renderPreview } from '../skills/cardgame-md/scripts/lib/render.mjs';
import { renderRules } from '../skills/cardgame-md/scripts/lib/rules.mjs';
import { renderBox } from '../skills/cardgame-md/scripts/lib/box.mjs';
import { renderTable } from '../skills/cardgame-md/scripts/lib/table.mjs';
import { THEME_IDS } from '../skills/cardgame-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</template><img src=x onerror=alert(1)>',
  '**<b onmouseover=alert(1)>bold</b>** [<script>]',
  '# <img src=x onerror=alert(1)>\n- <svg onload=alert(1)>\n> <iframe>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const RENDER = { cards: renderCards, rules: renderRules, box: renderBox, table: renderTable, preview: renderPreview };

/** One script tag only; no injected tags; no event handlers; no javascript: URLs. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  const tags = [...html.matchAll(/<[a-z][^>]*>/gi)].map((m) => m[0].replace(/"[^"]*"/g, '""'));
  for (const tag of tags) {
    assert.doesNotMatch(tag, /\son[a-z]+\s*=/i, `${label}: event handler in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(tag, /alert|javascript:/i, `${label}: injected tag ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe)\b/i, `${label}: injected img or iframe`);
}

function game(text) {
  return {
    name: text, tagline: text, designer: text, players: text, age: text, time: text, rules: text,
    keywords: [text, 'Bloom'],
    suits: [{ id: 's', label: text, colour: '#123456', icon: 'leaf' }],
    types: [{ id: 't', label: text, costLabel: text, valueLabel: text, colour: 'red;}</style><script>alert(1)</script>', icon: text }],
    cards: [
      { title: text, type: 't', suit: 's', cost: text, value: text, icon: text, rules: text, flavour: text, quantity: 2 },
      { title: 'Plain', type: text, art: [{ shape: 'circle', fill: `"/><script>alert(1)</script>`, x: '"><b>' }, { shape: 'icon', name: text }] },
    ],
    table: { hand: text },
    box: { thickness: 0.32 },
  };
}

test('attack strings in every field, output and theme are escaped', () => {
  for (const attack of ATTACKS) {
    const g = game(attack);
    for (const theme of THEME_IDS) {
      for (const [part, fn] of Object.entries(RENDER)) assertSafe(fn(g, { theme }), `${part}/${theme}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const g = { ...game('x'), lang: 'en" onload="alert(1)' };
  const html = renderCards(g);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', '# ', '> ', '**', '*', '[', ']', 'drop', 'مرحبا', 'שלום', '種', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 120;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const parts = Object.entries(RENDER);
  for (let i = 0; i < CASES; i++) {
    const g = game(text(10));
    g.cards[0].rules = text(30);
    g.rules = text(60);
    const theme = THEME_IDS[i % THEME_IDS.length];
    const [part, fn] = parts[i % parts.length];
    try {
      assertSafe(fn(g, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, ${part}/${theme}, game ${JSON.stringify(g).slice(0, 300)})`;
      throw e;
    }
  }
});
