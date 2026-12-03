// Parchment: a fantasy almanac. Engraved small caps over warm vellum, a wax
// seal for the cost, a double rule in the card's colour, and oxblood backs
// with a gold lattice and a compass rose.

import { esc } from '../lib/text.mjs';

const ROSE = `<svg class="pa-rose" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="42" stroke-width=".6"/><circle cx="50" cy="50" r="17"/></g><g fill="currentColor"><path d="M50 6l5 39-5 5-5-5z"/><path d="M50 94l-5-39 5-5 5 5z" opacity=".55"/><path d="M6 50l39-5 5 5-5 5z" opacity=".55"/><path d="M94 50l-39 5-5-5 5-5z"/><path d="M50 50l18-18-14 22z" opacity=".4"/><path d="M50 50l-18 18 14-22z" opacity=".4"/><path d="M50 50l18 18-22-14z" opacity=".4"/><path d="M50 50L32 32l22 14z" opacity=".4"/></g></svg>`;

const VELLUM = `radial-gradient(120% 95% at 50% 42%,rgba(255,250,232,0) 52%,rgba(122,78,28,.26) 100%),radial-gradient(45% 32% at 22% 14%,rgba(255,253,240,.55),transparent 72%),radial-gradient(38% 30% at 82% 88%,rgba(150,100,40,.12),transparent 70%),#efdfbc`;
const BACK = `radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0 30%,rgba(0,0,0,.38) 100%),repeating-linear-gradient(45deg,transparent 0 3.1mm,rgba(214,176,98,.42) 3.1mm 3.35mm),repeating-linear-gradient(-45deg,transparent 0 3.1mm,rgba(214,176,98,.42) 3.1mm 3.35mm),#55201a`;

