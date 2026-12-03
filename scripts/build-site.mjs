// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<game>-<part>.html   every example: cards, rules, box, table
//   site/shots/card-<theme>.png         one card front per theme (transparent)
//   site/shots/back-<theme>.png         the card back per theme
//   site/shots/fan-<theme>.png          three fronts and a back per theme
//   site/shots/sheet.jpg, rules.jpg, box.jpg, table.jpg   the four outputs
//   site/sitemap.xml                    the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderCards, renderPreview } from '../skills/cardgame-md/scripts/lib/render.mjs';
import { renderRules } from '../skills/cardgame-md/scripts/lib/rules.mjs';
import { renderBox } from '../skills/cardgame-md/scripts/lib/box.mjs';
import { renderTable } from '../skills/cardgame-md/scripts/lib/table.mjs';
import { validate } from '../skills/cardgame-md/scripts/lib/validate.mjs';
import { loadGame } from '../skills/cardgame-md/scripts/lib/game.mjs';

const SITE_URL = 'https://isatimur.github.io/cardgame-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const RENDER = { cards: renderCards, rules: renderRules, box: renderBox, table: renderTable };
const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const games = [];
const pages = [];
for (const file of files) {
  const name = path.basename(file, '.json');
  const { game, csvErrors } = loadGame(path.join(root, 'examples', file));
  const { errors } = validate(game);
  if (csvErrors.length || errors.length) throw new Error(`${file}: ${[...csvErrors, ...errors].join('; ')}`);
  games.push({ name, game });
  for (const [part, fn] of Object.entries(RENDER)) {
    const out = path.join(exDir, `${name}-${part}.html`);
    writeFileSync(out, fn(game));
    pages.push(out);
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const tmp = path.join(root, '.cache', 'site');
  mkdirSync(tmp, { recursive: true });
  const CLEAR = 'html,body{background:transparent!important}.previews{padding:0!important}.pv .card{box-shadow:none!important;border-radius:0!important}.pv figcaption{display:none}.bar,.tbar{position:static!important}';

  // Per theme: its own example game, three fronts and the back.
  for (const { name, game } of games) {
    const theme = game.theme;
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
    const file = path.join(tmp, `${name}-preview.html`);
    writeFileSync(file, renderPreview(game, { themes: [theme] }));
    await openCard(page, file);
    await page.addStyleTag({ content: CLEAR });
    await page.evaluate(() => window.cardgameFit && window.cardgameFit());
    if ((await page.evaluate(() => document.documentElement.dataset.fit)) !== 'ok') throw new Error(`${name}: card text does not fit`);
    const cards = await page.$$('.pv .card');
    await cards[0].screenshot({ path: path.join(shotDir, `card-${theme}.png`), omitBackground: true });
    await cards[cards.length - 1].screenshot({ path: path.join(shotDir, `back-${theme}.png`), omitBackground: true });
    await (await page.$('.pv-row')).screenshot({ path: path.join(shotDir, `fan-${theme}.png`), omitBackground: true });
    console.log(`shot card, back and fan for ${theme}`);
    await page.close();
  }

  // The four outputs, from the first example.
  const first = games.find((g) => g.name === 'hedgerow-keepers') || games[0];
  const shoot = async (part, sel, out, opts = {}) => {
    const page = await browser.newPage({ viewport: opts.viewport || { width: 1300, height: 1000 }, deviceScaleFactor: opts.dsf || 1.5 });
    const file = path.join(exDir, `${first.name}-${part}.html`);
    await page.goto(pathToFileURL(file).href + (opts.query || ''), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.fit !== 'pending');
    await page.addStyleTag({ content: '.bar,.tbar{position:static!important}' });
    if (opts.before) await page.evaluate(opts.before);
    const target = sel ? (await page.$$(sel))[opts.index || 0] : null;
    if (target) await target.screenshot({ path: path.join(shotDir, out), type: 'jpeg', quality: 84 });
    else await page.screenshot({ path: path.join(shotDir, out), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${out}`);
    await page.close();
  };
  await shoot('cards', '.sheet', 'sheet.jpg');
  await shoot('cards', '.sheet', 'sheet-back.jpg', { index: 1 });
  await shoot('rules', '.bsheet', 'rules.jpg', { index: 1, before: () => window.cardgameLayout && window.cardgameLayout() });
  await shoot('rules', '.bsheet', 'rules-cover.jpg', { index: 0, before: () => window.cardgameLayout && window.cardgameLayout() });
  await shoot('box', '.boxsheet', 'box.jpg');
  await shoot('table', null, 'table.jpg', { viewport: { width: 1280, height: 760 }, query: '?seed=7', dsf: 1 });
  await browser.close();
}
