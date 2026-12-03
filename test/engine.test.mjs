// Engine tests: validation, rendering, text, CSV, schema agreement, themes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, estimateFit, MIN_PT, SHOW } from '../skills/cardgame-md/scripts/lib/validate.mjs';
import { renderCards, renderPreview, suggestThemes } from '../skills/cardgame-md/scripts/lib/render.mjs';
import { renderRules } from '../skills/cardgame-md/scripts/lib/rules.mjs';
import { renderBox } from '../skills/cardgame-md/scripts/lib/box.mjs';
import { renderTable } from '../skills/cardgame-md/scripts/lib/table.mjs';
import { loadGame, expandDeck, deckCount, inkOn } from '../skills/cardgame-md/scripts/lib/game.mjs';
import { parseCsv, csvCards } from '../skills/cardgame-md/scripts/lib/csv.mjs';
import { inline, cardText, ruleBlocks, keywordMatcher, textDir, langDir, slug } from '../skills/cardgame-md/scripts/lib/text.mjs';
import { ICONS, ICON_NAMES, icon } from '../skills/cardgame-md/scripts/lib/icons.mjs';
import { SIZE_IDS, PAPER_IDS, DUPLEX } from '../skills/cardgame-md/scripts/lib/layout.mjs';
import { THEMES, THEME_IDS } from '../skills/cardgame-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.json'));
const base = () => ({
  name: 'Seed Swap',
  types: [{ id: 'plant', label: 'Plant', colour: '#3f6b3a', icon: 'sprout' }],
  cards: [
    { title: 'Bean', type: 'plant', cost: 1, value: 2, rules: 'Draw a card.', quantity: 3 },
    { title: 'Pea', type: 'plant', rules: 'Gain [drop].' },
  ],
});

test('there are five or more examples, every one valid, one in Portuguese, one from CSV', () => {
  assert.ok(examples.length >= 5);
  let pt = 0;
  let csv = 0;
  for (const f of examples) {
    const { game, csvErrors } = loadGame(path.join(exDir, f));
    assert.deepEqual(csvErrors, [], f);
    assert.deepEqual(validate(game).errors, [], f);
    if (String(game.lang).startsWith('pt')) pt++;
    if (game.cardsCsv) csv++;
  }
  assert.ok(pt >= 1, 'one example in Portuguese');
  assert.ok(csv >= 1, 'one example loads its cards from CSV');
});