export default {
  id: 'parchment',
  label: 'Fantasy parchment',
  mood: 'An old almanac: engraved small caps on vellum, a wax seal, oxblood backs with a gold lattice.',
  fonts: ['IM+Fell+English+SC', 'IM+Fell+English:ital@0;1', 'Alegreya:ital,wght@0,400;0,700;1,400', 'Alegreya+SC:wght@500;700'],
  back: (game) => `<div class="pa-back">${ROSE}<p class="pa-name" dir="auto">${esc(game.name)}</p></div>`,
  css: `
.theme-parchment{--paper:#f1e3c3;--ink:#33241a;--muted:#6f5a44;--accent:#7a2619;--accent-ink:#f6e8c8;--line:rgba(51,36,26,.3);
  --display:"IM Fell English SC","IM Fell English",Georgia,"Noto Naskh Arabic",serif;--text:"Alegreya",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Sans JP",serif;--display-weight:400;
  --c:#7a2619;--c-ink:#fff;--c-soft:color-mix(in srgb,var(--c) 24%,#efdfbc);--tip:rgba(122,38,25,.07);--kw:var(--accent);--table:#2d1f17;--table-ink:#f1e3c3}
.theme-parchment.card{font-family:var(--text);background:${VELLUM};color:var(--ink)}
.theme-parchment.card.front{padding:calc(var(--k)*3.9mm) calc(var(--k)*4mm) calc(var(--k)*3mm)}
.theme-parchment.card.front::before{content:"";position:absolute;inset:calc(var(--k)*1.8mm);border:.32mm solid var(--ink);border-radius:.8mm;box-shadow:inset 0 0 0 .55mm #efdfbc,inset 0 0 0 .85mm var(--c);pointer-events:none}
.theme-parchment .c-head{gap:.35em;min-height:2.7em;z-index:1}
.theme-parchment .c-title{font-family:var(--display);text-align:center;letter-spacing:.01em;color:var(--ink)}
.theme-parchment .c-num b{font-family:"Alegreya SC",var(--text);font-weight:700;font-size:1.42em}
.theme-parchment .c-num small{display:none}
.theme-parchment .c-cost{width:2.7em;height:2.7em;border-radius:50%;color:var(--c-ink);background:radial-gradient(circle at 34% 30%,color-mix(in srgb,var(--c) 62%,#fff) 0,var(--c) 52%,color-mix(in srgb,var(--c) 68%,#000) 100%);box-shadow:0 0 0 .3mm color-mix(in srgb,var(--c) 70%,#000),0 .4mm .8mm rgba(60,30,10,.35)}
.theme-parchment .c-value{width:2.7em;height:2.7em;border-radius:50%;border:.32mm solid var(--ink);box-shadow:inset 0 0 0 .5mm #efdfbc,inset 0 0 0 .75mm var(--ink)}
.theme-parchment .c-art{margin:1.3mm 0 1.1mm;border:.32mm solid var(--ink);border-radius:.6mm;background:radial-gradient(85% 80% at 50% 58%,var(--c-soft),color-mix(in srgb,var(--c) 7%,#efdfbc) 75%);--icon-fill:color-mix(in srgb,var(--c) 40%,#efdfbc);color:var(--ink);box-shadow:inset 0 0 0 .7mm rgba(239,223,188,.7),inset 0 0 0 .9mm color-mix(in srgb,var(--c) 50%,transparent)}
.theme-parchment .c-art .art-bg{fill:var(--c);opacity:.1}
.theme-parchment .c-art .art-icon{stroke-width:.9;height:62%}
.theme-parchment .c-art::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(51,36,26,.06) 0 .22mm,transparent .22mm .9mm)}
.theme-parchment .c-type{font-family:"Alegreya SC",var(--text);font-weight:700;color:var(--c);letter-spacing:.12em;text-transform:none;font-size:.74em;gap:.45em}
.theme-parchment .c-type::before,.theme-parchment .c-type::after{content:"";flex:1 1 0;min-width:1em;height:0;border-top:.25mm solid var(--line)}
.theme-parchment .c-type .c-suit::before{content:"· ";color:var(--muted)}
.theme-parchment .c-text{margin-top:.6mm;padding:0 .6mm}
.theme-parchment .c-rules{text-align:center;line-height:1.22}
.theme-parchment .kw{font-family:"Alegreya SC",var(--text);font-weight:700;color:color-mix(in srgb,var(--c) 85%,#000)}
.theme-parchment .c-rules .ico-inline{color:var(--c)}
.theme-parchment .c-flavour{text-align:center;color:var(--muted);font-size:.94em;line-height:1.2}
.theme-parchment .c-flavour::before{content:"";display:block;width:2.4em;margin:0 auto .45em;border-top:.25mm solid var(--line)}
.theme-parchment .c-foot{margin-top:auto;padding-top:.7mm;font-family:"Alegreya SC",var(--text);color:var(--muted);letter-spacing:.06em;justify-content:center;gap:.4em}
.theme-parchment.card.no-text .c-art{margin-bottom:1.4mm}
.theme-parchment.card.back{background:${BACK};color:#e0bd72}
.theme-parchment .pa-back{display:flex;flex-direction:column;align-items:center;gap:2.6mm;width:78%}
.theme-parchment .pa-rose{width:62%;height:auto;filter:drop-shadow(0 .3mm .5mm rgba(0,0,0,.4))}
.theme-parchment .pa-name{font-family:var(--display);font-size:calc(var(--k)*11pt);line-height:1.05;text-align:center;color:#f0d494;padding:1mm 3.2mm;border-top:.3mm solid #c9a15a;border-bottom:.3mm solid #c9a15a;max-width:100%;overflow-wrap:break-word}
.theme-parchment .pg{background:${VELLUM};font-size:10pt}
.theme-parchment .pg h2{font-weight:400;letter-spacing:.01em}
.theme-parchment .pg h2::after{content:"";display:block;width:14mm;margin-top:1.6mm;border-top:.3mm solid var(--accent)}
.theme-parchment .pg-cover,.theme-parchment .pg-back{background:${BACK};color:#f1dfb5}
.theme-parchment .pg-cover .cv-name{color:#f0d494;font-size:30pt;text-shadow:0 .4mm 0 rgba(0,0,0,.35)}
.theme-parchment .pg-cover .cv-tag,.theme-parchment .pg-back .bk-small{color:#e7d1a2}
.theme-parchment .pg-cover .cv-meta .ico{color:#e0bd72}
.theme-parchment .pg-back .bk-name{color:#f0d494}
.theme-parchment .bx-front{background:${VELLUM};box-shadow:inset 0 0 0 1.6mm #efdfbc,inset 0 0 0 1.9mm var(--ink)}
.theme-parchment .bx-side,.theme-parchment .bx-lid{background:#55201a;color:#f0d494}
`,
};
