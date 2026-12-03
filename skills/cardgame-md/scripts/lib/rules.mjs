// The rules booklet: a cover, the deck contents, the rules and a back cover,
// on pages half the paper (A5 from A4, Half Letter from US Letter), imposed
// for saddle stitching. A small script flows the blocks into pages after the
// fonts load, pads to a multiple of four, and imposes the sheets.

import { esc, ruleBlocks, keywordMatcher } from './text.mjs';
import { icon } from './icons.mjs';
import { bookletPage, bookletOrder, SIZES } from './layout.mjs';
import { countsByType, deckCount } from './game.mjs';
import { words } from './i18n.mjs';
import { settings, pickTheme, shell, faceHtml, backHtml, cardModel, sampleCards, cardVars, FIT_SCRIPT } from './render.mjs';

const BOOK_CSS = `
.book .flow{display:none}
.book .measure{position:absolute;left:-10000px;top:0;visibility:hidden}
.pg{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;background:var(--paper);color:var(--ink);font-family:var(--text);
  font-size:9.6pt;line-height:1.42;display:flex;flex-direction:column;padding:13mm 12mm 0}
.pg-body{flex:1 1 auto;min-height:0;overflow:hidden}
.pg-num{flex:none;height:11mm;display:flex;align-items:center;justify-content:center;font-size:8pt;font-family:var(--display);color:var(--muted)}
.pg-body>.blk+.blk{margin-top:.62em}
.pg-body>.blk.keep:not(:first-child){margin-top:1.15em}
.pg h2{font-family:var(--display);font-weight:var(--display-weight,700);font-size:1.75em;line-height:1.08;color:var(--accent)}
.pg h3{font-family:var(--display);font-weight:var(--display-weight,700);font-size:1.18em;line-height:1.15}
.pg ul,.pg ol{padding-inline-start:1.25em}
.pg li+li{margin-top:.22em}
.pg li::marker{color:var(--accent)}
.pg .tip{border-inline-start:.9mm solid var(--accent);padding:.55em .85em;background:var(--tip,rgba(0,0,0,.05))}
.pg .kw{color:var(--kw,var(--accent))}
.pg .ico-inline{color:var(--accent)}
.deck-list{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.deck-list td{padding:.32em 0;border-bottom:.2mm solid var(--line)}
.deck-list td:last-child{text-align:end;font-weight:700}
.deck-list tr.sum td{border-bottom:0;padding-top:.6em;font-family:var(--display);font-size:1.1em}
.pg-cover{padding:13mm 11mm 12mm;justify-content:space-between;text-align:center;align-items:center}
.cv-name{font-family:var(--display);font-weight:var(--display-weight,700);font-size:31pt;line-height:.98;max-width:100%;overflow-wrap:break-word}
.cv-tag{font-size:10.5pt;line-height:1.35;max-width:96mm;margin:3mm auto 0;color:var(--muted)}
.cv-fan{position:relative;width:100%;height:var(--fan-h)}
.cv-fan .card{left:50%;bottom:0;top:auto;margin-left:calc(var(--cw) / -2);transform-origin:50% 92%;border-radius:2.5mm;box-shadow:0 .6mm 2mm rgba(0,0,0,.25)}
.cv-fan .card:nth-child(1){transform:translateY(calc(var(--ch) * (1 - var(--fan)) / 2)) rotate(-11deg) translateX(-16mm) scale(var(--fan))}
.cv-fan .card:nth-child(2){transform:translateY(calc(var(--ch) * (1 - var(--fan)) / 2 - 2mm)) scale(var(--fan));z-index:2}
.cv-fan .card:nth-child(3){transform:translateY(calc(var(--ch) * (1 - var(--fan)) / 2)) rotate(11deg) translateX(16mm) scale(var(--fan))}
.cv-meta{display:flex;justify-content:center;flex-wrap:wrap;gap:2mm 6mm;font-size:9pt}
.cv-meta span{display:inline-flex;align-items:center;gap:1.4mm}
.cv-meta .ico{width:1.3em;height:1.3em;color:var(--accent)}
.pg-back{justify-content:center;align-items:center;text-align:center;gap:6mm;padding:14mm}
.pg-back .card{position:relative;border-radius:2.5mm;transform:scale(var(--fan));margin:calc(var(--ch) * (var(--fan) - 1) / 2) 0}
.bk-name{font-family:var(--display);font-weight:var(--display-weight,700);font-size:15pt}
.bk-small{font-size:8.5pt;color:var(--muted);max-width:90mm}
.sheets-book{display:flex;flex-direction:column;align-items:center;gap:34px;padding:28px 16px 64px}
.bsheet{position:relative;flex:none;display:flex;width:var(--bw);height:var(--bh);background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12),0 16px 40px rgba(0,0,0,.18)}
.bsheet .fold{position:absolute;left:50%;width:0;height:5mm;border-left:.25mm dashed #8b8f88}
.bsheet .fold.t{top:0}.bsheet .fold.b{bottom:0}
.bsheet-cap{position:absolute;left:0;top:-22px;font:500 12px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#4d524c}
.reading{display:none;flex-wrap:wrap;gap:22px;justify-content:center;padding:28px 16px 64px}
.reading .pg{box-shadow:0 1px 3px rgba(0,0,0,.12),0 12px 30px rgba(0,0,0,.16)}
.book.show-reading .reading{display:flex}
.book.show-reading .sheets-book{display:none}
.bar .ghost{background:transparent;color:#eceee9;border:1px solid #5d625c;margin-inline-start:0}
@media screen and (max-width:860px){.sheets-book{zoom:.4}.reading{zoom:.5}}
@media print{
  .reading{display:none!important}
  .sheets-book{display:block!important;padding:0}
  .bsheet{box-shadow:none;break-after:page}
  .bsheet:last-child{break-after:auto}
  .bsheet-cap{display:none}
}`;

