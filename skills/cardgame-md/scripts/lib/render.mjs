// Card faces, card backs, the print sheets and the theme preview.
// Sheets match the paper with @page. The fit script shrinks long card text,
// never below MIN_PT, and flags any card that still overflows. It sets
// data-fit="ok" or "overflow" on <html> for the print check.

import { esc, langDir, hasArabic, hasCJK, hasHebrew, cardText, keywordMatcher } from './text.mjs';
import { icon } from './icons.mjs';
import { artSvg, backdropSvg } from './art.mjs';
import { expandDeck, deckCount, cardColour, inkOn, quantityOf, HEX } from './game.mjs';
import { planSheet, backCell, backRotated, cutMarks, SIZES, PAPERS, DEFAULT_SIZE, DEFAULT_PAPER, DEFAULT_DUPLEX, SIZE_IDS } from './layout.mjs';
import { MIN_PT, SHOW } from './validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const FACE_CSS = `
.card{position:absolute;width:var(--cw);height:var(--ch);overflow:hidden;font-size:var(--fs);line-height:1.22;overflow-wrap:break-word;
  text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;color:var(--ink);background:var(--paper)}
.card.front{display:flex;flex-direction:column}
.c-head{flex:none;position:relative;display:flex;align-items:center;gap:.45em;min-width:0}
.c-title{flex:1 1 auto;min-width:0;margin:0;font-weight:inherit;white-space:nowrap;overflow:hidden;font-size:calc(var(--ts,1)*1.55em);line-height:1.15}
.c-title.wrap{white-space:normal}
.c-num{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;font-variant-numeric:lining-nums tabular-nums}
.c-num b{font-size:1.6em}
.c-num small{font-size:.56em;text-transform:uppercase;letter-spacing:.06em;margin-top:.2em;white-space:nowrap}
.c-art{flex:1 1 auto;min-height:20%;position:relative;overflow:hidden;display:grid;place-items:center}
.c-art .art,.c-art .art-bg{position:absolute;inset:0;width:100%;height:100%}
.c-art .art-icon{position:relative;width:auto;height:60%;max-width:60%;aspect-ratio:1}
.c-glyph{position:relative;font-family:var(--display);font-weight:var(--display-weight,700);font-size:5.2em;line-height:1;white-space:nowrap}
.c-type{flex:none;display:flex;gap:.5em;align-items:center;justify-content:center;text-transform:uppercase;letter-spacing:.1em;font-size:.7em;line-height:1.3;min-width:0}
.c-type span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c-text{flex:0 1 auto;max-height:47%;min-height:0;overflow:hidden;position:relative}
.c-fit{font-size:calc(var(--scale,1)*1em)}
.c-rules{margin:0}
.c-flavour{margin:.55em 0 0;font-style:italic}
.c-foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:.6em;font-size:.6em;line-height:1.2;min-width:0}
.c-foot span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ico{width:1em;height:1em;display:inline-block;vertical-align:-.15em;flex:none}
.ico-inline{width:1.2em;height:1.2em;vertical-align:-.25em}
.ico .f{fill:var(--icon-fill,none)}
.ico-inline .f,.c-type .ico .f,.c-foot .ico .f{fill:none}
.kw{font-weight:700}
.card.back{display:grid;place-items:center}
.card.back.rot{transform:rotate(180deg)}
.c-flag{position:absolute;left:0;right:0;bottom:0;background:#d4142b;color:#fff;font:700 9px/1.6 system-ui,sans-serif;text-align:center;letter-spacing:.04em;font-style:normal}
@media print{.c-flag{display:none}}
`;

const PAGE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#c9cbc6;color:#17191c;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.bar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;padding:12px 20px;background:#15171a;color:#eceee9;font-size:14px;line-height:1.4}
.bar b{font-weight:650}
.bar span{color:#aeb3ad}
.bar .warn{color:#ffb1b8;font-weight:600;flex-basis:100%}
.bar button{margin-inline-start:auto;font:650 14px/1 system-ui,sans-serif;background:#f4d35e;color:#15171a;border:0;border-radius:6px;padding:9px 16px;cursor:pointer}
.bar button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.sheets{display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px 16px 64px}
.sheet{position:relative;flex:none;width:var(--sw);height:var(--sh);background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.12),0 16px 40px rgba(0,0,0,.18)}
.cut{position:absolute;background:#17191c}
.sheet-label{position:absolute;font:500 2.2mm/1.3 ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:#676c66;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.previews{display:flex;flex-wrap:wrap;gap:44px 56px;justify-content:center;align-items:flex-start;padding:36px 20px 64px}
.pv{display:flex;flex-direction:column;gap:16px;align-items:center}
.pv-row{display:flex;gap:12px;align-items:flex-start}
.pv .card{position:relative;box-shadow:0 1px 2px rgba(0,0,0,.12),0 10px 24px rgba(0,0,0,.18);border-radius:2.5mm}
.pv figcaption{font:500 15px/1.35 system-ui,sans-serif;color:#17191c;text-align:center;max-width:52em}
.pv figcaption b{font-family:ui-monospace,"SF Mono",Menlo,monospace}
.pv figcaption span{display:block;color:#4d524c;font-weight:400;font-size:13.5px}
@media screen and (max-width:860px){.sheets{zoom:.46}.previews{zoom:.6}}
@media print{
  body{background:none}
  .bar{display:none}
  .sheets{display:block;padding:0}
  .sheet{box-shadow:none;break-after:page}
  .sheet:last-child{break-after:auto}
}`;

export const FIT_SCRIPT = `(function(){var MIN=${MIN_PT};function over(b,c){return c.scrollHeight>b.clientHeight+1}
function fitCard(card){var t=card.querySelector('.c-title'),ts=1;card.style.setProperty('--ts','1');
if(t){t.classList.remove('wrap');while(t.scrollWidth>t.clientWidth+1&&ts>0.62){ts=Math.round((ts-0.04)*100)/100;card.style.setProperty('--ts',String(ts));}if(t.scrollWidth>t.clientWidth+1)t.classList.add('wrap');}
var b=card.querySelector('.c-text'),c=card.querySelector('.c-fit'),ok=true;
if(b&&c){card.style.setProperty('--scale','1');var base=parseFloat(getComputedStyle(c).fontSize)*0.75,s=1;
while(over(b,c)&&base*(s-0.04)>=MIN-0.001){s=Math.round((s-0.04)*100)/100;card.style.setProperty('--scale',String(s));}
card.setAttribute('data-pt',String(Math.round(base*s*10)/10));ok=!over(b,c);}
var f=card.querySelector('.c-flag');if(f)f.remove();card.classList.toggle('c-overflow',!ok);
if(!ok){var i=document.createElement('i');i.className='c-flag';i.textContent='Text too long';card.appendChild(i);}return ok;}
function fit(){var bad=[],min=99;document.querySelectorAll('.card.front').forEach(function(card){if(!fitCard(card)){var n=card.getAttribute('data-title');if(bad.indexOf(n)<0)bad.push(n);}
var p=parseFloat(card.getAttribute('data-pt')||'99');if(p<min)min=p;});var d=document.documentElement;
d.setAttribute('data-fit',bad.length?'overflow':'ok');d.setAttribute('data-min-pt',String(min));
var l=document.querySelector('[data-overflow]');if(l){l.textContent=bad.length?'Text too long on: '+bad.join(', '):'';l.hidden=!bad.length;}}
window.cardgameFit=fit;fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);
var p=document.querySelector('[data-print]');if(p)p.addEventListener('click',function(){print()});})();`;

export function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

/** All game text in one string, to choose which script fonts to load. */
function gameText(game) {
  return [game.name, game.tagline, game.rules, ...(game.cards || []).flatMap((c) => [c.title, c.rules, c.flavour]), ...(game.types || []).map((t) => t.label)].join(' ');
}

/** The Google Fonts link for these themes and this game's scripts. */
export function fontLink(themes, game) {
  const text = gameText(game);
  const families = new Set(themes.flatMap((t) => t.fonts || []));
  if (hasArabic(text)) families.add('Noto+Naskh+Arabic:wght@400;700');
  if (hasHebrew(text)) families.add('Noto+Serif+Hebrew:wght@400;700');
  if (hasCJK(text)) families.add('Noto+Sans+JP:wght@400;700');
  if (!families.size) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${[...families].map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Resolve options against the game and the defaults. */
export function settings(game, opts = {}) {
  return {
    theme: opts.theme || game.theme || DEFAULT_THEME,
    size: opts.size || game.size || DEFAULT_SIZE,
    paper: opts.paper || game.paper || DEFAULT_PAPER,
    duplex: opts.duplex || game.duplex || DEFAULT_DUPLEX,
    webfonts: opts.webfonts !== false,
  };
}

/** Everything a card face needs, built once per card and reused for each copy. */
export function cardModel(game, card, index) {
  const type = (game.types || []).find((t) => t.id === card.type) || { id: card.type, label: card.type };
  const suit = (game.suits || []).find((s) => s.id === card.suit) || null;
  const colour = cardColour(game, card);
  return { card, index, type, suit, colour, show: new Set(Array.isArray(type.show) ? type.show : SHOW) };
}

const numBox = (cls, value, label) =>
  `<span class="c-num ${cls}"><b dir="auto">${esc(value)}</b>${label ? `<small dir="auto">${esc(label)}</small>` : ''}</span>`;

/** One card face. Every user string is escaped here or in cardText(). */
export function faceHtml(game, model, theme, kw, pos = null) {
  const { card, type, suit, colour, show } = model;
  const vars = [];
  if (pos) vars.push(`left:${pos.x}mm;top:${pos.y}mm`);
  if (colour && HEX.test(colour)) vars.push(`--c:${colour};--c-ink:${inkOn(colour)}`);
  const cost = show.has('cost') && card.cost !== undefined ? numBox('c-cost', card.cost, type.costLabel) : '';
  const value = show.has('value') && card.value !== undefined ? numBox('c-value', card.value, type.valueLabel) : '';
  const iconName = card.icon || (suit && suit.icon) || type.icon || null;
  let art = '';
  if (show.has('art')) {
    art = type.titleArt === true
      ? `<div class="c-art title-art">${backdropSvg(card.title)}<span class="c-glyph" dir="auto">${esc(card.title)}</span></div>`
      : Array.isArray(card.art) && card.art.length
      ? `<div class="c-art has-shapes">${artSvg(card.art)}</div>`
      : `<div class="c-art">${backdropSvg(card.title)}${iconName ? icon(iconName, 'ico art-icon') : ''}</div>`;
  }
  const typeLine = show.has('type')
    ? `<p class="c-type">${suit && suit.icon ? icon(suit.icon) : type.icon ? icon(type.icon) : ''}<span dir="auto">${esc(type.label || type.id)}</span>${suit ? `<span class="c-suit" dir="auto">${esc(suit.label || suit.id)}</span>` : ''}</p>`
    : '';
  const rules = show.has('rules') && card.rules ? `<p class="c-rules" dir="auto">${cardText(card.rules, kw)}</p>` : '';
  const flavour = show.has('flavour') && card.flavour ? `<p class="c-flavour" dir="auto">${cardText(card.flavour, null)}</p>` : '';
  const text = rules || flavour ? `<div class="c-text"><div class="c-fit">${rules}${flavour}</div></div>` : '';
  const foot = show.has('foot') ? `<footer class="c-foot"><span dir="auto">${esc(game.name)}</span>${iconName ? icon(iconName) : ''}</footer>` : '';
  const cls = ['card', 'front', `theme-${theme.id}`, `t-${esc(type.id)}`];
  if (!text) cls.push('no-text');
  if (!art) cls.push('no-art');
  return `<div class="${cls.join(' ')}"${vars.length ? ` style="${vars.join(';')}"` : ''} data-title="${esc(card.title)}"><header class="c-head">${cost}<h3 class="c-title" dir="auto">${esc(card.title)}</h3>${value}</header>${art}${typeLine}${text}${foot}</div>`;
}

/** One card back. The theme draws it; the game name is escaped. */
export function backHtml(game, theme, pos = null, rotated = false) {
  return `<div class="card back theme-${theme.id}${rotated ? ' rot' : ''}"${pos ? ` style="left:${pos.x}mm;top:${pos.y}mm"` : ''}>${theme.back(game)}</div>`;
}

export function shell({ game, title, themes, head = '', body, webfonts = true, extraCss = '', script = FIT_SCRIPT, bodyClass = '' }) {
  const lang = game.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="cardgame-md">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes, game) : ''}
<style>
${head}
${PAGE_CSS}
${FACE_CSS}
${themes.map((t) => t.css).join('\n')}
${extraCss}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${script}</script>
</body>
</html>
`;
}

export const cardVars = (size) => {
  const s = SIZES[size];
  if (!s) throw new Error(`unknown size "${size}"; use one of: ${SIZE_IDS.join(', ')}`);
  return `--cw:${s.w}mm;--ch:${s.h}mm;--k:${s.k};--fs:${s.fs}pt`;
};

/**
 * Print sheets: each sheet of fronts is followed by its sheet of backs,
 * mirrored for the chosen duplex edge so the back of card i lands behind card i.
 */
export function renderCards(game, opts = {}) {
  const s = settings(game, opts);
  const theme = pickTheme(s.theme);
  const plan = planSheet({ size: s.size, paper: s.paper });
  const kw = keywordMatcher(game.keywords);
  const models = (game.cards || []).map((c, i) => cardModel(game, c, i));
  const faceCache = new Map();
  const deck = expandDeck(game);
  const sheetCount = Math.max(1, Math.ceil(deck.length / plan.perSheet));
  const backs = plan.cells.map((c) => backCell(c, plan, s.duplex));
  const rot = backRotated(plan, s.duplex);
  const marks = cutMarks(plan)
    .map((m) => `<i class="cut" style="left:${m.x}mm;top:${m.y}mm;width:${m.w || 0.2}mm;height:${m.h || 0.2}mm"></i>`)
    .join('');
  const mid = Math.floor(plan.cols / 2);
  const labelPos = `left:${plan.grid.x + mid * plan.cw + 2}mm;width:${plan.cw - 4}mm;bottom:${Math.max(1.6, plan.grid.y / 2 - 1.6)}mm`;
  const backFace = backHtml(game, theme);
  const sheets = [];
  for (let i = 0; i < sheetCount; i++) {
    const chunk = deck.slice(i * plan.perSheet, (i + 1) * plan.perSheet);
    // The label sits between two cut ticks, one card wide. A 2.2 mm monospace
    // character is about 1.35 mm wide; drop the game name when it would clip.
    const fitsChars = Math.floor((plan.cw - 4) / 1.35);
    const open = (side, label, inner) => {
      const short = `${i + 1}/${sheetCount} · ${side}s${side === 'back' ? ` · ${s.duplex} edge` : ''}`;
      const shown = label.length <= fitsChars ? label : short;
      return `<section class="sheet sheet-${side}" data-sheet="${i + 1}" data-side="${side}" aria-label="${esc(label)}">${marks}${inner}<p class="sheet-label" style="${labelPos}" dir="auto">${esc(shown)}</p></section>`;
    };
    const fronts = chunk
      .map((entry, j) => {
        let html = faceCache.get(entry.index);
        if (!html) faceCache.set(entry.index, (html = faceHtml(game, models[entry.index], theme, kw, { x: '{X}', y: '{Y}' })));
        return html.replace('left:{X}mm;top:{Y}mm', `left:${plan.cells[j].x}mm;top:${plan.cells[j].y}mm`).replace('class="card front', `data-slot="${j}" class="card front`);
      })
      .join('');
    const backFaces = chunk
      .map((_, j) => backFace.replace('<div class="card back', `<div data-slot="${j}" style="left:${backs[j].x}mm;top:${backs[j].y}mm" class="card back`).replace(`theme-${theme.id}"`, `theme-${theme.id}${rot ? ' rot' : ''}"`))
      .join('');
    sheets.push(open('front', `${game.name} · sheet ${i + 1} of ${sheetCount} · fronts`, fronts));
    sheets.push(open('back', `${game.name} · sheet ${i + 1} of ${sheetCount} · backs · ${s.duplex} edge`, backFaces));
  }
  const size = SIZES[s.size];
  const paper = PAPERS[s.paper];
  const total = deck.length;
  const how = `Print two-sided, flip on ${s.duplex} edge. Margins: none. Scale: 100%. Background graphics: on. Cut on the marks.`;
  const bar = `<header class="bar"><b dir="auto">${esc(game.name)}</b><span>${total} card${total === 1 ? '' : 's'} · ${esc(size.label)} · ${plan.perSheet} per ${esc(paper.label)} sheet · ${sheets.length} pages</span><span>${esc(how)}</span><button type="button" data-print>Print</button><span class="warn" data-overflow hidden></span></header>`;
  const head = `@page{size:${plan.sw}mm ${plan.sh}mm;margin:0}
:root{--sw:${plan.sw}mm;--sh:${plan.sh}mm;${cardVars(s.size)}}
@media print{html,body{width:${plan.sw}mm}}`;
  return shell({
    game, title: `${game.name} · cards`, themes: [theme], head, webfonts: s.webfonts,
    body: `${bar}\n<main class="sheets">\n${sheets.join('\n')}\n</main>`,
  });
}

