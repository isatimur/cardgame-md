// Abstract: a Swiss gallery print. The art is a solid block of the card's
// colour with one big form; wide grotesk numerals, quiet text, hairlines.
// Backs are black with two overlapping discs.

import { esc } from '../lib/text.mjs';

export default {
  id: 'abstract',
  label: 'Minimalist abstract',
  mood: 'A gallery print: a solid colour block, one big form, wide numerals and hairlines.',
  fonts: ['Syne:wght@600;700;800', 'Libre+Franklin:ital,wght@0,400;0,600;1,400'],
  back: (game) => `<div class="ab-back"><p class="ab-name" dir="auto">${esc(game.name)}</p></div>`,
  css: `
.theme-abstract{--paper:#ffffff;--ink:#111214;--muted:#62656b;--accent:#2a44ff;--accent-ink:#ffffff;--line:#111214;
  --display:"Syne","Helvetica Neue",Arial,"Noto Sans Arabic",sans-serif;--text:"Libre Franklin","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--display-weight:800;
  --c:#2a44ff;--c-ink:#fff;--c-soft:color-mix(in srgb,var(--c) 16%,#fff);--tip:#f1f1ee;--kw:var(--ink);--table:#e8e7e2;--table-ink:#111214}
.theme-abstract.card{font-family:var(--text);background:#fff;color:var(--ink)}
.theme-abstract.card.front{padding:0 0 calc(var(--k)*2.6mm)}
.theme-abstract .c-art{order:-1;flex:1 1 auto;min-height:38%;background:var(--c);color:var(--c-ink);--icon-fill:color-mix(in srgb,var(--c-ink) 16%,transparent)}
.theme-abstract .c-art .art-bg{fill:var(--c-ink);opacity:.13}
.theme-abstract .c-art .art-icon{stroke-width:1.05;height:58%}
.theme-abstract .c-art.has-shapes{background:var(--c-soft)}
.theme-abstract .c-head{padding:calc(var(--k)*2.2mm) calc(var(--k)*3mm) 0;gap:.55em;align-items:flex-end}
.theme-abstract .c-title{order:2;font-family:var(--display);font-weight:800;font-size:calc(var(--ts,1)*1.48em);letter-spacing:-.01em;line-height:1.05}
.theme-abstract .c-cost{order:1;align-items:flex-start}
.theme-abstract .c-value{order:3;align-items:flex-end}
.theme-abstract .c-num b{font-family:var(--display);font-weight:800;font-size:2.05em;line-height:.85;color:var(--c)}
.theme-abstract .c-num small{font-size:.5em;letter-spacing:.1em;color:var(--muted)}
.theme-abstract .c-type{justify-content:flex-start;padding:.9mm calc(var(--k)*3mm) 0;font-weight:600;letter-spacing:.14em;font-size:.6em;color:var(--muted);gap:.8em}
.theme-abstract .c-type .ico{color:var(--c)}
.theme-abstract .c-text{margin:1.2mm calc(var(--k)*3mm) 0;padding-top:1.2mm;border-top:.25mm solid var(--ink)}
.theme-abstract .c-rules{line-height:1.25}
.theme-abstract .kw{font-weight:600;box-shadow:inset 0 -.38em 0 color-mix(in srgb,var(--c) 30%,transparent)}
.theme-abstract .c-rules .ico-inline{color:var(--c)}
.theme-abstract .c-flavour{color:var(--muted);font-size:.92em}
.theme-abstract .c-foot{margin:auto calc(var(--k)*3mm) 0;padding-top:.8mm;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-size:.52em}
.theme-abstract .c-foot .ico{color:var(--c)}
.theme-abstract.card.no-text .c-head{padding-bottom:0}
.theme-abstract.card.back{background:radial-gradient(circle at 36% 40%,#2a44ff 0 27%,transparent 27.3%),radial-gradient(circle at 64% 60%,#ff5a2a 0 27%,transparent 27.3%),#111214;background-blend-mode:screen,normal,normal;color:#fff}
.theme-abstract .ab-back{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:16%}
.theme-abstract .ab-name{font-family:var(--display);font-weight:700;font-size:calc(var(--k)*7.4pt);letter-spacing:.22em;text-transform:uppercase;color:#fff;text-align:center;max-width:80%}
.theme-abstract .pg h2{font-weight:800;color:var(--ink);letter-spacing:-.01em}
.theme-abstract .pg h2::before{content:"";display:block;width:6mm;height:6mm;border-radius:50%;background:var(--accent);margin-bottom:2.4mm}
.theme-abstract .pg .kw{color:var(--ink);font-weight:600}
.theme-abstract .pg-cover{background:radial-gradient(circle at 18% 16%,#2a44ff 0 22%,transparent 22.3%),radial-gradient(circle at 92% 98%,#ff5a2a 0 30%,transparent 30.3%),#fff;align-items:flex-start;text-align:start}
.theme-abstract .pg-cover .cv-name{font-size:33pt;letter-spacing:-.02em;margin-top:30mm}
.theme-abstract .pg-cover .cv-tag{margin:3mm 0 0}
.theme-abstract .pg-cover .cv-meta{justify-content:flex-start}
.theme-abstract .pg-back{background:#111214;color:#fff}
.theme-abstract .pg-back .bk-small{color:#c9cbd0}
.theme-abstract .bx-front{background:#fff;box-shadow:inset 0 0 0 .3mm #111214}
.theme-abstract .bx-side,.theme-abstract .bx-lid{background:#2a44ff;color:#fff}
`,
};