// Flows blocks into pages, pads to a multiple of four and imposes the sheets.
const BOOK_SCRIPT = (order) => `(function(){var ORDER=${order};
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
function page(){var p=el('section','pg pg-text');p.appendChild(el('div','pg-body'));p.appendChild(el('footer','pg-num'));return p}
function over(b){return b.scrollHeight>b.clientHeight+1}
function layout(){var book=document.querySelector('.book');if(!book)return;var flow=book.querySelector('.flow'),measure=book.querySelector('.measure');measure.innerHTML='';
var rtl=document.documentElement.dir==='rtl';var pages=[flow.querySelector('.pg-cover').cloneNode(true)];var cur=page();measure.appendChild(cur);
[].slice.call(flow.children).filter(function(n){return n.classList.contains('blk')}).forEach(function(b){var node=b.cloneNode(true),body=cur.querySelector('.pg-body');body.appendChild(node);
if(over(body)&&body.children.length>1){body.removeChild(node);var carry=null,last=body.lastElementChild;if(last&&last.classList.contains('keep')&&body.children.length>1){body.removeChild(last);carry=last;}
pages.push(cur);cur=page();measure.appendChild(cur);var nb=cur.querySelector('.pg-body');if(carry)nb.appendChild(carry);nb.appendChild(node);}});
pages.push(cur);var bad=0;pages.forEach(function(p){var b=p.querySelector('.pg-body');if(b&&over(b))bad++;});
var back=flow.querySelector('.pg-back').cloneNode(true);var o=ORDER(pages.length+1);while(pages.length+1<o.pages)pages.push(el('section','pg pg-blank'));pages.push(back);
pages.forEach(function(p,i){var n=p.querySelector('.pg-num');if(n)n.textContent=String(i+1);});
var out=book.querySelector('.sheets-book'),read=book.querySelector('.reading');out.innerHTML='';read.innerHTML='';
o.sheets.forEach(function(s,k){[['outside',s.outside],['inside',s.inside]].forEach(function(side){var sh=el('section','bsheet');sh.setAttribute('data-side',side[0]);
var cap=el('p','bsheet-cap');cap.textContent='Sheet '+(k+1)+' of '+o.sheets.length+' · '+side[0]+' · pages '+side[1][0]+' and '+side[1][1];sh.appendChild(cap);
var pair=rtl?[side[1][1],side[1][0]]:side[1];pair.forEach(function(n){sh.appendChild(pages[n-1].cloneNode(true))});
sh.appendChild(el('i','fold t'));sh.appendChild(el('i','fold b'));out.appendChild(sh);});});
pages.forEach(function(p){read.appendChild(p)});measure.innerHTML='';
if(window.cardgameFit)window.cardgameFit();var d=document.documentElement;var cardsOk=d.getAttribute('data-fit')!=='overflow';
d.setAttribute('data-pages',String(o.sheets.length*2));d.setAttribute('data-book-pages',String(o.pages));d.setAttribute('data-fit',bad||!cardsOk?'overflow':'ok');
var info=document.querySelector('[data-book-info]');if(info)info.textContent=o.pages+' pages on '+o.sheets.length+' sheet'+(o.sheets.length===1?'':'s')+(bad?' · '+bad+' page'+(bad===1?'':'s')+' overflow':'');}
window.cardgameLayout=layout;layout();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);addEventListener('load',layout);
var t=document.querySelector('[data-reading]');if(t)t.addEventListener('click',function(){var b=document.querySelector('.book');var on=b.classList.toggle('show-reading');t.textContent=on?'Show print sheets':'Show pages in reading order';t.setAttribute('aria-pressed',String(on));});})();`;

