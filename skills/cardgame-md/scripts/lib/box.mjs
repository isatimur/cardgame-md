// The tuck box: one sheet with the box net. Solid lines are cuts, dashed lines
// are folds, hatched flaps take glue. The size comes from the card size and
// the deck thickness; see boxNet() in layout.mjs for the formula.

import { esc } from './text.mjs';
import { icon } from './icons.mjs';
import { boxNet, PAPERS, BOX, MARGIN } from './layout.mjs';
import { deckCount } from './game.mjs';
import { words } from './i18n.mjs';
import { settings, pickTheme, shell, faceHtml, backHtml, cardModel, sampleCards, cardVars, FIT_SCRIPT } from './render.mjs';
import { keywordMatcher } from './text.mjs';

const BOX_CSS = `
.boxwrap{display:flex;justify-content:center;padding:28px 16px 64px}
.boxsheet{position:relative;flex:none;width:var(--sw);height:var(--sh);background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.12),0 16px 40px rgba(0,0,0,.18)}
.boxsheet .bx{position:absolute;overflow:hidden}
.boxsheet .bx.card{border-radius:0}
.bx-front,.bx-side,.bx-lid,.bx-bottom{background:var(--paper);color:var(--ink);font-family:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.bx-front{justify-content:space-between;padding:calc(var(--notch) + 2.5mm) 4mm 4mm;gap:2mm}
.bx-front .bx-name{font-family:var(--display);font-weight:var(--display-weight,700);font-size:15pt;line-height:1;overflow-wrap:break-word;max-width:100%}
.bx-front .bx-one{position:relative;width:calc(var(--cw) * var(--bs));height:calc(var(--ch) * var(--bs));flex:none}
.bx-front .bx-one .card{left:0;top:0;transform:scale(var(--bs));transform-origin:0 0;border-radius:2mm;box-shadow:0 .4mm 1.4mm rgba(0,0,0,.3)}
.bx-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:.6mm 2.6mm;font-size:6.6pt;line-height:1.2}
.bx-meta span{display:inline-flex;align-items:center;gap:.8mm;white-space:nowrap}
.bx-meta .ico{width:1.2em;height:1.2em;color:var(--accent)}
.bx-side{background:var(--accent);color:var(--accent-ink)}
.bx-side p{transform:rotate(-90deg);white-space:nowrap;font-family:var(--display);font-weight:var(--display-weight,700);font-size:9.5pt;line-height:1;width:var(--len);text-align:center;overflow:hidden;text-overflow:ellipsis}
.bx-side p small{font-family:var(--text);font-weight:400;font-size:.75em;margin-inline-start:2.5mm;opacity:.85}
.bx-lid{background:var(--accent);color:var(--accent-ink)}
.bx-lid p{transform:rotate(180deg);font-family:var(--display);font-weight:var(--display-weight,700);font-size:10pt;line-height:1.05;padding:0 3mm;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bx-bottom{font-size:6.5pt;line-height:1.3;padding:0 3mm;gap:.6mm}
.bx-bottom b{font-family:var(--display);font-size:1.25em}
.boxlines{position:absolute;left:0;top:0;width:var(--sw);height:var(--sh);pointer-events:none}
.boxlines .cut{fill:none;stroke:#17191c;stroke-width:.3}
.boxlines .fold{fill:none;stroke:#17191c;stroke-width:.25;stroke-dasharray:1.6 1.2}
.boxlines .glue{stroke:none}
.boxlines text{font:500 2.4px ui-monospace,"SF Mono",Menlo,monospace;fill:#575c56;letter-spacing:.06px}
.legend{position:absolute;display:flex;gap:4mm;align-items:center;font:500 2.4mm/1.2 ui-monospace,"SF Mono",Menlo,monospace;color:#575c56;white-space:nowrap}
.legend i{display:inline-block;width:7mm;height:0;border-top:.3mm solid #17191c;vertical-align:middle;margin-inline-end:1.2mm}
.legend i.f{border-top-style:dashed}
.legend i.g{height:2.6mm;border:.2mm solid #9aa09a;background:repeating-linear-gradient(45deg,#c9cdc8 0 .4mm,transparent .4mm 1.3mm)}
@media screen and (max-width:860px){.boxwrap{zoom:.46}}
@media print{.boxwrap{display:block;padding:0}.boxsheet{box-shadow:none}}`;

