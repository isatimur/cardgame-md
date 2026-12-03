// Text helpers: HTML escaping, text direction, rich text for card rules and
// the rules booklet. Every piece of user text goes through esc() before it
// reaches the page; markup is only ever built from fixed strings.

import { ICONS, icon } from './icons.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

export const hasArabic = (t) => /[\p{Script=Arabic}]/u.test(t);
export const hasHebrew = (t) => /[\p{Script=Hebrew}]/u.test(t);
export const hasCJK = (t) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(t);

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** A file-name-safe slug. Falls back to "game" for scripts without Latin letters. */
export function slug(text) {
  const s = String(text ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || 'game';
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A matcher for the game's keywords: whole words, any case, longest first. */
export function keywordMatcher(keywords) {
  const list = [...new Set((keywords || []).map((k) => String(k).trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(${list.map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
}

function plain(text, kw) {
  if (!kw) return esc(text);
  let out = '';
  let last = 0;
  kw.lastIndex = 0;
  for (const m of text.matchAll(kw)) {
    out += esc(text.slice(last, m.index)) + `<b class="kw">${esc(m[0])}</b>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

const INLINE = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([a-z]+)\]/g;

/**
 * One line of rich text: **bold**, *italic*, [icon] and keyword highlights.
 * Anything else, HTML included, shows as text.
 */
export function inline(raw, kw = null) {
  const text = String(raw ?? '');
  let out = '';
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out += plain(text.slice(last, m.index), kw);
    if (m[1] !== undefined) out += `<strong>${plain(m[1], kw)}</strong>`;
    else if (m[2] !== undefined) out += `<em>${plain(m[2], kw)}</em>`;
    else if (Object.hasOwn(ICONS, m[3])) out += icon(m[3], 'ico ico-inline');
    else out += esc(m[0]);
    last = m.index + m[0].length;
  }
  return out + plain(text.slice(last), kw);
}

/** Card rules: inline rich text, a line break stays a line break. */
export function cardText(raw, kw = null) {
  return String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .split('\n')
    .map((l) => inline(l.trim(), kw))
    .join('<br>');
}

/**
 * The rules booklet, from markdown-ish text. Returns a list of blocks so the
 * page flow can break between them:
 *   # Heading        a section heading      ## Heading   a sub-heading
 *   - item           a bullet list          1. item      a numbered list
 *   > text           a tip box              blank line   a new paragraph
 */
export function ruleBlocks(raw, kw = null) {
  const blocks = [];
  const lines = String(raw ?? '').replace(/\r\n?/g, '\n').split('\n');
  let para = [];
  let list = null;
  let tip = [];
  const flushPara = () => {
    if (para.length) blocks.push({ kind: 'p', html: `<p dir="auto">${para.map((l) => inline(l, kw)).join('<br>')}</p>` });
    para = [];
  };
  const flushList = () => {
    if (list) {
      const tag = list.ordered ? 'ol' : 'ul';
      blocks.push({ kind: 'list', html: `<${tag}>${list.items.map((i) => `<li dir="auto">${inline(i, kw)}</li>`).join('')}</${tag}>` });
    }
    list = null;
  };
  const flushTip = () => {
    if (tip.length) blocks.push({ kind: 'tip', html: `<aside class="tip" dir="auto">${tip.map((l) => inline(l, kw)).join('<br>')}</aside>` });
    tip = [];
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushTip();
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    let m;
    if (!line) flushAll();
    else if ((m = line.match(/^(#{1,2})\s+(.+)$/))) {
      flushAll();
      const level = m[1].length === 1 ? 2 : 3;
      blocks.push({ kind: `h${level}`, html: `<h${level} dir="auto">${inline(m[2], null)}</h${level}>` });
    } else if ((m = line.match(/^[-*•]\s+(.+)$/)) || (m = line.match(/^(\d{1,3})[.)]\s+(.+)$/))) {
      const ordered = m.length === 3;
      const item = ordered ? m[2] : m[1];
      flushPara();
      flushTip();
      if (list && list.ordered !== ordered) flushList();
      list ||= { ordered, items: [] };
      list.items.push(item);
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flushPara();
      flushList();
      tip.push(m[1]);
    } else {
      flushList();
      flushTip();
      para.push(line);
    }
  }
  flushAll();
  return blocks;
}
