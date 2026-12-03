// Validate a game. Zero dependencies: this mirrors schema/cardgame-md.schema.json,
// and test/engine.test.mjs keeps the two in step. Errors block rendering;
// warnings do not.

import { THEME_IDS } from '../themes/index.mjs';
import { SIZES, SIZE_IDS, PAPER_IDS, DUPLEX, DEFAULT_SIZE, PAPERS, boxNet, BOX } from './layout.mjs';
import { charCount } from './text.mjs';
import { ICON_NAMES } from './icons.mjs';
import { HEX, cardRef, deckCount } from './game.mjs';

export const LIMITS = {
  name: 40, tagline: 120, designer: 60, players: 16, age: 8, time: 20, rules: 16000,
  keyword: 30, keywords: 40,
  typeLabel: 24, costLabel: 12, types: 12, suits: 12,
  title: 40, cost: 4, value: 4, cardRules: 420, flavour: 200, quantity: 99, art: 24,
  cards: 400,
};
export const REQUIRED = ['name', 'types'];
export const GAME_FIELDS = ['$schema', 'name', 'tagline', 'designer', 'players', 'age', 'time', 'lang', 'theme', 'size', 'paper', 'duplex', 'keywords', 'suits', 'types', 'cards', 'cardsCsv', 'rules', 'box', 'table'];
export const TYPE_FIELDS = ['id', 'label', 'colour', 'icon', 'costLabel', 'valueLabel', 'show', 'titleArt'];
export const SHOW = ['cost', 'value', 'art', 'type', 'rules', 'flavour', 'foot'];
export const SUIT_FIELDS = ['id', 'label', 'colour', 'icon'];
export const CARD_FIELDS = ['title', 'type', 'cost', 'value', 'suit', 'icon', 'art', 'rules', 'flavour', 'quantity'];
export const SHAPES = ['circle', 'ellipse', 'rect', 'triangle', 'star', 'line', 'icon'];
export const PALETTE = ['card', 'ink', 'paper', 'accent', 'soft'];
const SHAPE_FIELDS = ['shape', 'x', 'y', 'r', 'rx', 'ry', 'w', 'h', 'x2', 'y2', 'points', 'size', 'name', 'fill', 'stroke', 'width', 'opacity', 'rotate'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/** The smallest text size a card may shrink to, in points. */
export const MIN_PT = 6;

/**
 * Estimate how many lines the rules and flavour take on a card, and how many
 * fit, at a given text size. A guide only: the renderer measures the real text
 * and flags any card that still overflows.
 */
export function estimateFit(card, size = DEFAULT_SIZE, pt = SIZES[size].fs) {
  const s = SIZES[size];
  const em = pt * 0.3528; // mm
  const perLine = Math.max(8, Math.floor((s.w * 0.82) / (em * 0.5)));
  const maxLines = Math.floor((s.h * 0.4) / (em * 1.24));
  const lines = (text) =>
    String(text ?? '')
      .split('\n')
      .reduce((n, para) => n + Math.max(1, Math.ceil((charCount(para) * 1.08) / perLine)), 0);
  let used = 0;
  if (card.rules) used += lines(card.rules);
  if (card.flavour) used += lines(card.flavour) + 0.6;
  return { used, maxLines, perLine };
}

const isText = (v) => typeof v === 'string';
const isShort = (v) => typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v));