const n2 = (v) => Math.round(v * 100) / 100;

/** The cut and fold lines and the glue areas, in sheet millimetres. */
export function netPaths(net) {
  const [x0, x1, x2, x3, x4, x5] = net.xs;
  const { yLid: yL, yBody: yB, yBottom: yBo, yEnd: yE, D, notch } = net;
  const yT = net.oy;
  const r = n2(Math.min(6, net.T / 2));
  const Dd = n2(D - 1); // dust flap height
  const Dg = n2(D - 1.5); // bottom glue flap height
  const tp = n2(Math.min(3, Dd / 2)); // taper height at the flap's outer corner
  const ti = n2(Math.min(2.5, D / 3)); // taper inset
  const xm = n2((x2 + x3) / 2);
  const P = (pts) => pts.map(([x, y]) => `${n2(x)},${n2(y)}`).join(' L');
  const cut = [
    `M${n2(x0)},${n2(yE)} L${n2(x0)},${n2(yT + r)} A${r},${r} 0 0 1 ${n2(x0 + r)},${n2(yT)} L${n2(x1 - r)},${n2(yT)} A${r},${r} 0 0 1 ${n2(x1)},${n2(yT + r)} L${n2(x1)},${n2(yB)}`,
    `L${P([[x1 + 1.2, yB - Dd], [x2 - ti, yB - Dd], [x2, yB - Dd + tp], [x2, yB]])}`,
    `L${n2(xm - notch)},${n2(yB)} A${notch},${notch} 0 0 0 ${n2(xm + notch)},${n2(yB)} L${n2(x3)},${n2(yB)}`,
    `L${P([[x3, yB - Dd + tp], [x3 + ti, yB - Dd], [x4 - 1.2, yB - Dd], [x4, yB]])}`,
    `L${P([[x5, yB + 4], [x5, yBo - 4], [x4, yBo]])}`,
    `L${P([[x4 - 1.2, yBo + Dd], [x3 + ti, yBo + Dd], [x3, yBo + Dd - tp], [x3, yBo]])}`,
    `L${P([[x3 - 2, yBo + Dg], [x2 + 2, yBo + Dg], [x2, yBo]])}`,
    `L${P([[x2, yBo + Dd - tp], [x2 - ti, yBo + Dd], [x1 + 1.2, yBo + Dd], [x1, yBo], [x1, yE]])} Z`,
  ].join(' ');
  const folds = [
    [x0, yL, x1, yL],
    [x0, yB, x1, yB],
    [x1, yB, x2, yB],
    [x3, yB, x4, yB],
    [x1, yB, x1, yBo],
    [x2, yB, x2, yBo],
    [x3, yB, x3, yBo],
    [x4, yB, x4, yBo],
    [x0, yBo, x4, yBo],
  ].map(([a, b, c, d]) => `M${n2(a)},${n2(b)} L${n2(c)},${n2(d)}`).join(' ');
  const glue = [
    `M${P([[x4, yB], [x5, yB + 4], [x5, yBo - 4], [x4, yBo]])} Z`,
    `M${P([[x2, yBo], [x3, yBo], [x3 - 2, yBo + Dg], [x2 + 2, yBo + Dg]])} Z`,
  ];
  return { cut, folds, glue, labels: [{ x: n2((x4 + x5) / 2), y: n2((yB + yBo) / 2), rotate: true }, { x: xm, y: n2(yBo + Dg / 2 + 0.8), rotate: false }] };
}

