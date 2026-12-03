// A small RFC 4180 CSV reader for bulk decks: quoted fields, doubled quotes,
// commas and line breaks inside quotes, CRLF or LF. The first row is the header.

export const CSV_COLUMNS = ['title', 'type', 'cost', 'value', 'suit', 'icon', 'rules', 'flavour', 'quantity'];

/** Parse CSV text into rows of strings. Throws on an unclosed quote. */
export function parseCsv(text) {
  let src = String(text ?? '');
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
      } else field += ch;
      i++;
      continue;
    }
    if (ch === '"' && field === '') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      if (ch === '\r' && src[i + 1] === '\n') i++;
    } else field += ch;
    i++;
  }
  if (quoted) throw new Error('a quoted field is not closed');
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/**
 * CSV text to card objects. Empty cells are left out; quantity becomes a
 * number. Returns { cards, errors } with row numbers as a spreadsheet shows them.
 */
export function csvCards(text) {
  const errors = [];
  let rows;
  try {
    rows = parseCsv(text);
  } catch (e) {
    return { cards: [], errors: [`CSV: ${e.message}`] };
  }
  if (!rows.length) return { cards: [], errors: ['CSV: the file is empty; the first row must name the columns'] };
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/^flavor$/, 'flavour'));
  for (const h of head) {
    if (!CSV_COLUMNS.includes(h)) errors.push(`CSV: unknown column "${h}" (allowed: ${CSV_COLUMNS.join(', ')})`);
  }
  if (!head.includes('title') || !head.includes('type')) errors.push('CSV: the header needs at least the columns "title" and "type"');
  const cards = [];
  rows.slice(1).forEach((r, idx) => {
    const card = { _row: idx + 2 };
    head.forEach((h, j) => {
      const v = (r[j] ?? '').trim();
      if (v === '' || !CSV_COLUMNS.includes(h)) return;
      card[h] = h === 'quantity' && /^\d+$/.test(v) ? Number(v) : v;
    });
    if (r.length > head.length) errors.push(`CSV row ${idx + 2}: ${r.length} cells but the header has ${head.length}; quote cells that hold commas`);
    cards.push(card);
  });
  return { cards, errors };
}
