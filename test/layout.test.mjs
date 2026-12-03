// Geometry tests: sheet plans, duplex backs, booklet imposition, tuck box,
// and the play table shuffle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planSheet, backCell, flipAxis, cutMarks, bookletOrder, bookletPage, boxDepth, boxNet, SIZE_IDS, PAPER_IDS, DUPLEX, MARGIN, BOX } from '../skills/cardgame-md/scripts/lib/layout.mjs';
import { renderCards } from '../skills/cardgame-md/scripts/lib/render.mjs';
import { netPaths } from '../skills/cardgame-md/scripts/lib/box.mjs';
import { shuffle, mulberry32, deal } from '../skills/cardgame-md/scripts/lib/table.mjs';

test('poker cards come 9 up on A4 and US Letter; every size fits inside the margin', () => {
  for (const paper of PAPER_IDS) {
    const p = planSheet({ size: 'poker', paper });
    assert.equal(p.perSheet, 9, paper);
    assert.equal(p.orientation, 'portrait');
  }
  assert.equal(planSheet({ size: 'tarot', paper: 'a4' }).perSheet, 4);
  assert.equal(planSheet({ size: 'mini', paper: 'a4' }).perSheet, 18);
  for (const size of SIZE_IDS) {
    for (const paper of PAPER_IDS) {
      const p = planSheet({ size, paper });
      assert.ok(p.grid.x >= MARGIN - 1e-9 && p.grid.y >= MARGIN - 1e-9, `${size}/${paper} inside the margin`);
      assert.ok(p.grid.x + p.grid.w <= p.sw - MARGIN + 1e-9 && p.grid.y + p.grid.h <= p.sh - MARGIN + 1e-9);
      for (const m of cutMarks(p)) assert.ok(m.x >= 0 && m.y >= 0 && m.x + m.w <= p.sw && m.y + m.h <= p.sh, 'cut marks on the sheet');
    }
  }
});

// The printer's view, written out on its own: turning a sheet over its long
// edge mirrors along the long side; over its short edge, along the short side.
function behind(rect, plan, duplex) {
  const portrait = plan.sh > plan.sw;
  const turnLeftRight = duplex === 'long' ? portrait : !portrait;
  return turnLeftRight ? { x: Math.round((plan.sw - rect.x - plan.cw) * 100) / 100, y: rect.y } : { x: rect.x, y: Math.round((plan.sh - rect.y - plan.ch) * 100) / 100 };
}

test('duplex: the back of card i lands behind card i, long and short edge, every size and paper', () => {
  for (const size of SIZE_IDS) {
    for (const paper of PAPER_IDS) {
      for (const duplex of DUPLEX) {
        const plan = planSheet({ size, paper });
        plan.cells.forEach((cell) => {
          assert.deepEqual(behind(backCell(cell, plan, duplex), plan, duplex), { x: cell.x, y: cell.y }, `${size}/${paper}/${duplex}`);
        });
      }
    }
  }
  assert.equal(flipAxis('portrait', 'long'), 'x');
  assert.equal(flipAxis('portrait', 'short'), 'y');
  assert.equal(flipAxis('landscape', 'long'), 'y');
  assert.equal(flipAxis('landscape', 'short'), 'x');
});

test('duplex in the rendered sheets: each back sits behind its own front, also on a part-filled sheet', () => {
  const titles = Array.from({ length: 13 }, (_, i) => `Card ${i + 1}`);
  const game = { name: 'G', types: [{ id: 'a' }], cards: titles.map((t) => ({ title: t, type: 'a' })) };
  for (const duplex of DUPLEX) {
    for (const size of SIZE_IDS) {
      const plan = planSheet({ size, paper: 'a4' });
      const html = renderCards(game, { duplex, size });
      const sheets = html.split('<section class="sheet ').slice(1);
      assert.equal(sheets.length, 2 * Math.ceil(13 / plan.perSheet));
      for (let s = 0; s < sheets.length; s += 2) {
        const pos = (part, side) => Object.fromEntries([...part.matchAll(new RegExp(`data-slot="(\\d+)"[^>]*?(?:style="left:([\\d.]+)mm;top:([\\d.]+)mm"[^>]*class="card ${side}|class="card ${side}[^"]*" style="left:([\\d.]+)mm;top:([\\d.]+)mm)`, 'g'))].map((m) => [m[1], { x: Number(m[2] ?? m[4]), y: Number(m[3] ?? m[5]) }]));
        const fronts = pos(sheets[s], 'front');
        const backs = pos(sheets[s + 1], 'back');
        assert.ok(Object.keys(fronts).length > 0);
        assert.deepEqual(Object.keys(backs).sort(), Object.keys(fronts).sort(), 'one back per front');
        for (const slot of Object.keys(fronts)) assert.deepEqual(behind(backs[slot], plan, duplex), fronts[slot], `${size}/${duplex} slot ${slot}`);
      }
      const rotated = (html.match(/class="card back theme-\w+ rot"/g) || []).length;
      assert.equal(rotated > 0, flipAxis(plan.orientation, duplex) === 'y', `${size}/${duplex}: backs turned half a turn when the sheet flips top to bottom`);
    }
  }
});

