// Noir: a detective's case file. Typewriter text on cold paper, a high-contrast
// Didone title, a red rubber stamp for the cost, art lit through venetian
// blinds, and black backs with a red seal.

import { esc } from '../lib/text.mjs';

const BLINDS = 'repeating-linear-gradient(-24deg,rgba(255,255,255,0) 0 2.1mm,rgba(255,255,255,.12) 2.1mm 3.3mm)';

export default {
  id: 'noir',
  label: 'Noir mystery',
  mood: 'A case file: typewriter text, a Didone title, a red stamp, art lit through venetian blinds.',
  fonts: ['Bodoni+Moda:ital,opsz,wght@0,6..96,700;1,6..96,500;1,6..96,700', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  back: (game) => `<div class="no-back"><p class="no-seal"><span>Case file</span><b dir="auto">${esc(game.name)}</b></p></div>`,
  css: `
.theme-noir{--paper:#ebeae6;--ink:#141414;--muted:#55534f;--accent:#b3121c;--accent-ink:#ffffff;--line:rgba(20,20,20,.35);
  --display:"Bodoni Moda","Didot","Bodoni 72",Georgia,"Noto Naskh Arabic",serif;--text:"Courier Prime","Courier New",Courier,"Noto Naskh Arabic","Noto Sans JP",monospace;--display-weight:700;
  --c:#b3121c;--c-ink:#fff;--c-soft:color-mix(in srgb,var(--c) 30%,#141414);--tip:rgba(179,18,28,.06);--kw:var(--ink);--table:#141414;--table-ink:#ebeae6}
.theme-noir.card{font-family:var(--text);color:var(--ink);background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(0,0,0,.04)),#ebeae6}
.theme-noir.card.front{padding:calc(var(--k)*3.4mm) calc(var(--k)*3.4mm) calc(var(--k)*2.6mm)}
.theme-noir.card.front::before{content:"";position:absolute;right:calc(var(--k)*3.4mm);top:0;width:calc(var(--k)*9mm);height:calc(var(--k)*2mm);background:var(--c)}
.theme-noir .c-head{gap:.5em;align-items:center;min-height:2.6em}
.theme-noir .c-title{order:2;font-family:var(--display);font-style:italic;font-weight:700;font-size:calc(var(--ts,1)*1.6em);letter-spacing:-.005em;line-height:1.1}
.theme-noir .c-cost{order:1;padding:.25em .4em .2em;border:.38mm solid var(--accent);color:var(--accent);transform:rotate(-7deg);border-radius:.4mm;box-shadow:inset 0 0 0 .3mm rgba(179,18,28,.25)}
.theme-noir .c-value{order:3;background:var(--ink);color:#ebeae6;min-width:2.2em;height:2.4em;padding:0 .25em}
.theme-noir .c-num b{font-family:var(--text);font-weight:700;font-size:1.4em}
.theme-noir .c-num small{font-size:.5em;letter-spacing:.12em}
.theme-noir .c-art{margin:1.3mm 0 1.2mm;background:${BLINDS},radial-gradient(70% 90% at 72% 18%,rgba(255,255,255,.2),transparent 60%),#121212;color:#f2f1ec;--icon-fill:var(--c-soft)}
.theme-noir .c-art .art-bg{display:none}
.theme-noir .c-art .art-icon{stroke-width:1.1;height:60%;filter:drop-shadow(1.4mm 1.2mm 0 rgba(0,0,0,.55))}
.theme-noir .c-art.has-shapes{background:#121212}
.theme-noir .c-type{justify-content:flex-start;font-weight:700;letter-spacing:.2em;font-size:.6em;gap:.7em;border-bottom:.25mm solid var(--ink);padding-bottom:.6mm}
.theme-noir .c-type .ico{color:var(--c)}
.theme-noir .c-type .c-suit{color:var(--c)}
.theme-noir .c-text{margin-top:1mm}
.theme-noir .c-rules{line-height:1.22;letter-spacing:-.01em}
.theme-noir .kw{font-weight:700;background:linear-gradient(transparent 58%,rgba(179,18,28,.26) 58%)}
.theme-noir .c-rules .ico-inline{color:var(--accent)}
.theme-noir .c-flavour{font-family:var(--display);font-size:1.02em;color:var(--muted);line-height:1.2}
.theme-noir .c-foot{margin-top:auto;padding-top:.8mm;text-transform:uppercase;letter-spacing:.2em;color:var(--muted)}
.theme-noir.card.back{background:${BLINDS},radial-gradient(60% 50% at 50% 50%,#2b2b2b,#0b0b0b 80%);color:#ebeae6}
.theme-noir .no-back{display:grid;place-items:center;width:80%}
.theme-noir .no-seal{width:72%;aspect-ratio:1;border-radius:50%;border:.6mm solid #c51c26;box-shadow:inset 0 0 0 1.1mm #0b0b0b,inset 0 0 0 1.45mm #c51c26;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm;text-align:center;transform:rotate(-8deg);padding:4mm}
.theme-noir .no-seal span{font-family:var(--text);font-weight:700;text-transform:uppercase;letter-spacing:.3em;font-size:calc(var(--k)*5.4pt);color:#e0434b}
.theme-noir .no-seal b{font-family:var(--display);font-style:italic;font-weight:700;font-size:calc(var(--k)*10pt);line-height:1.02;color:#ebeae6;overflow-wrap:break-word;max-width:100%}
.theme-noir .pg{font-size:9.4pt;line-height:1.4}
.theme-noir .pg h2{font-style:italic;color:var(--ink);border-bottom:.3mm solid var(--ink);padding-bottom:1.2mm}
.theme-noir .pg h3{font-family:var(--text);text-transform:uppercase;letter-spacing:.14em;font-size:.95em;color:var(--accent)}
.theme-noir .pg-cover,.theme-noir .pg-back{background:${BLINDS},radial-gradient(70% 50% at 50% 45%,#2b2b2b,#0b0b0b 85%);color:#ebeae6}
.theme-noir .pg-cover .cv-name{font-style:italic;font-size:34pt;color:#ebeae6}
.theme-noir .pg-cover .cv-tag,.theme-noir .pg-back .bk-small{color:#c9c7c0}
.theme-noir .pg-cover .cv-meta .ico{color:#e0434b}
.theme-noir .bx-front{background:#ebeae6;box-shadow:inset 0 0 0 1.4mm #ebeae6,inset 0 0 0 1.7mm #141414}
.theme-noir .bx-front .bx-name{font-style:italic}
.theme-noir .bx-side,.theme-noir .bx-lid{background:#141414;color:#ebeae6}
`,
};
