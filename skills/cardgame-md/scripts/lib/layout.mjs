// Geometry: card sizes, papers, sheet plans, duplex backs, cut marks, the
// rules booklet imposition and the tuck box net. All lengths in millimetres.
//
// Duplex rule: the printer turns the sheet over one edge. Turning over a
// vertical edge mirrors x; turning over a horizontal edge mirrors y. The long
// edge of a portrait sheet is vertical; of a landscape sheet, horizontal. The
// grid is centred on the sheet, so a mirrored cell is always another cell and
// the back of card i lands exactly behind card i.

export const SIZES = {
  poker: { w: 63, h: 88, k: 1, fs: 7.6, label: 'Poker, 63 × 88 mm' },
  tarot: { w: 70, h: 120, k: 1.14, fs: 8.4, label: 'Tarot, 70 × 120 mm' },
  mini: { w: 44, h: 63, k: 0.72, fs: 6.6, label: 'Mini, 44 × 63 mm' },
};
export const SIZE_IDS = Object.keys(SIZES);
export const DEFAULT_SIZE = 'poker';

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const DUPLEX = ['long', 'short'];
export const DEFAULT_DUPLEX = 'long';

/** Unprintable border most printers keep. Nothing important goes inside it. */
export const MARGIN = 6;

const r2 = (n) => Math.round(n * 100) / 100;
const fitCount = (space, cell) => Math.max(0, Math.floor((space + 1e-6) / cell));

/**
 * Plan one card sheet: orientation and the cells cards go in, edge to edge so
 * one cut separates two cards. Picks the orientation that holds more cards;
 * on a tie, portrait. Poker cards come 9 up (3 x 3) on A4 and US Letter.
 */
