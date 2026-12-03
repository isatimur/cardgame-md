// Prove the print layout. For every example:
//   cards  in every theme, on A4 and US Letter, plus the short-edge layout:
//          2 pages per sheet, every card's text fits at MIN_PT or larger;
//   rules  booklet in every theme, on A4 and US Letter: the PDF has the page
//          count the booklet reports, and no page overflows;
//   box    on A4 and US Letter: one page.
// Each layout prints to PDF in Chromium.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderCards, settings } from '../skills/cardgame-md/scripts/lib/render.mjs';
import { renderRules } from '../skills/cardgame-md/scripts/lib/rules.mjs';
import { renderBox } from '../skills/cardgame-md/scripts/lib/box.mjs';
import { validate, MIN_PT } from '../skills/cardgame-md/scripts/lib/validate.mjs';
import { loadGame, deckCount } from '../skills/cardgame-md/scripts/lib/game.mjs';
import { planSheet, PAPER_IDS, boxNet, BOX } from '../skills/cardgame-md/scripts/lib/layout.mjs';
import { THEME_IDS } from '../skills/cardgame-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const exDir = path.join(root, 'examples');
const examples = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const jobs = [];
for (const file of examples) {
  const { game, csvErrors } = loadGame(path.join(exDir, file));
  const { errors } = validate(game);
  if (csvErrors.length || errors.length) throw new Error(`${file}: ${[...csvErrors, ...errors].join('; ')}`);
  const name = path.basename(file, '.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      jobs.push({ name: `${name}-cards-${theme}-${paper}`, kind: 'cards', game, opts: { theme, paper } });
      jobs.push({ name: `${name}-rules-${theme}-${paper}`, kind: 'rules', game, opts: { theme, paper } });
    }
  }
  jobs.push({ name: `${name}-cards-short`, kind: 'cards', game, opts: { duplex: game.duplex === 'short' ? 'long' : 'short' } });
  for (const paper of PAPER_IDS) jobs.push({ name: `${name}-box-${paper}`, kind: 'box', game, opts: { paper } });
}

const RENDER = { cards: renderCards, rules: renderRules, box: renderBox };
const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let lowest = Infinity;
for (const { name, kind, game, opts } of jobs) {
  const html = path.join(outDir, `${name}.html`);
  writeFileSync(html, RENDER[kind](game, opts));
  await openCard(page, html);
  await page.emulateMedia({ media: 'print' });
  const info = await page.evaluate(() => {
    if (window.cardgameLayout) window.cardgameLayout();
    else if (window.cardgameFit) window.cardgameFit();
    const d = document.documentElement.dataset;
    return { fit: d.fit, pt: Number(d.minPt || 99), pages: Number(d.pages || 0) };
  });
  const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const pages = countPdfPages(pdf);
  const s = settings(game, opts);
  let expected;
  let extra = '';
  if (kind === 'cards') {
    expected = 2 * Math.ceil(deckCount(game) / planSheet({ size: s.size, paper: s.paper }).perSheet);
    extra = `, smallest card text ${info.pt} pt`;
  } else if (kind === 'rules') {
    expected = info.pages;
  } else {
    expected = 1;
    const net = boxNet({ size: s.size, paper: s.paper, count: deckCount(game), thickness: game.box?.thickness ?? BOX.thickness });
    if (!net.fits) info.fit = 'too-big';
    extra = `, box ${net.W} x ${net.H} x ${net.D} mm`;
  }
  const ok = pages === expected && expected > 0 && info.fit === 'ok' && info.pt >= MIN_PT;
  if (kind === 'cards') lowest = Math.min(lowest, info.pt);
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${expected} pages, fit=${info.fit}${extra}`);
}
await browser.close();
console.log(failures
  ? `${failures} of ${jobs.length} layouts failed`
  : `all ${jobs.length} layouts print to the expected page count; every card fits with text ${lowest} pt or larger (minimum ${MIN_PT} pt); PDFs in ${path.relative(root, outDir) || outDir}`);
process.exit(failures ? 1 : 0);