/** Check a game. Returns { errors, warnings, stats }. */
export function validate(game, { size: sizeOpt, paper: paperOpt } = {}) {
  const errors = [];
  const warnings = [];
  if (!game || typeof game !== 'object' || Array.isArray(game)) {
    return { errors: ['the file must hold one JSON object'], warnings, stats: null };
  }
  const tooLong = (where, v, max) => {
    if (isText(v) && charCount(v) > max) errors.push(`${where} has ${charCount(v)} characters; the limit is ${max}`);
  };
  for (const key of Object.keys(game)) {
    if (!GAME_FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${GAME_FIELDS.slice(1).join(', ')})`);
  }
  if (!isText(game.name) || !game.name.trim()) errors.push('"name" is required and must be non-empty text');
  for (const key of ['$schema', 'tagline', 'designer', 'players', 'age', 'time', 'lang', 'theme', 'size', 'paper', 'duplex', 'cardsCsv', 'rules']) {
    if (game[key] !== undefined && !isText(game[key])) errors.push(`"${key}" must be text`);
  }
  for (const key of ['name', 'tagline', 'designer', 'players', 'age', 'time', 'rules']) tooLong(`"${key}"`, game[key], LIMITS[key]);
  const oneOf = (key, list) => {
    if (isText(game[key]) && !list.includes(game[key])) errors.push(`"${key}" is "${game[key]}"; use one of: ${list.join(', ')}`);
  };
  oneOf('theme', THEME_IDS);
  oneOf('size', SIZE_IDS);
  oneOf('paper', PAPER_IDS);
  oneOf('duplex', DUPLEX);
  if (isText(game.lang) && !LANG.test(game.lang)) errors.push(`"lang" is "${game.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);

  // Keywords.
  if (game.keywords !== undefined) {
    if (!Array.isArray(game.keywords)) errors.push('"keywords" must be a list of words');
    else {
      if (game.keywords.length > LIMITS.keywords) errors.push(`"keywords" has ${game.keywords.length} entries; the limit is ${LIMITS.keywords}`);
      game.keywords.forEach((k, i) => {
        if (!isText(k) || !k.trim()) errors.push(`keywords[${i}] must be non-empty text`);
        else tooLong(`keywords[${i}]`, k, LIMITS.keyword);
      });
    }
  }

  // Types and suits.
  const checkIcon = (where, v) => {
    if (v !== undefined && (!isText(v) || !ICON_NAMES.includes(v))) errors.push(`${where}: icon "${v}" is not in the icon set; run "themes --icons" to list them`);
  };
  const checkColour = (where, v) => {
    if (v !== undefined && (!isText(v) || !HEX.test(v))) errors.push(`${where}: colour "${v}" must be a hex colour such as "#3d7a4a"`);
  };
  const typeIds = new Set();
  if (!Array.isArray(game.types) || !game.types.length) errors.push('"types" is required: list at least one card type, such as { "id": "action", "label": "Action" }');
  else {
    if (game.types.length > LIMITS.types) errors.push(`"types" has ${game.types.length} entries; the limit is ${LIMITS.types}`);
    game.types.forEach((t, i) => {
      const at = `types[${i}]`;
      if (!t || typeof t !== 'object' || Array.isArray(t)) return void errors.push(`${at} must be an object`);
      for (const k of Object.keys(t)) if (!TYPE_FIELDS.includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: ${TYPE_FIELDS.join(', ')})`);
      if (!isText(t.id) || !ID.test(t.id)) errors.push(`${at}: "id" must be lower-case letters, digits and dashes, such as "action"`);
      else if (typeIds.has(t.id)) errors.push(`${at}: the id "${t.id}" is used twice`);
      else typeIds.add(t.id);
      for (const k of ['label', 'costLabel', 'valueLabel']) {
        if (t[k] !== undefined && !isText(t[k])) errors.push(`${at}: "${k}" must be text`);
        tooLong(`${at}.${k}`, t[k], k === 'label' ? LIMITS.typeLabel : LIMITS.costLabel);
      }
      checkColour(at, t.colour);
      checkIcon(at, t.icon);
      if (t.titleArt !== undefined && typeof t.titleArt !== 'boolean') errors.push(`${at}: "titleArt" must be true or false`);
      if (t.show !== undefined) {
        if (!Array.isArray(t.show)) errors.push(`${at}: "show" must be a list of: ${SHOW.join(', ')}`);
        else for (const s of t.show) if (!SHOW.includes(s)) errors.push(`${at}: "show" holds "${s}"; use: ${SHOW.join(', ')}`);
      }
    });
  }
  const suitIds = new Set();
  if (game.suits !== undefined) {
    if (!Array.isArray(game.suits)) errors.push('"suits" must be a list');
    else {
      if (game.suits.length > LIMITS.suits) errors.push(`"suits" has ${game.suits.length} entries; the limit is ${LIMITS.suits}`);
      game.suits.forEach((s, i) => {
        const at = `suits[${i}]`;
        if (!s || typeof s !== 'object' || Array.isArray(s)) return void errors.push(`${at} must be an object`);
        for (const k of Object.keys(s)) if (!SUIT_FIELDS.includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: ${SUIT_FIELDS.join(', ')})`);
        if (!isText(s.id) || !ID.test(s.id)) errors.push(`${at}: "id" must be lower-case letters, digits and dashes`);
        else if (suitIds.has(s.id)) errors.push(`${at}: the id "${s.id}" is used twice`);
        else suitIds.add(s.id);
        if (s.label !== undefined && !isText(s.label)) errors.push(`${at}: "label" must be text`);
        tooLong(`${at}.label`, s.label, LIMITS.typeLabel);
        checkColour(at, s.colour);
        checkIcon(at, s.icon);
      });
    }
  }

  // Cards.
  const size = sizeOpt || (SIZE_IDS.includes(game.size) ? game.size : DEFAULT_SIZE);
  const cards = game.cards;
  if (cards === undefined && game.cardsCsv === undefined) errors.push('"cards" is required: list the cards, or name a CSV file in "cardsCsv"');
  else if (cards !== undefined && !Array.isArray(cards)) errors.push('"cards" must be a list');
  const list = Array.isArray(cards) ? cards : [];
  if (Array.isArray(cards) && !list.length) errors.push('the deck has no cards; add at least one to "cards" or the CSV');
  const titles = new Map();
  let shrink = 0;
  list.forEach((c, i) => {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return void errors.push(`card ${i + 1} must be an object`);
    const at = cardRef(c, i);
    for (const k of Object.keys(c)) if (k !== '_row' && !CARD_FIELDS.includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: ${CARD_FIELDS.join(', ')})`);
    if (!isText(c.title) || !c.title.trim()) errors.push(`${at}: "title" is required`);
    else {
      tooLong(`${at}: "title"`, c.title, LIMITS.title);
      const key = c.title.trim().toLocaleLowerCase();
      if (titles.has(key)) errors.push(`${at} has the same title as ${titles.get(key)}; give it its own title, or remove it and set "quantity" on the first`);
      else titles.set(key, at);
    }
    if (!isText(c.type)) errors.push(`${at}: "type" is required; use one of: ${[...typeIds].join(', ')}`);
    else if (typeIds.size && !typeIds.has(c.type)) errors.push(`${at}: type "${c.type}" is not in "types"; use one of: ${[...typeIds].join(', ')}`);
    if (c.suit !== undefined && (!isText(c.suit) || !suitIds.has(c.suit))) errors.push(`${at}: suit "${c.suit}" is not in "suits"${suitIds.size ? `; use one of: ${[...suitIds].join(', ')}` : ''}`);
    for (const k of ['cost', 'value']) {
      if (c[k] === undefined) continue;
      if (!isShort(c[k])) errors.push(`${at}: "${k}" must be a number or short text`);
      else if (charCount(String(c[k])) > LIMITS[k]) errors.push(`${at}: "${k}" has ${charCount(String(c[k]))} characters; the limit is ${LIMITS[k]}`);
    }
    for (const k of ['rules', 'flavour']) if (c[k] !== undefined && !isText(c[k])) errors.push(`${at}: "${k}" must be text`);
    tooLong(`${at}: "rules"`, c.rules, LIMITS.cardRules);
    tooLong(`${at}: "flavour"`, c.flavour, LIMITS.flavour);
    checkIcon(at, c.icon);
    if (c.quantity !== undefined && (!Number.isInteger(c.quantity) || c.quantity < 1 || c.quantity > LIMITS.quantity)) {
      errors.push(`${at}: "quantity" must be a whole number from 1 to ${LIMITS.quantity}`);
    }
    if (c.art !== undefined) checkArt(c.art, at, errors);
    // Will the text fit?
    if (isText(c.rules) || isText(c.flavour)) {
      const atMin = estimateFit(c, size, MIN_PT);
      const atBase = estimateFit(c, size);
      if (atMin.used > atMin.maxLines) {
        errors.push(`${at}: the rules and flavour text will not fit a ${SIZES[size].label} card, even at ${MIN_PT} pt; cut about ${Math.ceil(((atMin.used - atMin.maxLines) / atMin.used) * 100)}% of it or use "size": "tarot"`);
      } else if (atBase.used > atBase.maxLines) shrink++;
    }
  });
  if (shrink) warnings.push(`${shrink} card${shrink === 1 ? ' has' : 's have'} long text that shrinks to fit (never below ${MIN_PT} pt). The rendered sheet flags any card that still overflows.`);

  const total = list.length ? deckCount({ cards: list.filter((c) => c && typeof c === 'object') }) : 0;
  if (total > LIMITS.cards) errors.push(`the deck has ${total} cards; the limit is ${LIMITS.cards}. Split it into two games`);
  for (const t of game.types || []) {
    if (t && typeIds.has(t.id) && !list.some((c) => c && c.type === t.id)) warnings.push(`type "${t.id}" has no cards`);
  }

  // Box and table.
  if (game.box !== undefined) {
    if (!game.box || typeof game.box !== 'object' || Array.isArray(game.box)) errors.push('"box" must be an object such as { "thickness": 0.32 }');
    else {
      for (const k of Object.keys(game.box)) if (k !== 'thickness') errors.push(`box: unknown field "${k}" (allowed: thickness)`);
      const t = game.box.thickness;
      if (t !== undefined && (typeof t !== 'number' || t < 0.1 || t > 1.5)) errors.push('box.thickness is the thickness of one card in mm, from 0.1 to 1.5 (0.32 for card stock, about 0.6 in a sleeve)');
    }
  }
  if (game.table !== undefined) {
    if (!game.table || typeof game.table !== 'object' || Array.isArray(game.table)) errors.push('"table" must be an object such as { "hand": 5 }');
    else {
      for (const k of Object.keys(game.table)) if (k !== 'hand') errors.push(`table: unknown field "${k}" (allowed: hand)`);
      const h = game.table.hand;
      if (h !== undefined && (!Number.isInteger(h) || h < 1 || h > 12)) errors.push('table.hand is the hand size to deal, a whole number from 1 to 12');
    }
  }

  let stats = null;
  if (!errors.length) {
    const paper = paperOpt || game.paper || PAPER_IDS[0];
    const thickness = game.box?.thickness ?? BOX.thickness;
    const net = boxNet({ size, paper, count: total, thickness });
    if (!net.fits) {
      warnings.push(`the tuck box for ${total} cards (${net.netW} x ${net.netH} mm) does not fit one ${PAPERS[paper].label} sheet; print it larger or split the deck into two boxes`);
    }
    stats = { total, size, box: { W: net.W, H: net.H, D: net.D } };
  }
  return { errors, warnings, stats };
}

function checkArt(art, at, errors) {
  if (!Array.isArray(art)) return void errors.push(`${at}: "art" must be a list of shapes`);
  if (art.length > LIMITS.art) errors.push(`${at}: "art" has ${art.length} shapes; the limit is ${LIMITS.art}`);
  art.forEach((s, j) => {
    const where = `${at}: art[${j}]`;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return void errors.push(`${where} must be an object`);
    for (const k of Object.keys(s)) if (!SHAPE_FIELDS.includes(k)) errors.push(`${where}: unknown field "${k}"`);
    if (!SHAPES.includes(s.shape)) errors.push(`${where}: "shape" must be one of: ${SHAPES.join(', ')}`);
    for (const k of ['x', 'y', 'r', 'rx', 'ry', 'w', 'h', 'x2', 'y2', 'size', 'width', 'rotate']) {
      if (s[k] !== undefined && (typeof s[k] !== 'number' || !Number.isFinite(s[k]) || s[k] < -400 || s[k] > 400)) errors.push(`${where}: "${k}" must be a number from -400 to 400`);
    }
    if (s.points !== undefined && (!Number.isInteger(s.points) || s.points < 3 || s.points > 12)) errors.push(`${where}: "points" must be a whole number from 3 to 12`);
    if (s.opacity !== undefined && (typeof s.opacity !== 'number' || s.opacity < 0 || s.opacity > 1)) errors.push(`${where}: "opacity" must be from 0 to 1`);
    for (const k of ['fill', 'stroke']) {
      if (s[k] !== undefined && !(isText(s[k]) && (PALETTE.includes(s[k]) || HEX.test(s[k]) || s[k] === 'none'))) {
        errors.push(`${where}: "${k}" must be one of ${PALETTE.join(', ')}, "none", or a hex colour`);
      }
    }
    if (s.shape === 'icon' && !ICON_NAMES.includes(s.name)) errors.push(`${where}: icon "${s.name}" is not in the icon set`);
  });
}
