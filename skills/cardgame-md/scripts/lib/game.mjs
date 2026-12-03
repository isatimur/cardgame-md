// Load a game: read the JSON, merge the optional cards CSV, and expand the
// deck by quantity. Also colour helpers shared by the renderers.

import fs from 'node:fs';
import path from 'node:path';
import { csvCards } from './csv.mjs';

/** Parse JSON text, tolerating a byte order mark. */
export function parseJson(text, file = 'input') {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  try {
    return JSON.parse(src);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/**
 * Read a game file. When the game names "cardsCsv" (or csvFile is given), the
 * CSV rows are appended to "cards". Returns { game, csvErrors }.
 */
export function loadGame(file, { csvFile } = {}) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  const game = parseJson(text, file);
  const csvErrors = [];
  const csvPath = csvFile || (game && typeof game.cardsCsv === 'string' ? path.resolve(path.dirname(file), game.cardsCsv) : null);
  if (csvPath && game && typeof game === 'object' && !Array.isArray(game)) {
    let csv;
    try {
      csv = fs.readFileSync(csvPath, 'utf8');
    } catch (e) {
      throw new Error(`cannot read the cards CSV ${csvPath}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
    }
    const { cards, errors } = csvCards(csv);
    csvErrors.push(...errors);
    game.cards = [...(Array.isArray(game.cards) ? game.cards : []), ...cards];
  }
  return { game, csvErrors };
}

/** Where a card came from, for error messages: "card 3" or "CSV row 7". */
export function cardRef(card, i) {
  const where = card && card._row ? `CSV row ${card._row}` : `card ${i + 1}`;
  const title = card && typeof card.title === 'string' && card.title.trim() ? ` ("${card.title.slice(0, 30)}")` : '';
  return where + title;
}

export const quantityOf = (card) => (Number.isInteger(card.quantity) ? card.quantity : 1);

/** Total cards in the deck, counting quantity. */
export function deckCount(game) {
  return (game.cards || []).reduce((n, c) => n + quantityOf(c), 0);
}

/** Card counts per type label, in the order the types are listed. */
export function countsByType(game) {
  const out = [];
  for (const t of game.types || []) {
    const n = (game.cards || []).filter((c) => c.type === t.id).reduce((s, c) => s + quantityOf(c), 0);
    out.push({ id: t.id, label: t.label || t.id, count: n });
  }
  return out;
}

/** The deck in print order: each card repeated by its quantity. Entries share the card object. */
export function expandDeck(game) {
  const deck = [];
  (game.cards || []).forEach((card, i) => {
    for (let q = 0; q < quantityOf(card); q++) deck.push({ card, index: i, copy: q });
  });
  return deck;
}

// ---------------------------------------------------------------------------
// Colour.

export const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function rgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

/** Relative luminance (WCAG). */
export function luminance(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white ink, whichever reads better on this colour. */
export function inkOn(hex, dark = '#16130f', light = '#ffffff') {
  if (!HEX.test(hex || '')) return light;
  const L = luminance(hex);
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? dark : light;
}

/** The colour a card uses: its suit's, else its type's, else null (the theme accent). */
export function cardColour(game, card) {
  const suit = (game.suits || []).find((s) => s.id === card.suit);
  const type = (game.types || []).find((t) => t.id === card.type);
  return (suit && suit.colour) || (type && type.colour) || null;
}
