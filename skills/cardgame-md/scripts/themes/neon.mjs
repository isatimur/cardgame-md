// Neon: a starship console. Squared technical type on deep navy, a faint
// grid, corner-cut frames that glow in the card's colour, and radar backs.

import { esc } from '../lib/text.mjs';

const RADAR = `<svg class="ne-radar" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" stroke-width=".8"/><circle cx="50" cy="50" r="34" stroke-width=".5" opacity=".7"/><circle cx="50" cy="50" r="22" stroke-width=".5" opacity=".7"/><path d="M50 2v96M2 50h96" stroke-width=".35" opacity=".6"/><path d="M50 50L82 18" stroke-width="1.4"/></g><path d="M50 50L82 18A46 46 0 0 1 96 50z" fill="currentColor" opacity=".18"/><circle cx="67" cy="38" r="2.2" fill="#ff4fd8"/><circle cx="31" cy="64" r="1.6" fill="#ff4fd8"/><circle cx="50" cy="50" r="2.4" fill="currentColor"/></svg>`;

const GRID = `linear-gradient(rgba(62,240,255,.07) .18mm,transparent .18mm) 0 0/3mm 3mm,linear-gradient(90deg,rgba(62,240,255,.07) .18mm,transparent .18mm) 0 0/3mm 3mm`;
const CUT = 'polygon(2.6mm 0,100% 0,100% calc(100% - 2.6mm),calc(100% - 2.6mm) 100%,0 100%,0 2.6mm)';

