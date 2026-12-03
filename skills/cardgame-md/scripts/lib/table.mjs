// The play table: a web page that shuffles the deck and deals a hand, for
// playtesting on screen before you print. Add ?seed=42 to the URL to get the
// same shuffle every time.

import { esc, keywordMatcher } from './text.mjs';
import { expandDeck } from './game.mjs';
import { words } from './i18n.mjs';
import { settings, pickTheme, shell, faceHtml, backHtml, cardModel, cardVars, FIT_SCRIPT } from './render.mjs';

/** Fisher-Yates shuffle in place with the given random source (0 <= r() < 1). */
export function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = list[i];
    list[i] = list[j];
    list[j] = t;
  }
  return list;
}

/** mulberry32: a small seeded random source. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deal: shuffle a copy of the deck and split off a hand. Pure, for tests and the page. */
export function deal(deck, hand, rand) {
  const all = shuffle(deck.slice(), rand);
  return { hand: all.slice(0, hand), draw: all.slice(hand) };
}

const TABLE_CSS = `
body.tablepage{background:var(--table,#1f2b24);min-height:100vh}
.table{color:var(--table-ink,#f1f1ea);font-family:var(--text);padding:18px 20px 60px;display:grid;gap:18px;grid-template-columns:auto 1fr;grid-template-areas:"piles play" "hand hand";align-items:start}
.zone h2{font-family:var(--display);font-weight:var(--display-weight,700);font-size:15px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px;opacity:.85}
.piles{grid-area:piles;display:flex;gap:18px}
.play{grid-area:play;min-width:0}
.hand{grid-area:hand}
.row{display:flex;flex-wrap:wrap;gap:12px;min-height:calc(var(--ch) * var(--z) + 4px)}
.slot{all:unset;cursor:pointer;display:block;width:calc(var(--cw) * var(--z));height:calc(var(--ch) * var(--z));position:relative;border-radius:10px;transition:transform .14s ease}
.slot:hover{transform:translateY(-6px)}
.slot:focus-visible{outline:3px solid var(--table-ink,#fff);outline-offset:3px}
.slot .card{position:absolute;left:0;top:0;transform:scale(var(--z));transform-origin:0 0;border-radius:2.6mm;box-shadow:0 2px 4px rgba(0,0,0,.25),0 12px 24px rgba(0,0,0,.28)}
.pile{display:flex;flex-direction:column;gap:8px;align-items:center}
.pile .slot.empty{border:2px dashed currentColor;opacity:.4;cursor:default;box-sizing:border-box}
.pile .slot.empty:hover{transform:none}
.pile p{font-size:13px;opacity:.85;text-align:center}
.pile b{font-size:18px}
.tbar{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding:12px 20px;background:rgba(0,0,0,.42);color:#f4f4ef;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
.tbar b{font-size:16px}
.tbar span{opacity:.8}
.tbar button{font:600 14px/1 system-ui,sans-serif;background:#f4d35e;color:#15171a;border:0;border-radius:6px;padding:9px 14px;cursor:pointer}
.tbar button.ghost{background:transparent;color:#f4f4ef;border:1px solid rgba(255,255,255,.45)}
.tbar button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.tbar .grow{flex:1 1 auto}
.help{grid-column:1 / -1;font-size:13px;opacity:.75}
@media (max-width:700px){.table{grid-template-columns:1fr;grid-template-areas:"piles" "play" "hand"}:root{--z:.58 !important}}`;

