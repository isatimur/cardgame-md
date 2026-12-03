// Card art from simple shapes, on a 100 x 70 canvas. Every value is checked by
// validate.mjs; here numbers are clamped again and colours are only ever a
// palette name (a CSS variable) or a hex colour, so no user text reaches the SVG.

import { ICONS } from './icons.mjs';
import { HEX } from './game.mjs';

const VAR = { card: 'var(--c)', ink: 'var(--ink)', paper: 'var(--paper)', accent: 'var(--accent)', soft: 'var(--c-soft)' };

const num = (v, d = 0) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : d;
  return Math.round(Math.max(-400, Math.min(400, n)) * 100) / 100;
};

function paint(v, fallback) {
  if (v === 'none') return 'none';
  if (typeof v === 'string' && Object.hasOwn(VAR, v)) return VAR[v];
  if (typeof v === 'string' && HEX.test(v)) return v;
  return fallback;
}

function starPoints(cx, cy, r, points) {
  const out = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (Math.PI * i) / points - Math.PI / 2;
    out.push(`${num(cx + rad * Math.cos(a))},${num(cy + rad * Math.sin(a))}`);
  }
  return out.join(' ');
}

function shape(s) {
  const fill = paint(s.fill, 'var(--c)');
  const stroke = paint(s.stroke, 'none');
  const sw = s.stroke && s.stroke !== 'none' ? num(s.width, 1.2) : 0;
  const op = typeof s.opacity === 'number' ? Math.max(0, Math.min(1, s.opacity)) : 1;
  const x = num(s.x, 50);
  const y = num(s.y, 35);
  const rot = s.rotate ? ` transform="rotate(${num(s.rotate)} ${x} ${y})"` : '';
  const style = `style="fill:${fill};stroke:${stroke};stroke-width:${sw};opacity:${op}"`;
  switch (s.shape) {
    case 'circle':
      return `<circle cx="${x}" cy="${y}" r="${num(s.r, 10)}" ${style}/>`;
    case 'ellipse':
      return `<ellipse cx="${x}" cy="${y}" rx="${num(s.rx, 14)}" ry="${num(s.ry, 8)}" ${style}${rot}/>`;
    case 'rect': {
      const w = num(s.w, 20);
      const h = num(s.h, 20);
      const r = Math.min(num(s.r, 0), w / 2, h / 2);
      return `<rect x="${num(x - w / 2)}" y="${num(y - h / 2)}" width="${w}" height="${h}" rx="${r}" ${style}${rot}/>`;
    }
    case 'triangle': {
      const z = num(s.size, 20);
      const h = (z * Math.sqrt(3)) / 2;
      return `<polygon points="${num(x)},${num(y - (2 * h) / 3)} ${num(x + z / 2)},${num(y + h / 3)} ${num(x - z / 2)},${num(y + h / 3)}" ${style}${rot}/>`;
    }
    case 'star':
      return `<polygon points="${starPoints(x, y, num(s.r, 12), Number.isInteger(s.points) ? Math.max(3, Math.min(12, s.points)) : 5)}" ${style}${rot}/>`;
    case 'line':
      return `<line x1="${x}" y1="${y}" x2="${num(s.x2, x + 20)}" y2="${num(s.y2, y)}" style="stroke:${paint(s.stroke, paint(s.fill, 'var(--ink)'))};stroke-width:${num(s.width, 1.5)};stroke-linecap:round;opacity:${op}"/>`;
    case 'icon': {
      if (!Object.hasOwn(ICONS, s.name)) return '';
      const z = num(s.size, 24);
      const ink = paint(s.stroke, paint(s.fill, 'var(--ink)'));
      return `<g transform="translate(${num(x - z / 2)} ${num(y - z / 2)}) scale(${num(z / 24)})${s.rotate ? ` rotate(${num(s.rotate)} 12 12)` : ''}" style="fill:none;stroke:${ink};stroke-width:${num(s.width, 1.7)};stroke-linecap:round;stroke-linejoin:round;opacity:${op}">${ICONS[s.name]}</g>`;
    }
    default:
      return '';
  }
}

/** A card's art as one SVG. */
export function artSvg(shapes) {
  return `<svg class="art" viewBox="0 0 100 70" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${(shapes || []).map(shape).join('')}</svg>`;
}

/** A small deterministic random source from a string, so default art is the same on every render. */
export function seeded(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Background shapes for a card without art: a few soft forms, seeded by the title. */
export function backdropSvg(seedText) {
  const r = seeded(seedText);
  const shapes = [];
  const kinds = ['circle', 'rect', 'triangle'];
  for (let i = 0; i < 3; i++) {
    const kind = kinds[Math.floor(r() * kinds.length)];
    const x = 10 + r() * 80;
    const y = 8 + r() * 54;
    const z = 18 + r() * 26;
    if (kind === 'circle') shapes.push(`<circle cx="${num(x)}" cy="${num(y)}" r="${num(z / 2)}"/>`);
    else if (kind === 'rect') shapes.push(`<rect x="${num(x - z / 2)}" y="${num(y - z / 2)}" width="${num(z)}" height="${num(z)}" transform="rotate(${num(r() * 90)} ${num(x)} ${num(y)})"/>`);
    else shapes.push(`<polygon points="${num(x)},${num(y - z / 2)} ${num(x + z / 2)},${num(y + z / 2.6)} ${num(x - z / 2)},${num(y + z / 2.6)}" transform="rotate(${num(r() * 120)} ${num(x)} ${num(y)})"/>`);
  }
  return `<svg class="art-bg" viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${shapes.join('')}</svg>`;
}