export default {
  id: 'neon',
  label: 'Sci-fi neon',
  mood: 'A starship console: squared type on deep navy, glowing corner-cut frames, radar backs.',
  fonts: ['Chakra+Petch:wght@500;600;700', 'IBM+Plex+Sans+Condensed:ital,wght@0,400;0,600;1,400', 'IBM+Plex+Mono:wght@500'],
  back: (game) => `<div class="ne-back">${RADAR}<p class="ne-name" dir="auto">${esc(game.name)}</p></div>`,
  css: `
.theme-neon{--paper:#080c1a;--ink:#e2f7ff;--muted:#8ea6bd;--accent:#3ef0ff;--accent-ink:#04121a;--line:rgba(62,240,255,.28);
  --display:"Chakra Petch","Avenir Next Condensed","Noto Sans Arabic",sans-serif;--text:"IBM Plex Sans Condensed","Arial Narrow","Noto Sans Arabic","Noto Sans JP",sans-serif;--display-weight:700;
  --c:#3ef0ff;--c-ink:#04121a;--c-soft:color-mix(in srgb,var(--c) 22%,#080c1a);--tip:rgba(62,240,255,.08);--kw:var(--accent);--table:#04060d;--table-ink:#e2f7ff}
.theme-neon.card{font-family:var(--text);color:var(--ink);background:radial-gradient(120% 60% at 50% 0%,color-mix(in srgb,var(--c) 26%,transparent),transparent 62%),${GRID},#080c1a}
.theme-neon.card.front{padding:calc(var(--k)*3.6mm) calc(var(--k)*3.7mm) calc(var(--k)*2.8mm)}
.theme-neon.card.front::before{content:"";position:absolute;inset:calc(var(--k)*1.7mm);border:.28mm solid var(--c);clip-path:${CUT};box-shadow:inset 0 0 1.6mm color-mix(in srgb,var(--c) 45%,transparent);pointer-events:none}
.theme-neon.card.front::after{content:"";position:absolute;right:calc(var(--k)*1.7mm);top:calc(var(--k)*1.7mm + 9mm);width:.9mm;height:7mm;background:repeating-linear-gradient(var(--c) 0 .5mm,transparent .5mm 1.1mm);opacity:.8}
.theme-neon .c-head{gap:.5em;min-height:2.4em}
.theme-neon .c-title{font-family:var(--display);font-weight:700;text-transform:uppercase;letter-spacing:.05em;font-size:calc(var(--ts,1)*1.38em);color:#f4fdff;text-shadow:0 0 .7mm color-mix(in srgb,var(--c) 80%,transparent)}
.theme-neon .c-num b{font-family:var(--display);font-weight:700;font-size:1.45em}
.theme-neon .c-num small{font-family:"IBM Plex Mono",monospace;font-size:.48em;letter-spacing:.08em}
.theme-neon .c-cost{min-width:2.5em;height:2.6em;padding:0 .3em;background:var(--c);color:var(--c-ink);clip-path:polygon(.55em 0,100% 0,100% calc(100% - .55em),calc(100% - .55em) 100%,0 100%,0 .55em);box-shadow:0 0 2mm var(--c)}
.theme-neon .c-value{min-width:2.5em;height:2.6em;padding:0 .3em;border:.28mm solid var(--c);color:var(--c);background:rgba(8,12,26,.6)}
.theme-neon .c-art{margin:1.4mm 0 1.2mm;clip-path:${CUT};background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 .3mm,transparent .3mm .9mm),radial-gradient(70% 70% at 50% 55%,var(--c-soft),#060914 78%);color:var(--c);--icon-fill:color-mix(in srgb,var(--c) 22%,transparent);border-top:.28mm solid var(--c);border-bottom:.28mm solid var(--c)}
.theme-neon .c-art .art-bg{fill:none;stroke:var(--c);stroke-width:.45;opacity:.35}
.theme-neon .c-art .art-icon{stroke-width:1;height:54%;filter:drop-shadow(0 0 .7mm var(--c))}
.theme-neon .c-type{font-family:"IBM Plex Mono",monospace;font-weight:500;color:var(--c);justify-content:flex-start;letter-spacing:.1em;font-size:.66em}
.theme-neon .c-type::before{content:"//";opacity:.6}
.theme-neon .c-type .c-suit::before{content:"· ";opacity:.6}
.theme-neon .c-text{margin-top:.8mm}
.theme-neon .c-rules{line-height:1.24}
.theme-neon .kw{color:var(--c);font-weight:600;letter-spacing:.02em}
.theme-neon .c-rules .ico-inline{color:var(--c)}
.theme-neon .c-flavour{color:var(--muted);font-size:.94em;line-height:1.2;padding-inline-start:.6em;border-inline-start:.25mm solid var(--line)}
.theme-neon .c-foot{margin-top:auto;padding-top:.8mm;font-family:"IBM Plex Mono",monospace;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.theme-neon .c-foot .ico{color:var(--c)}
.theme-neon.card.back{background:repeating-radial-gradient(circle at 50% 50%,transparent 0 4.6mm,rgba(62,240,255,.08) 4.6mm 4.8mm),${GRID},radial-gradient(circle at 50% 50%,#0f1834,#05070f 75%);color:#3ef0ff}
.theme-neon .ne-back{display:flex;flex-direction:column;align-items:center;gap:3mm;width:80%}
.theme-neon .ne-radar{width:66%;height:auto;filter:drop-shadow(0 0 1.2mm rgba(62,240,255,.6))}
.theme-neon .ne-name{font-family:var(--display);font-weight:700;text-transform:uppercase;letter-spacing:.24em;font-size:calc(var(--k)*8.4pt);text-align:center;color:#f4fdff;text-shadow:0 0 1mm #3ef0ff,0 0 2.4mm #ff4fd8;max-width:100%;overflow-wrap:break-word}
.theme-neon .pg{background:${GRID},#080c1a;color:var(--ink)}
.theme-neon .pg h2{text-transform:uppercase;letter-spacing:.04em;text-shadow:0 0 1mm rgba(62,240,255,.6)}
.theme-neon .pg h3{color:#ff8be6}
.theme-neon .pg-cover{background:radial-gradient(90% 55% at 50% 100%,rgba(255,79,216,.25),transparent 70%),${GRID},#080c1a}
.theme-neon .pg-cover .cv-name{text-transform:uppercase;letter-spacing:.05em;color:#f4fdff;text-shadow:0 0 1.4mm #3ef0ff,0 0 3mm #ff4fd8}
.theme-neon .bx-front{background:radial-gradient(120% 60% at 50% 0%,rgba(62,240,255,.25),transparent 62%),${GRID},#080c1a;box-shadow:inset 0 0 0 1.4mm #080c1a,inset 0 0 0 1.7mm #3ef0ff}
.theme-neon .bx-front .bx-name{text-transform:uppercase;letter-spacing:.06em;text-shadow:0 0 1mm #3ef0ff}
.theme-neon .bx-side,.theme-neon .bx-lid{background:#0d1530;color:#3ef0ff}
`,
};