/** Render the tuck box net as one HTML file. */
export function renderBox(game, opts = {}) {
  const s = settings(game, opts);
  const theme = pickTheme(s.theme);
  const w = words(game.lang);
  const count = deckCount(game);
  const thickness = game.box?.thickness ?? BOX.thickness;
  const net = boxNet({ size: s.size, paper: s.paper, count, thickness });
  const kw = keywordMatcher(game.keywords);
  const { panels: p } = net;
  const at = (r) => `left:${r.x}mm;top:${r.y}mm;width:${r.w}mm;height:${r.h}mm`;
  const first = sampleCards(game, 1)[0];
  const bs = n2(Math.min((net.W - 10) / net.W, (net.H - net.notch - 30) / net.H, 0.62));
  const meta = [
    `<span>${esc(count)} ${esc(count === 1 ? w.card : w.cards)}</span>`,
    game.players ? `<span>${icon('people')}${esc(game.players)}</span>` : '',
    game.age ? `<span>${icon('star')}${esc(game.age)}</span>` : '',
    game.time ? `<span>${icon('clock')}${esc(game.time)}</span>` : '',
  ].join('');
  const sideText = `<p dir="auto" style="--len:${n2(net.H - 6)}mm">${esc(game.name)}<small>${esc(count)} ${esc(w.cards)}</small></p>`;
  const panels = [
    backHtml(game, theme).replace('<div class="card back', `<div style="${at(p.back)}" class="bx card back`),
    `<div class="bx bx-front theme-${theme.id}" style="${at(p.front)};--notch:${net.notch}mm;--bs:${bs}"><p class="bx-name" dir="auto">${esc(game.name)}</p>${first ? `<div class="bx-one">${faceHtml(game, cardModel(game, first.c, first.i), theme, kw)}</div>` : ''}<p class="bx-meta">${meta}</p></div>`,
    `<div class="bx bx-side theme-${theme.id}" style="${at(p.sideL)}">${sideText}</div>`,
    `<div class="bx bx-side theme-${theme.id}" style="${at(p.sideR)}">${sideText}</div>`,
    `<div class="bx bx-lid theme-${theme.id}" style="${at(p.lid)}"><p dir="auto">${esc(game.name)}</p></div>`,
    `<div class="bx bx-bottom theme-${theme.id}" style="${at(p.bottom)}"><b dir="auto">${esc(game.name)}</b><span dir="auto">${esc(w.pnp)}</span></div>`,
  ].join('\n');
  const lines = netPaths(net);
  const svg = `<svg class="boxlines" viewBox="0 0 ${net.sw} ${net.sh}" aria-hidden="true">
<defs><pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".45" height="1.6" fill="#b9beb8"/></pattern></defs>
${lines.glue.map((d) => `<path class="glue" d="${d}" fill="url(#hatch)"/>`).join('')}
<path class="fold" d="${lines.folds}"/>
<path class="cut" d="${lines.cut}"/>
${lines.labels.map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="middle" dominant-baseline="middle"${l.rotate ? ` transform="rotate(90 ${l.x} ${l.y})"` : ''}>${esc(w.glue)}</text>`).join('')}
</svg>`;
  const below = net.sh - (net.oy + net.netH);
  const legendY = below >= MARGIN + 6 ? `top:${n2(net.oy + net.netH + 4)}mm` : `top:${n2(Math.max(2, net.oy - 7))}mm`;
  const legend = `<p class="legend" style="left:${net.ox}mm;${legendY}"><span><i></i>cut</span><span><i class="f"></i>fold</span><span><i class="g"></i>${esc(w.glue)}</span><span dir="auto">${esc(game.name)} · ${n2(net.W)} × ${n2(net.H)} × ${n2(net.D)} mm</span></p>`;
  const formula = `Depth = ${count} cards × ${thickness} mm + ${BOX.air} mm = ${n2(count * thickness + BOX.air)} mm, rounded up to ${net.D} mm.`;
  const fitNote = net.fits ? '' : `<span class="warn">The net is ${net.netW} × ${net.netH} mm and does not fit one ${esc(PAPERS[s.paper].label)} sheet. Print it on A3 or split the deck into two boxes.</span>`;
  const bar = `<header class="bar"><b dir="auto">${esc(game.name)}</b><span>Tuck box · inside ${net.W} × ${net.H} × ${net.D} mm · ${esc(formula)}</span><span>Print one-sided at 100% on card stock. Cut the solid lines, fold the dashed lines, glue the hatched flaps.</span><button type="button" data-print>Print</button>${fitNote}</header>`;
  const head = `@page{size:${net.sw}mm ${net.sh}mm;margin:0}
:root{--sw:${net.sw}mm;--sh:${net.sh}mm;${cardVars(s.size)}}
@media print{html,body{width:${net.sw}mm}}`;
  const body = `${bar}
<main class="boxwrap theme-${theme.id}"><section class="boxsheet" data-box="${net.W}x${net.H}x${net.D}" aria-label="Tuck box net">
${panels}
${svg}
${legend}
</section></main>`;
  return shell({ game, title: `${game.name} · box`, themes: [theme], head, body, webfonts: s.webfonts, extraCss: BOX_CSS, script: FIT_SCRIPT });
}