/** Up to three themes for the pick step: the game's own, then a varied pair. */
export function suggestThemes(game) {
  const picks = [];
  const add = (id) => {
    if (id && THEMES[id] && !picks.includes(id)) picks.push(id);
  };
  add(game.theme);
  for (const id of ['parchment', 'neon', 'abstract', 'bright', 'noir']) add(id);
  return picks.slice(0, 3);
}

/** A few cards, one of each type where possible, for previews and covers. */
export function sampleCards(game, n = 3) {
  const cards = (game.cards || []).map((c, i) => ({ c, i }));
  const out = [];
  const seen = new Set();
  for (const x of cards) {
    if (out.length >= n) break;
    if (!seen.has(x.c.type)) {
      out.push(x);
      seen.add(x.c.type);
    }
  }
  for (const x of cards) {
    if (out.length >= n) break;
    if (!out.includes(x)) out.push(x);
  }
  return out;
}

/** Three themes side by side: sample fronts and the back, for the user to pick one. */
export function renderPreview(game, opts = {}) {
  const s = settings(game, opts);
  const themes = (opts.themes || suggestThemes(game)).map(pickTheme);
  const kw = keywordMatcher(game.keywords);
  const picks = sampleCards(game, 3);
  const body = themes
    .map((t) => {
      const fronts = picks.map(({ c, i }) => faceHtml(game, cardModel(game, c, i), t, kw)).join('');
      return `<figure class="pv"><div class="pv-row">${fronts}${backHtml(game, t)}</div><figcaption><b>${esc(t.id)}</b> · ${esc(t.label)}<span>${esc(t.mood)}</span></figcaption></figure>`;
    })
    .join('\n');
  const head = `:root{${cardVars(s.size)}}`;
  return shell({ game, title: `${game.name} · themes`, themes, head, webfonts: s.webfonts, body: `<main class="previews">\n${body}\n</main>` });
}

export { deckCount, quantityOf };