const TABLE_SCRIPT = (deck, hand, w) => `(function(){var DECK=${JSON.stringify(deck)},HAND=${hand},W=${JSON.stringify(w)};
var shuffle=${shuffle.toString()};var mulberry32=${mulberry32.toString()};var deal=${deal.toString()};
var faces={};[].slice.call(document.getElementById('faces').content.children).forEach(function(n){faces[n.getAttribute('data-i')]=n;});
var backT=document.getElementById('back').content.firstElementChild;
var q=new URLSearchParams(location.search),seed=/^\\d{1,9}$/.test(q.get('seed')||'')?Number(q.get('seed')):null;var st={draw:[],hand:[],play:[],discard:[]};
function face(i,label,fn){var b=document.createElement('button');b.type='button';b.className='slot';b.setAttribute('aria-label',label+': '+faces[i].getAttribute('data-title'));b.appendChild(faces[i].cloneNode(true));if(fn)b.addEventListener('click',fn);return b}
function render(){var h=document.querySelector('[data-zone=hand]'),p=document.querySelector('[data-zone=play]');h.textContent='';p.textContent='';
st.hand.forEach(function(i,k){h.appendChild(face(i,W.play,function(){st.play.push(st.hand.splice(k,1)[0]);render();}));});
st.play.forEach(function(i,k){p.appendChild(face(i,W.discard,function(){st.discard.push(st.play.splice(k,1)[0]);render();}));});
var d=document.querySelector('[data-pile=draw]');d.textContent='';var db=document.createElement('button');db.type='button';db.className='slot'+(st.draw.length?'':' empty');db.setAttribute('aria-label',W.draw);
if(st.draw.length)db.appendChild(backT.cloneNode(true));db.addEventListener('click',drawOne);d.appendChild(db);
var x=document.querySelector('[data-pile=discard]');x.textContent='';if(st.discard.length){x.appendChild(face(st.discard[st.discard.length-1],W.discard,null));}else{var e=document.createElement('span');e.className='slot empty';x.appendChild(e);}
document.querySelector('[data-count=draw]').textContent=String(st.draw.length);document.querySelector('[data-count=discard]').textContent=String(st.discard.length);
document.querySelector('[data-seed]').textContent='seed '+st.seed;if(window.cardgameFit)window.cardgameFit();}
function start(){var s=seed!==null?seed:Math.floor(Math.random()*1e9);var r=deal(DECK,HAND,mulberry32(s));st={draw:r.draw,hand:r.hand,play:[],discard:[],seed:s};seed=null;render();}
function drawOne(){if(st.draw.length){st.hand.push(st.draw.shift());render();}}
document.querySelector('[data-act=deal]').addEventListener('click',start);document.querySelector('[data-act=draw]').addEventListener('click',drawOne);
start();})();`;

/** Render the play table as one HTML file. */
export function renderTable(game, opts = {}) {
  const s = settings(game, opts);
  const theme = pickTheme(s.theme);
  const w = words(game.lang);
  const kw = keywordMatcher(game.keywords);
  const hand = Math.min(game.table?.hand ?? 5, expandDeck(game).length);
  const faces = (game.cards || []).map((c, i) => faceHtml(game, cardModel(game, c, i), theme, kw).replace('<div class="card front', `<div data-i="${i}" class="card front`)).join('');
  const deck = expandDeck(game).map((e) => e.index);
  const z = s.size === 'tarot' ? 0.62 : s.size === 'mini' ? 0.95 : 0.74;
  const head = `:root{${cardVars(s.size)};--z:${z}}`;
  const body = `<header class="tbar"><b dir="auto">${esc(game.name)}</b><span>${deck.length} ${esc(w.cards)} · <span data-seed></span></span><span class="grow"></span><button type="button" data-act="deal">${esc(w.shuffle)}</button><button type="button" class="ghost" data-act="draw">${esc(w.draw)}</button></header>
<main class="table">
<section class="zone piles"><div class="pile"><h2 dir="auto">${esc(w.pile)}</h2><div data-pile="draw"></div><p><b data-count="draw">0</b></p></div><div class="pile"><h2 dir="auto">${esc(w.discard)}</h2><div data-pile="discard"></div><p><b data-count="discard">0</b></p></div></section>
<section class="zone play"><h2 dir="auto">${esc(w.play)}</h2><div class="row" data-zone="play"></div></section>
<section class="zone hand"><h2 dir="auto">${esc(w.hand)}</h2><div class="row" data-zone="hand"></div></section>
<p class="help" dir="auto">${esc(w.tableHelp)}</p>
<template id="faces">${faces}</template>
<template id="back">${backHtml(game, theme)}</template>
</main>`;
  return shell({
    game, title: `${game.name} · play table`, themes: [theme], head, body, webfonts: s.webfonts, extraCss: TABLE_CSS, bodyClass: `tablepage theme-${theme.id}`,
    script: FIT_SCRIPT + '\n' + TABLE_SCRIPT(deck, hand, w),
  });
}