test('booklet: saddle-stitch order, padded to a multiple of four', () => {
  assert.deepEqual(bookletOrder(8), { pages: 8, sheets: [{ outside: [8, 1], inside: [2, 7] }, { outside: [6, 3], inside: [4, 5] }] });
  assert.equal(bookletOrder(5).pages, 8);
  assert.equal(bookletOrder(1).pages, 4);
  for (const n of [4, 9, 12, 17, 30]) {
    const o = bookletOrder(n);
    const all = o.sheets.flatMap((s) => [...s.outside, ...s.inside]).sort((a, b) => a - b);
    assert.deepEqual(all, Array.from({ length: o.pages }, (_, i) => i + 1));
    for (const s of o.sheets) {
      assert.equal(s.outside[0] + s.outside[1], o.pages + 1);
      assert.equal(s.inside[0] + s.inside[1], o.pages + 1);
    }
  }
  assert.deepEqual(bookletPage('a4'), { w: 148.5, h: 210, sheetW: 297, sheetH: 210, label: 'A5' });
  assert.equal(bookletPage('letter').label, 'Half Letter');
});

test('tuck box: depth = count x thickness + 2 mm, rounded up to 0.5 mm', () => {
  assert.equal(boxDepth(54, 0.32), 19.5); // 19.28
  assert.equal(boxDepth(40, 0.32), 15); // 14.8
  assert.equal(boxDepth(50, 0.3), 17); // exactly 17
  assert.equal(boxDepth(18, 0.32), 8); // 7.76
  assert.equal(boxDepth(100, 0.6), 62);
  assert.equal(BOX.thickness, 0.32);
});

test('tuck box: panel sizes follow the card and the deck', () => {
  const net = boxNet({ size: 'poker', paper: 'a4', count: 54 });
  assert.equal(net.W, 65);
  assert.equal(net.H, 90);
  assert.equal(net.D, 19.5);
  assert.equal(net.T, 15.5);
  assert.equal(net.netW, 2 * 65 + 2 * 19.5 + 9);
  assert.equal(net.netH, 15.5 + 19.5 + 90 + 19.5);
  assert.ok(net.fits);
  assert.equal(net.orientation, 'portrait');
  assert.equal(net.panels.front.x - net.panels.back.x, 65 + 19.5);
  assert.equal(net.panels.sideL.w, 19.5);
  assert.equal(net.panels.lid.h, 19.5);
  const big = boxNet({ size: 'tarot', paper: 'a4', count: 78 });
  assert.ok(big.fits);
  assert.equal(big.orientation, 'landscape');
  assert.equal(boxNet({ size: 'tarot', paper: 'a4', count: 400 }).fits, false);
  for (const size of SIZE_IDS) {
    for (const paper of PAPER_IDS) {
      const n = boxNet({ size, paper, count: 60 });
      if (!n.fits) continue;
      assert.ok(n.ox >= MARGIN - 1e-9 && n.oy >= MARGIN - 1e-9 && n.ox + n.netW <= n.sw - MARGIN + 1e-9 && n.oy + n.netH <= n.sh - MARGIN + 1e-9, `${size}/${paper}`);
      const { cut, folds } = netPaths(n);
      assert.match(cut, /^M[\d.]+,[\d.]+ /);
      assert.match(cut, / Z$/);
      assert.equal((folds.match(/M/g) || []).length, 9);
    }
  }
});

test('table: the shuffle is a permutation, the same for the same seed, and deals the hand', () => {
  const deck = Array.from({ length: 52 }, (_, i) => i);
  const a = shuffle(deck.slice(), mulberry32(7));
  const b = shuffle(deck.slice(), mulberry32(7));
  const c = shuffle(deck.slice(), mulberry32(8));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.deepEqual(a.slice().sort((x, y) => x - y), deck);
  assert.notDeepEqual(a, deck);
  const d = deal(deck, 5, mulberry32(3));
  assert.equal(d.hand.length, 5);
  assert.equal(d.draw.length, 47);
  assert.deepEqual([...d.hand, ...d.draw].sort((x, y) => x - y), deck);
  // Every card can land in the first slot: a fair shuffle over many seeds.
  const firsts = new Set();
  for (let s = 0; s < 400; s++) firsts.add(shuffle([0, 1, 2, 3, 4], mulberry32(s))[0]);
  assert.equal(firsts.size, 5);
});