test('every theme is used by an example', () => {
  const used = new Set(examples.map((f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8')).theme));
  for (const id of THEME_IDS) assert.ok(used.has(id), id);
});

test('validate: required fields, unknown fields, enums, limits', () => {
  assert.deepEqual(validate(base()).errors, []);
  assert.match(validate({ types: base().types, cards: [] }).errors.join(), /"name" is required/);
  assert.match(validate({ name: 'X', cards: [] }).errors.join(), /"types" is required/);
  assert.match(validate({ ...base(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base(), theme: 'pastel' }).errors.join(), /"theme" is "pastel"/);
  assert.match(validate({ ...base(), size: 'jumbo' }).errors.join(), /"size" is "jumbo"/);
  assert.match(validate({ ...base(), duplex: 'side' }).errors.join(), /"duplex"/);
  assert.match(validate({ ...base(), lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base(), name: 'x'.repeat(41) }).errors.join(), /41 characters; the limit is 40/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  const g = base();
  g.cards[0].type = 'tool';
  g.cards[1].icon = 'dragon';
  g.cards[1].quantity = 0;
  const errs = validate(g).errors.join('\n');
  assert.match(errs, /type "tool" is not in "types"/);
  assert.match(errs, /icon "dragon" is not in the icon set/);
  assert.match(errs, /"quantity" must be a whole number/);
});

test('validate: duplicate titles are an error that names both cards', () => {
  const g = base();
  g.cards.push({ title: 'bean', type: 'plant' });
  const errs = validate(g).errors;
  assert.equal(errs.length, 1);
  assert.match(errs[0], /card 3 \("bean"\) has the same title as card 1 \("Bean"\)/);
  assert.match(errs[0], /set "quantity"/);
});

test('validate: total card count, limits and stats', () => {
  const g = base();
  const r = validate(g);
  assert.equal(r.stats.total, 4);
  assert.equal(deckCount(g), 4);
  g.cards[0].quantity = 99;
  for (let i = 0; i < 4; i++) g.cards.push({ title: `Filler ${i}`, type: 'plant', quantity: 99 });
  assert.match(validate(g).errors.join(), /the deck has \d+ cards; the limit is 400/);
  assert.match(validate({ ...base(), cards: [] }).errors.join(), /no cards/);
});

test('validate: text that cannot fit is flagged per card; long text warns', () => {
  const long = 'Gain one seed and move it. '.repeat(15).trim();
  const g = base();
  g.size = 'mini';
  g.cards[1].rules = long;
  const r = validate(g);
  assert.match(r.errors.join(), /card 2 \("Pea"\): the rules and flavour text will not fit a Mini, 44 × 63 mm card, even at 6 pt/);
  const g2 = base();
  g2.cards[1].rules = 'Gain one seed and move it to a plant beside it. '.repeat(8).trim();
  const r2 = validate(g2);
  assert.deepEqual(r2.errors, []);
  assert.match(r2.warnings.join(), /1 card has long text that shrinks/);
  assert.ok(estimateFit({ rules: long }, 'tarot', MIN_PT).maxLines > estimateFit({ rules: long }, 'mini', MIN_PT).maxLines);
});

test('validate: art shapes, type show list, box and table options', () => {
  const g = base();
  g.cards[0].art = [{ shape: 'circle', x: 50, y: 35, r: 20, fill: 'card' }, { shape: 'icon', name: 'leaf', size: 30 }];
  assert.deepEqual(validate(g).errors, []);
  g.cards[0].art = [{ shape: 'blob' }, { shape: 'circle', fill: 'url(#x)' }, { shape: 'icon', name: 'nope' }, { shape: 'rect', x: 'a' }];
  const errs = validate(g).errors.join('\n');
  assert.match(errs, /"shape" must be one of/);
  assert.match(errs, /"fill" must be one of/);
  assert.match(errs, /icon "nope"/);
  assert.match(errs, /"x" must be a number/);
  assert.match(validate({ ...base(), types: [{ id: 'plant', show: ['art', 'smell'] }] }).errors.join(), /"show" holds "smell"/);
  assert.match(validate({ ...base(), box: { thickness: 3 } }).errors.join(), /box.thickness/);
  assert.match(validate({ ...base(), table: { hand: 30 } }).errors.join(), /table.hand/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/cardgame-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/cardgame-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/cardgame-md.schema.json to skills/cardgame-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.size.enum, SIZE_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.duplex.enum, DUPLEX);
  assert.deepEqual(s.required, REQUIRED);
  assert.deepEqual(s.$defs.icon.enum, ICON_NAMES);
  assert.deepEqual(s.properties.types.items.properties.show.items.enum, SHOW);
  assert.equal(s.properties.name.maxLength, LIMITS.name);
  assert.equal(s.properties.cards.maxItems, LIMITS.cards);
  const card = s.properties.cards.items.properties;
  assert.equal(card.title.maxLength, LIMITS.title);
  assert.equal(card.rules.maxLength, LIMITS.cardRules);
  assert.equal(card.flavour.maxLength, LIMITS.flavour);
  assert.equal(card.quantity.maximum, LIMITS.quantity);
});

test('CSV: quotes, commas, line breaks, header checks', () => {
  assert.deepEqual(parseCsv('a,b\n"x, y","say ""hi"""\r\n"two\nlines",z\n'), [['a', 'b'], ['x, y', 'say "hi"'], ['two\nlines', 'z']]);
  assert.throws(() => parseCsv('a\n"open'), /not closed/);
  const { cards, errors } = csvCards('Title,Type,Quantity,Flavor\nOak,plant,3,Old\n');
  assert.deepEqual(errors, []);
  assert.deepEqual(cards, [{ _row: 2, title: 'Oak', type: 'plant', quantity: 3, flavour: 'Old' }]);
  assert.match(csvCards('title,type,colour\n').errors.join(), /unknown column "colour"/);
  assert.match(csvCards('title\nA\n').errors.join(), /"title" and "type"/);
  assert.match(csvCards('').errors.join(), /empty/);
});

test('CSV rows report their row number in validation', () => {
  const dir = fs.mkdtempSync(path.join(root, '.cache-csv-'));
  try {
    fs.writeFileSync(path.join(dir, 'g.json'), JSON.stringify({ name: 'G', types: [{ id: 'a' }], cardsCsv: 'c.csv' }));
    fs.writeFileSync(path.join(dir, 'c.csv'), 'title,type\nOne,a\nTwo,b\n');
    const { game } = loadGame(path.join(dir, 'g.json'));
    assert.equal(game.cards.length, 2);
    assert.match(validate(game).errors.join(), /CSV row 3 \("Two"\): type "b"/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rich text: bold, italic, icons, keywords, escaping', () => {
  const kw = keywordMatcher(['Bloom', 'Tend']);
  assert.equal(inline('**Tend** a plant', kw), '<strong><b class="kw">Tend</b></strong> a plant');
  assert.match(inline('Add [drop] now', null), /Add <svg class="ico ico-inline"/);
  assert.equal(inline('[dragon] stays', null), '[dragon] stays');
  assert.equal(inline('Bloomed is not Bloom', kw), 'Bloomed is not <b class="kw">Bloom</b>');
  assert.equal(inline('<b>x</b> & "y"', kw), '&lt;b&gt;x&lt;/b&gt; &amp; &quot;y&quot;');
  assert.equal(cardText('a\nb'), 'a<br>b');
  const blocks = ruleBlocks('# Set up\n1. One\n2. Two\n\n- a\n- b\n\n> Tip\n\nText\nmore');
  assert.deepEqual(blocks.map((b) => b.kind), ['h2', 'list', 'list', 'tip', 'p']);
  assert.match(blocks[1].html, /^<ol>/);
  assert.match(blocks[2].html, /^<ul>/);
  assert.match(blocks[4].html, /Text<br>more/);
});

test('icons: drawn on a 24 grid, closed shapes take a fill', () => {
  assert.ok(ICON_NAMES.length >= 50);
  for (const n of ICON_NAMES) {
    assert.match(icon(n), /^<svg class="ico" viewBox="0 0 24 24"/);
    assert.doesNotMatch(ICONS[n], /<(script|image|use|foreignObject)/i);
  }
  assert.match(icon('drop'), /class="f"/);
  assert.equal(icon('nope'), '');
  assert.equal(icon('__proto__'), '');
});

test('render cards: sheets, cut marks, fronts and backs, fit script', () => {
  const g = base();
  for (const theme of THEME_IDS) {
    const html = renderCards(g, { theme });
    assert.equal((html.match(/class="sheet sheet-front"/g) || []).length, 1);
    assert.equal((html.match(/class="sheet sheet-back"/g) || []).length, 1);
    assert.equal((html.match(/class="card front /g) || []).length, 4);
    assert.equal((html.match(/class="card back /g) || []).length, 4);
    assert.match(html, /@page\{size:210mm 297mm;margin:0\}/);
    assert.match(html, /class="cut"/);
    assert.match(html, /window\.cardgameFit=fit/);
  }
  assert.match(renderCards(g, { paper: 'letter' }), /@page\{size:215.9mm 279.4mm/);
  assert.match(renderCards(g, { size: 'mini' }), /@page\{size:297mm 210mm/);
  assert.doesNotMatch(renderCards(g, { webfonts: false }), /fonts\.googleapis/);
  assert.throws(() => renderCards(g, { theme: 'pastel' }), /unknown theme/);
});

test('render cards: type "show" hides parts; titleArt draws the title', () => {
  const g = base();
  g.types[0].show = ['art'];
  const html = renderCards(g);
  assert.doesNotMatch(html, /class="c-rules"/);
  assert.doesNotMatch(html, /class="c-num c-cost"/);
  g.types[0].titleArt = true;
  assert.match(renderCards(g), /<span class="c-glyph" dir="auto">Bean<\/span>/);
});

test('render: rules booklet, box and table', () => {
  const g = { ...base(), rules: '# Goal\nWin.\n\n- a\n- b', players: '2–4', age: '8+', time: '20 min', table: { hand: 2 } };
  const rules = renderRules(g);
  assert.match(rules, /@page\{size:297mm 210mm;margin:0\}/);
  assert.match(rules, /--pw:148.5mm;--ph:210mm/);
  assert.match(rules, /<h2 dir="auto">Goal<\/h2>/);
  assert.match(rules, /window\.cardgameLayout=layout/);
  assert.match(renderRules(g, { paper: 'letter' }), /--pw:139.7mm;--ph:215.9mm/);
  const box = renderBox(g);
  assert.match(box, /data-box="65x90x3.5"/);
  assert.match(box, /class="cut" d="M/);
  assert.match(box, /Depth = 4 cards × 0.32 mm \+ 2 mm = 3.28 mm, rounded up to 3.5 mm\./);
  const table = renderTable(g);
  assert.match(table, /var DECK=\[0,0,0,1\],HAND=2/);
  assert.match(table, /<template id="faces">/);
});

test('preview: three themes by default, each with fronts and a back', () => {
  const g = base();
  const html = renderPreview(g);
  assert.equal((html.match(/<figure class="pv">/g) || []).length, 3);
  assert.deepEqual(suggestThemes({ ...g, theme: 'noir' }), ['noir', 'parchment', 'neon']);
  const one = renderPreview(g, { themes: ['bright'] });
  assert.equal((one.match(/<figure class="pv">/g) || []).length, 1);
  assert.equal((one.match(/class="card back /g) || []).length, 1);
});

test('expandDeck repeats each card by its quantity, in order', () => {
  assert.deepEqual(expandDeck(base()).map((e) => e.index), [0, 0, 0, 1]);
});

test('ink colour: dark on light, light on dark', () => {
  assert.equal(inkOn('#ffd23f'), '#16130f');
  assert.equal(inkOn('#2a44ff'), '#ffffff');
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  assert.equal(slug('Pares da Maré'), 'pares-da-mare');
  assert.equal(slug('حديقة'), 'game');
  const g = {
    name: 'حديقة النجوم',
    lang: 'ar',
    rules: '# الهدف\nازرع حديقة.',
    types: [{ id: 'plant', label: 'نبتة' }],
    cards: [{ title: 'وردة الصباح', type: 'plant', rules: 'اسحب بطاقة.' }],
  };
  assert.deepEqual(validate(g).errors, []);
  for (const html of [renderCards(g), renderRules(g), renderBox(g), renderTable(g)]) {
    assert.match(html, /<html lang="ar" dir="rtl"/);
    assert.match(html, /Noto\+Naskh\+Arabic/);
  }
  assert.match(renderCards(g), /<h3 class="c-title" dir="auto">وردة الصباح<\/h3>/);
  const jp = renderCards({ ...base(), name: '星の庭', cards: [{ title: '朝顔', type: 'plant', rules: 'カードを引く。' }] });
  assert.match(jp, /朝顔/);
  assert.match(jp, /Noto\+Sans\+JP/);
  const pt = renderRules({ ...base(), lang: 'pt-PT' });
  assert.match(pt, /No baralho/);
});

test('every theme has an id, label, mood, fonts, a back, and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id}: a type pairing`);
    assert.equal(typeof t.back, 'function');
    assert.match(t.back({ name: '<x>' }), /&lt;x&gt;/);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.split('{')[0].split(',')) {
        assert.match(sel.trim(), new RegExp(`^\\.theme-${id}\\b`), `${id}: scope every selector to .theme-${id}: ${sel.slice(0, 60)}`);
      }
    }
  }
  const families = THEME_IDS.map((id) => THEMES[id].fonts[0]);
  assert.equal(new Set(families).size, families.length, 'every theme has its own display face');
});