export function planSheet({ size = DEFAULT_SIZE, paper = DEFAULT_PAPER } = {}) {
  const card = SIZES[size];
  const sheet = PAPERS[paper];
  if (!card) throw new Error(`unknown size "${size}"; use one of: ${SIZE_IDS.join(', ')}`);
  if (!sheet) throw new Error(`unknown paper "${paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  let best = null;
  for (const o of [
    { orientation: 'portrait', sw: sheet.w, sh: sheet.h },
    { orientation: 'landscape', sw: sheet.h, sh: sheet.w },
  ]) {
    const cols = fitCount(o.sw - 2 * MARGIN, card.w);
    const rows = fitCount(o.sh - 2 * MARGIN, card.h);
    if (cols * rows > 0 && (!best || cols * rows > best.cols * best.rows)) best = { ...o, cols, rows };
  }
  if (!best) throw new Error(`a ${card.label} card does not fit on ${sheet.label}`);
  const { sw, sh, cols, rows, orientation } = best;
  const x0 = (sw - cols * card.w) / 2;
  const y0 = (sh - rows * card.h) / 2;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ x: r2(x0 + c * card.w), y: r2(y0 + r * card.h), row: r, col: c });
  }
  return {
    size, paper, orientation, sw, sh, cw: card.w, ch: card.h, k: card.k, fs: card.fs, cols, rows,
    perSheet: cells.length, cells, grid: { x: r2(x0), y: r2(y0), w: r2(cols * card.w), h: r2(rows * card.h) },
  };
}

/** Which axis the sheet turns over: 'x' mirrors left-right, 'y' mirrors top-bottom. */
export function flipAxis(orientation, duplex = DEFAULT_DUPLEX) {
  const longIsVertical = orientation === 'portrait';
  const vertical = duplex === 'long' ? longIsVertical : !longIsVertical;
  return vertical ? 'x' : 'y';
}

/** Where the back of the card in this cell must print on the back page. */
export function backCell(cell, plan, duplex = DEFAULT_DUPLEX) {
  return flipAxis(plan.orientation, duplex) === 'x'
    ? { x: r2(plan.sw - cell.x - plan.cw), y: cell.y }
    : { x: cell.x, y: r2(plan.sh - cell.y - plan.ch) };
}

/**
 * Backs turned over a horizontal edge come out upside down when you turn the
 * card over sideways. Rotate them half a turn so every back reads upright.
 */
export const backRotated = (plan, duplex) => flipAxis(plan.orientation, duplex) === 'y';

/** Cut marks: short lines outside the grid at every card edge. */
export function cutMarks(plan) {
  const { x, y, w, h } = plan.grid;
  const GAP = 1.5;
  const LEN = Math.min(5, Math.max(1.5, Math.min(x, y) - GAP - 0.8));
  const marks = [];
  for (let c = 0; c <= plan.cols; c++) {
    const mx = r2(x + c * plan.cw);
    marks.push({ x: mx, y: r2(y - GAP - LEN), w: 0, h: LEN }, { x: mx, y: r2(y + h + GAP), w: 0, h: LEN });
  }
  for (let r = 0; r <= plan.rows; r++) {
    const my = r2(y + r * plan.ch);
    marks.push({ x: r2(x - GAP - LEN), y: my, w: LEN, h: 0 }, { x: r2(x + w + GAP), y: my, w: LEN, h: 0 });
  }
  return marks;
}

// ---------------------------------------------------------------------------
// Rules booklet: pages half the paper, two per side of a landscape sheet.

export function bookletPage(paper = DEFAULT_PAPER) {
  const p = PAPERS[paper];
  if (!p) throw new Error(`unknown paper "${paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  return { w: r2(p.h / 2), h: p.w, sheetW: p.h, sheetH: p.w, label: paper === 'a4' ? 'A5' : 'Half Letter' };
}

/**
 * Saddle-stitch order. Pads the page count to a multiple of four and returns
 * one entry per sheet: the left and right page number (1-based) on the
 * outside and on the inside. Print two-sided, flip on the short edge, fold.
 */
export function bookletOrder(pageCount) {
  const n = Math.max(4, Math.ceil(pageCount / 4) * 4);
  const sheets = [];
  for (let s = 0; s < n / 4; s++) {
    sheets.push({ outside: [n - 2 * s, 2 * s + 1], inside: [2 * s + 2, n - 2 * s - 1] });
  }
  return { pages: n, sheets };
}

// ---------------------------------------------------------------------------
// Tuck box. Formula (documented in references/box.md and tested):
//   inner width  W = card width  + 2 mm
//   inner height H = card height + 2 mm
//   depth        D = card count x card thickness + 2 mm, rounded up to 0.5 mm
//   tuck flap    T = 0.8 x D, kept between 12 and 22 mm
//   glue flap    G = 9 mm
// Net, left to right: back W | side D | front W | side D | glue G.
// Top to bottom: tuck flap T | lid D | body H | bottom D.

export const BOX = { clearance: 2, air: 2, glue: 9, thickness: 0.32 };

export function boxDepth(count, thickness = BOX.thickness) {
  return Math.ceil((count * thickness + BOX.air) * 2 - 1e-9) / 2;
}

export function boxNet({ size = DEFAULT_SIZE, paper = DEFAULT_PAPER, count, thickness = BOX.thickness } = {}) {
  const card = SIZES[size];
  const sheet = PAPERS[paper];
  if (!card) throw new Error(`unknown size "${size}"`);
  if (!sheet) throw new Error(`unknown paper "${paper}"`);
  const W = r2(card.w + BOX.clearance);
  const H = r2(card.h + BOX.clearance);
  const D = boxDepth(count, thickness);
  const T = r2(Math.min(22, Math.max(12, Math.round(D * 0.8 * 2) / 2)));
  const G = BOX.glue;
  const netW = r2(2 * W + 2 * D + G);
  const netH = r2(T + D + H + D);
  let pick = null;
  for (const o of [
    { orientation: 'portrait', sw: sheet.w, sh: sheet.h },
    { orientation: 'landscape', sw: sheet.h, sh: sheet.w },
  ]) {
    if (netW <= o.sw - 2 * MARGIN && netH <= o.sh - 2 * MARGIN) {
      pick = o;
      break;
    }
  }
  const fits = Boolean(pick);
  pick ||= { orientation: 'landscape', sw: sheet.h, sh: sheet.w };
  const ox = r2((pick.sw - netW) / 2);
  const oy = r2((pick.sh - netH) / 2);
  const xs = [0, W, W + D, 2 * W + D, 2 * W + 2 * D, netW].map((v) => r2(ox + v));
  const yLid = r2(oy + T);
  const yBody = r2(oy + T + D);
  const yBottom = r2(yBody + H);
  const yEnd = r2(yBottom + D);
  const panels = {
    back: { x: xs[0], y: yBody, w: W, h: H },
    sideL: { x: xs[1], y: yBody, w: D, h: H },
    front: { x: xs[2], y: yBody, w: W, h: H },
    sideR: { x: xs[3], y: yBody, w: D, h: H },
    glue: { x: xs[4], y: yBody, w: G, h: H },
    lid: { x: xs[0], y: yLid, w: W, h: D },
    tuck: { x: xs[0], y: r2(oy), w: W, h: T },
    bottom: { x: xs[0], y: yBottom, w: W, h: D },
  };
  return {
    size, paper, count, thickness, W, H, D, T, G, netW, netH, fits, ...pick, ox, oy, xs, yLid, yBody, yBottom, yEnd, panels,
    notch: r2(Math.min(11, W / 5.5)),
  };
}