/** The cover, the deck contents and the rules as flowable blocks, plus the back cover. */
function bookContent(game, theme, kw, size) {
  const w = words(game.lang);
  const total = deckCount(game);
  const fanScale = Math.min(0.62, 60 / SIZES[size].h);
  const meta = [
    game.players ? `<span>${icon('people')}<span dir="auto">${esc(w.players)} ${esc(game.players)}</span></span>` : '',
    game.age ? `<span>${icon('star')}<span dir="auto">${esc(w.age)} ${esc(game.age)}</span></span>` : '',
    game.time ? `<span>${icon('clock')}<span dir="auto">${esc(game.time)}</span></span>` : '',
  ].join('');
  const fan = sampleCards(game, 3).map(({ c, i }) => faceHtml(game, cardModel(game, c, i), theme, kw)).join('');
  const cover = `<section class="pg pg-cover" style="--fan:${fanScale};--fan-h:${Math.round(SIZES[size].h * fanScale + 14)}mm"><div><h1 class="cv-name" dir="auto">${esc(game.name)}</h1>${game.tagline ? `<p class="cv-tag" dir="auto">${esc(game.tagline)}</p>` : ''}</div><div class="cv-fan">${fan}</div><p class="cv-meta">${meta}</p></section>`;
  const rows = countsByType(game).filter((r) => r.count > 0)
    .map((r) => `<tr><td dir="auto">${esc(r.label)}</td><td>${r.count}</td></tr>`).join('');
  const blocks = [
    `<div class="blk keep"><h2 dir="auto">${esc(w.deck)}</h2></div>`,
    `<div class="blk"><table class="deck-list"><tbody>${rows}<tr class="sum"><td dir="auto">${esc(w.total)}</td><td>${total} ${esc(total === 1 ? w.card : w.cards)}</td></tr></tbody></table></div>`,
    ...ruleBlocks(game.rules, kw).map((b) => `<div class="blk${b.kind === 'h2' || b.kind === 'h3' ? ' keep' : ''}">${b.html}</div>`),
  ];
  const back = `<section class="pg pg-back" style="--fan:${Math.min(0.8, 74 / SIZES[size].h)}">${backHtml(game, theme)}<p class="bk-name" dir="auto">${esc(game.name)}</p><p class="bk-small" dir="auto">${esc(w.pnp)}${game.designer ? ` · ${esc(w.design)}: ${esc(game.designer)}` : ''}</p></section>`;
  return { cover, blocks, back };
}

/** Render the rules booklet as one HTML file. */
export function renderRules(game, opts = {}) {
  const s = settings(game, opts);
  const theme = pickTheme(s.theme);
  const kw = keywordMatcher(game.keywords);
  const pg = bookletPage(s.paper);
  const { cover, blocks, back } = bookContent(game, theme, kw, s.size);
  const head = `@page{size:${pg.sheetW}mm ${pg.sheetH}mm;margin:0}
:root{--pw:${pg.w}mm;--ph:${pg.h}mm;--bw:${pg.sheetW}mm;--bh:${pg.sheetH}mm;${cardVars(s.size)}}
@media print{html,body{width:${pg.sheetW}mm}}`;
  const bar = `<header class="bar"><b dir="auto">${esc(game.name)}</b><span>Rules booklet · ${esc(pg.label)} · <span data-book-info></span></span><span>Print two-sided on landscape ${esc(s.paper === 'a4' ? 'A4' : 'US Letter')}, flip on short edge. Fold the stack in half and staple on the fold.</span><button type="button" class="ghost" data-reading aria-pressed="false">Show pages in reading order</button><button type="button" data-print>Print</button></header>`;
  const body = `${bar}
<main class="book theme-${theme.id}">
<div class="flow" aria-hidden="true">${cover}${blocks.join('')}${back}</div>
<div class="measure" aria-hidden="true"></div>
<div class="sheets-book"></div>
<div class="reading"></div>
</main>`;
  return shell({
    game, title: `${game.name} · rules`, themes: [theme], head, body, webfonts: s.webfonts, extraCss: BOOK_CSS,
    script: FIT_SCRIPT + '\n' + BOOK_SCRIPT(bookletOrder.toString()),
  });
}
