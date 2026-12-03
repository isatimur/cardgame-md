// Bright: a sticker sheet for kids. The whole card is the card's colour with
// polka dots; chunky outlined panels, round friendly type, sunburst art, and
// confetti backs.

import { esc } from '../lib/text.mjs';

const BADGE = `<svg class="br-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z" fill="#ffd23f" stroke="#1d1846" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const OUT = '.45mm solid var(--ink)';

export default {
  id: 'bright',
  label: "Kids' bright",
  mood: 'A sticker sheet: bold colour, chunky outlines, round friendly type, confetti backs.',
  fonts: ['Fredoka:wght@500;600;700', 'Lexend:wght@400;600'],
  back: (game) => `<div class="br-back">${BADGE}<p class="br-name" dir="auto">${esc(game.name)}</p></div>`,
  css: `
.theme-bright{--paper:#ffffff;--ink:#1d1846;--muted:#4d4874;--accent:#ff4f8b;--accent-ink:#ffffff;--line:rgba(29,24,70,.22);
  --display:"Fredoka","Arial Rounded MT Bold","Noto Sans Arabic",sans-serif;--text:"Lexend","Verdana","Noto Sans Arabic","Noto Sans JP",sans-serif;--display-weight:600;
  --c:#ff4f8b;--c-ink:#fff;--c-soft:color-mix(in srgb,var(--c) 30%,#fff);--tip:#fff4c2;--kw:var(--accent);--table:#4a35c0;--table-ink:#ffffff}
.theme-bright.card{font-family:var(--text);color:var(--ink);background:radial-gradient(rgba(255,255,255,.26) .55mm,transparent .62mm) 0 0/3.4mm 3.4mm,var(--c)}
.theme-bright.card.front{padding:calc(var(--k)*2.6mm);gap:calc(var(--k)*1.4mm)}
.theme-bright .c-head{gap:0;background:#fff;border:${OUT};border-radius:99px;min-height:2.5em;padding:0 .2em;box-shadow:0 .5mm 0 var(--ink)}
.theme-bright .c-title{font-family:var(--display);font-weight:600;text-align:center;font-size:calc(var(--ts,1)*1.42em);padding:0 .3em}
.theme-bright .c-num{width:2.3em;height:2.3em;border-radius:50%;background:#ffd23f;border:${OUT};margin:-.25em -.45em}
.theme-bright .c-value{background:#5ee0c0}
.theme-bright .c-num b{font-family:var(--display);font-weight:700;font-size:1.3em}
.theme-bright .c-num small{display:none}
.theme-bright .c-art{border:${OUT};border-radius:3mm;background:repeating-conic-gradient(from 0deg at 50% 52%,var(--c-soft) 0 10deg,#fff 10deg 20deg);box-shadow:0 .6mm 0 var(--ink);color:var(--ink);--icon-fill:var(--c)}
.theme-bright .c-art .art-bg{display:none}
.theme-bright .c-art .art-icon{stroke-width:1.35;height:66%;max-width:66%}
.theme-bright .c-art.has-shapes{background:#fff}
.theme-bright .c-type{color:var(--c-ink);font-family:var(--display);font-weight:600;letter-spacing:.08em;font-size:.72em;margin:-.3mm 0}
.theme-bright .c-type .c-suit::before{content:"· "}
.theme-bright .c-text{background:#fff;border:${OUT};border-radius:2.4mm;padding:.55em .7em;box-shadow:0 .5mm 0 var(--ink)}
.theme-bright .c-rules{text-align:center;line-height:1.25}
.theme-bright .kw{color:color-mix(in srgb,var(--c) 75%,#000);font-weight:600}
.theme-bright .c-flavour{text-align:center;color:var(--muted);font-style:normal;font-size:.9em}
.theme-bright .c-foot{color:var(--c-ink);font-family:var(--display);font-weight:600;justify-content:center;font-size:.58em}
.theme-bright.card.no-text .c-art{flex:1 1 auto}
.theme-bright.card.back{background:radial-gradient(circle,#ffd23f 0 .9mm,transparent 1mm) 0 0/7mm 7mm,radial-gradient(circle,#ff4f8b 0 .8mm,transparent .9mm) 3.5mm 3.5mm/7mm 7mm,radial-gradient(circle,#5ee0c0 0 .7mm,transparent .8mm) 3.5mm 0/7mm 7mm,radial-gradient(circle,#ffffff 0 .55mm,transparent .65mm) 0 3.5mm/7mm 7mm,#5b3cc4}
.theme-bright .br-back{width:72%;aspect-ratio:1;border-radius:50%;background:#fff;border:.7mm solid var(--ink);box-shadow:0 .8mm 0 var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm;padding:3mm}
.theme-bright .br-star{width:36%;height:auto}
.theme-bright .br-name{font-family:var(--display);font-weight:700;font-size:calc(var(--k)*9.5pt);line-height:1.02;text-align:center;color:var(--ink);overflow-wrap:break-word;max-width:100%}
.theme-bright .pg{font-family:var(--text);font-size:10.2pt}
.theme-bright .pg h2{color:#5b3cc4}
.theme-bright .pg h2::after{content:"";display:block;width:16mm;height:1.6mm;border-radius:2mm;margin-top:1.8mm;background:#ffd23f}
.theme-bright .pg .tip{background:#fff4c2;border-inline-start-color:#ff4f8b;border-radius:2mm}
.theme-bright .pg-cover,.theme-bright .pg-back{background:radial-gradient(circle,#ffd23f 0 .9mm,transparent 1mm) 0 0/8mm 8mm,radial-gradient(circle,#ff4f8b 0 .8mm,transparent .9mm) 4mm 4mm/8mm 8mm,#5b3cc4;color:#fff}
.theme-bright .pg-cover .cv-name{color:#fff;font-size:34pt;text-shadow:0 1mm 0 #1d1846}
.theme-bright .pg-cover .cv-tag,.theme-bright .pg-back .bk-small{color:#f2edff}
.theme-bright .pg-cover .cv-meta{background:#fff;color:var(--ink);border:${OUT};border-radius:99px;padding:1.6mm 4mm}
.theme-bright .bx-front{background:radial-gradient(rgba(255,255,255,.3) .55mm,transparent .62mm) 0 0/3.4mm 3.4mm,#ff4f8b;color:#fff}
.theme-bright .bx-front .bx-name{text-shadow:0 .6mm 0 #1d1846}
.theme-bright .bx-front .bx-meta{background:#fff;color:var(--ink);border-radius:99px;padding:.8mm 2.2mm}
.theme-bright .bx-side,.theme-bright .bx-lid{background:#ffd23f;color:var(--ink)}
`,
};
