#!/usr/bin/env node
// cardgame-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, MIN_PT } from './lib/validate.mjs';
import { loadGame, countsByType } from './lib/game.mjs';
import { renderCards, renderPreview } from './lib/render.mjs';
import { renderRules } from './lib/rules.mjs';
import { renderBox } from './lib/box.mjs';
import { renderTable } from './lib/table.mjs';
import { SIZES, SIZE_IDS, PAPER_IDS, DUPLEX, DEFAULT_SIZE, DEFAULT_PAPER, planSheet } from './lib/layout.mjs';
import { ICON_NAMES } from './lib/icons.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

export const PARTS = ['cards', 'rules', 'box', 'table'];

const HELP = `cardgame-md ${VERSION}: describe a card game, get a print-and-play deck

Usage:
  cardgame-md validate <game.json> [--csv cards.csv] [--size poker|tarot|mini]
  cardgame-md render   <game.json> [--theme <id>] [--size <id>] [--paper a4|letter]
                       [--duplex long|short] [--only cards,rules,box,table]
                       [--csv cards.csv] [--out-dir <folder>]
  cardgame-md preview  <game.json> [--themes a,b,c] [--size <id>] [--out previews.html]
  cardgame-md pdf      <file.html> [--out file.pdf]      (needs Playwright)
  cardgame-md themes   [--json] [--icons]
  cardgame-md help | --version

render writes four files next to the game (or into --out-dir):
  <game>-cards.html   card fronts and backs, imposed for two-sided printing
  <game>-rules.html   the rules booklet, folded A5 or Half Letter
  <game>-box.html     a tuck box net sized to the deck
  <game>-table.html   a play table that shuffles and deals a hand

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Sizes:  ${SIZE_IDS.join(', ')} (default ${DEFAULT_SIZE})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'icons']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function stringOpt(value, name) {
  if (value === undefined) return undefined;
  if (value === true || value === '') throw new UsageError(`--${name} needs a value`);
  return value;
}

/** Load, validate, print warnings; throw with every error listed. */
function checked(file, args) {
  if (!file) throw new UsageError('Missing the game JSON file.');
  const csvFile = stringOpt(args.csv, 'csv');
  const size = option(args.size, SIZE_IDS, 'size');
  const paper = option(args.paper, PAPER_IDS, 'paper');
  const { game, csvErrors } = loadGame(file, { csvFile });
  const { errors, warnings, stats } = validate(game, { size, paper });
  const all = [...csvErrors, ...errors];
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (all.length) {
    throw new Error(`${file}: ${all.length} problem${all.length > 1 ? 's' : ''}\n${all.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { game, stats };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

const base = (file) => path.basename(file).replace(/\.json$/i, '');

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const { game, stats } = checked(file, args);
      const types = countsByType(game).map((t) => `${t.count} ${t.label}`).join(', ');
      const plan = planSheet({ size: stats.size, paper: game.paper || DEFAULT_PAPER });
      process.stdout.write(
        `ok: ${file} is valid\n` +
          `  ${stats.total} cards (${types})\n` +
          `  ${SIZES[stats.size].label}, ${plan.perSheet} per sheet: ${Math.ceil(stats.total / plan.perSheet)} sheets, ${2 * Math.ceil(stats.total / plan.perSheet)} pages two-sided\n` +
          `  tuck box inside ${stats.box.W} x ${stats.box.H} x ${stats.box.D} mm\n`,
      );
      return;
    }
    case 'render': {
      if (args.out !== undefined) throw new UsageError('render writes four files, so it takes a folder: use --out-dir <folder>, not --out.');
      const { game } = checked(file, args);
      const opts = {
        theme: option(args.theme, THEME_IDS, 'theme'),
        size: option(args.size, SIZE_IDS, 'size'),
        paper: option(args.paper, PAPER_IDS, 'paper'),
        duplex: option(args.duplex, DUPLEX, 'duplex'),
        webfonts,
      };
      let parts = PARTS;
      if (args.only !== undefined) {
        const list = stringOpt(args.only, 'only').split(',').map((s) => s.trim()).filter(Boolean);
        for (const p of list) option(p, PARTS, 'only');
        parts = list;
      }
      const dir = args['out-dir'] !== undefined ? stringOpt(args['out-dir'], 'out-dir') : path.dirname(file);
      const RENDER = { cards: renderCards, rules: renderRules, box: renderBox, table: renderTable };
      const theme = opts.theme || game.theme || DEFAULT_THEME;
      for (const part of parts) {
        const out = path.join(dir, `${base(file)}-${part}.html`);
        write(out, RENDER[part](game, opts));
        process.stdout.write(`wrote ${out}\n`);
      }
      process.stdout.write(`theme ${theme}, ${SIZES[opts.size || game.size || DEFAULT_SIZE].label}, paper ${opts.paper || game.paper || DEFAULT_PAPER}, duplex ${opts.duplex || game.duplex || 'long'} edge\n`);
      return;
    }
    case 'preview': {
      const { game } = checked(file, args);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
      if (args.themes !== undefined && !themes?.length) throw new UsageError(`--themes needs a list such as ${THEME_IDS.slice(0, 3).join(',')}`);
      for (const t of themes || []) option(t, THEME_IDS, 'themes');
      const out = typeof args.out === 'string' ? args.out : path.join(path.dirname(file), `${base(file)}-previews.html`);
      const html = renderPreview(game, { themes, size: option(args.size, SIZE_IDS, 'size'), webfonts });
      write(out, html);
      const shown = (html.match(/<figure class="pv">/g) || []).length;
      process.stdout.write(`wrote ${out}: ${shown} theme preview${shown === 1 ? '' : 's'}\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.icons) {
        process.stdout.write(args.json ? JSON.stringify(ICON_NAMES) + '\n' : `${ICON_NAMES.join(', ')}\n`);
        return;
      }
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

export { MIN_PT };

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
