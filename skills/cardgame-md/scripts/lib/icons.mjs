// The icon set. Every icon is drawn for this project on a 24 x 24 grid with
// round strokes in currentColor. No emoji, no fonts, no outside art.
// Use an icon on a card with "icon": "<name>", in art as { "shape": "icon" },
// or inline in rules text as [name].

export const ICONS = {
  // Garden and weather
  sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 14.5c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>',
  leaf: '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l9-9"/>',
  flower: '<circle cx="12" cy="9" r="2.3"/><path d="M12 6.7c-2.6-4 2.6-4 0 0M14.2 8.3c3.6-3 5.2 2 0 1.4M13.4 10.9c4.4 1.6 1.2 5.8-.8 1.9M10.6 10.9c-4.4 1.6-1.2 5.8.8 1.9M9.8 8.3c-3.6-3-5.2 2 0 1.4"/><path d="M12 11.3V21M12 17.5c1.6-2.2 3.6-2.6 5.5-2.2"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  drop: '<path d="M12 3c3.5 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.5 6-11z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.4 2.7"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.5 1.6A3.3 3.3 0 0 0 7 18.5z"/>',
  snowflake: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.6 4l2.4 2 2.4-2M9.6 20l2.4-2 2.4 2"/>',
  mushroom: '<path d="M3.5 12a8.5 7 0 0 1 17 0z"/><path d="M9.5 12v6a2.5 2.5 0 0 0 5 0v-6"/><circle cx="9" cy="8.5" r="1"/><circle cx="14.5" cy="7.5" r="1.2"/>',
  tree: '<path d="M12 2.8l6 8h-3l4 5.2H5l4-5.2H6z"/><path d="M12 16v5.2"/>',
  bee: '<ellipse cx="12" cy="14" rx="4.2" ry="5.5"/><path d="M8 12.5h8M8 15.8h8M12 8.5V6.8"/><path d="M11 8.6C8 3.5 3.5 6 6.5 9.5c1.3 1.2 3 1 4.5-.9zM13 8.6c3-5.1 7.5-2.6 4.5.9-1.3 1.2-3 1-4.5-.9z"/>',
  snail: '<path d="M3 19h15c2 0 3-1.5 3-3.5"/><circle cx="12" cy="13" r="5.5"/><path d="M12 13a2.5 2.5 0 1 0 2.5-2.5"/><path d="M18 15.5l1.5-5M20.5 16l2-4"/>',
  // Space and trade
  rocket: '<path d="M12 2.5c3 2.5 4.5 6 4.5 10l-2 3h-5l-2-3c0-4 1.5-7.5 4.5-10z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M7.5 12.5l-3 4 3.5-.5M16.5 12.5l3 4-3.5-.5M10.5 18.5l1.5 3 1.5-3"/>',
  planet: '<circle cx="12" cy="12" r="5.2"/><path d="M7.2 14.4C3.3 16.9 2 19 3 20c1.5 1.5 7.5-1.3 12.8-6.6S22.5 4.5 21 3c-1-1-3.1.3-5.6 4.2"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
  crate: '<rect x="4" y="6" width="16" height="13" rx="1"/><path d="M4 10h16M9 6v4M15 6v4M8 14h3"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.6"/><path d="M12 9.2v5.6"/>',
  gear: '<path d="M10.3 2.5h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.6.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6-2.6-.5v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7z"/><circle cx="12" cy="12" r="3.2"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  signal: '<circle cx="6" cy="18" r="1.6"/><path d="M5 11.5a7.5 7.5 0 0 1 7.5 7.5M5 6a13 13 0 0 1 13 13"/>',
  comet: '<circle cx="16" cy="8" r="3.5"/><path d="M13.5 10.5L3 21M12.5 7.5L6 11M16.5 11.5L13 18"/>',
  orbit: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-30 12 12)"/><circle cx="19.5" cy="7.6" r="1.2"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/>',
  // Mystery
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  key: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12h9.5M18 12v3M21 12v2.5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
  magnifier: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  footprint: '<path d="M8.6 3.5c2 0 3 2.3 3 4.8s-1 4.2-3 4.2-3-1.7-3-4.2 1-4.8 3-4.8zM7 14.4h3.4M15.4 9.5c2 0 3 2.3 3 4.8s-1 4.2-3 4.2-3-1.7-3-4.2 1-4.8 3-4.8zM13.8 20.4h3.4"/>',
  hat: '<path d="M2.5 16.3c3.5 2 15.5 2 19 0"/><path d="M6 16.2c0-3 .8-8.2 2.5-9.2 1 .8 2.2 1.1 3.5 1.1s2.5-.3 3.5-1.1c1.7 1 2.5 6.2 2.5 9.2"/><path d="M6.3 13.4c3.6 1 7.8 1 11.4 0"/>',
  candle: '<rect x="9" y="10" width="6" height="11" rx="1"/><path d="M12 10V8"/><path d="M12 2.5c1.8 2 1.8 3.5 0 5-1.8-1.5-1.8-3 0-5z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  letter: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3.5 6.5l8.5 7 8.5-7"/>',
  hourglass: '<path d="M6.5 3h11M6.5 21h11M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  door: '<path d="M6 21V3.5h12V21M3.5 21h17"/><circle cx="15" cy="12.5" r=".9"/>',
  // Words and play
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 6.5v13"/>',
  quill: '<path d="M20 3.5C11 4.5 6.5 10 5.5 17.5L5 21"/><path d="M20 3.5c-.8 6.5-5 10.6-12.6 12.6M10.5 10.5h4.5"/>',
  bubble: '<path d="M4 5.5h16v10.5h-9l-4.5 4v-4H4z"/><path d="M8 10.8h8"/>',
  heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
  crown: '<path d="M4 18h16l1-10-5 4-4-6-4 6-5-4z"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6"/><circle cx="16.5" cy="9" r="2.4"/><path d="M16 14.2c2.8.2 4.5 2.4 4.5 5.3"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/>',
  // Sea
  fish: '<path d="M3 12c3-4.5 9.5-6 14 0-4.5 6-11 4.5-14 0z"/><path d="M17 12l4-3.5v7z"/><circle cx="7.8" cy="11.2" r=".8"/>',
  shell: '<path d="M12 20L4 10.5a9 7 0 0 1 16 0z"/><path d="M12 20L8 6.8M12 20V5.5M12 20l4-13.2"/>',
  wave: '<path d="M2.5 9c2.5-2 4-2 6.5 0s4 2 6.5 0 4-2 6.5 0M2.5 15c2.5-2 4-2 6.5 0s4 2 6.5 0 4-2 6.5 0"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7.5 11h9M4.5 14a7.5 7.5 0 0 0 15 0"/>',
  boat: '<path d="M3 15h18l-3 5H6z"/><path d="M12 15V3l6 9h-6"/>',
  whale: '<path d="M2.5 12.5c0 4.2 3.8 6.5 9.5 6.5 5.2 0 8.4-3.1 9.5-7.5l-2.8 1.1C17.6 9.3 14 7.2 10 7.2c-4.3 0-7.5 2.2-7.5 5.3z"/><circle cx="7" cy="12.2" r=".8"/><path d="M11 7.2c0-2 1-3.5 2.5-4M11 7.2c0-2-1-3.5-2.5-4"/>',
  octopus: '<path d="M6.5 13a5.5 6.5 0 0 1 11 0z"/><path d="M6.5 13c-1 3-2.5 4.5-4 5M9 13.5c0 3.5-1 5.5-2.5 7M12 13.5V21M15 13.5c0 3.5 1 5.5 2.5 7M17.5 13c1 3 2.5 4.5 4 5"/><circle cx="10" cy="9.5" r=".8"/><circle cx="14" cy="9.5" r=".8"/>',
  crab: '<ellipse cx="12" cy="14" rx="6" ry="4"/><path d="M6.5 12.5L3.5 9l1-4M3.5 9L7 6.5M17.5 12.5l3-3.5-1-4M20.5 9L17 6.5M7 17l-2.5 3M17 17l2.5 3M9.5 18l-1 2.5M14.5 18l1 2.5"/>',
  turtle: '<path d="M3.5 15.5a7.5 6.5 0 0 1 15 0z"/><path d="M8.2 15.5l1.3-5.6M13.8 15.5l-1.3-5.6M4.9 12.2h12.2"/><circle cx="20.3" cy="13.6" r="1.9"/><path d="M6.5 15.5l-1 3M15.5 15.5l1 3M3.5 15.5L2 16.6"/>',
  // Plain shapes (also suits)
  circle: '<circle cx="12" cy="12" r="8"/>',
  square: '<rect x="4.5" y="4.5" width="15" height="15" rx="1"/>',
  triangle: '<path d="M12 3.8L20.5 19H3.5z"/>',
  diamond: '<path d="M12 3l8 9-8 9-8-9z"/>',
  hexagon: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/>',
  spiral: '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 0 1 10.5 10.5 4.5 4.5 0 0 1 15 6a6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 10.5"/>',
};

export const ICON_NAMES = Object.keys(ICONS);

// Mark closed shapes with class "f" so a theme can tint them in card art.
const FILLED = Object.fromEntries(
  Object.entries(ICONS).map(([k, body]) => [
    k,
    body.replace(/<(path|circle|ellipse|rect)\b([^>]*)\/>/g, (m, tag, attrs) =>
      tag !== 'path' || /[zZ]\s*"/.test(attrs) ? `<${tag} class="f"${attrs}/>` : m),
  ]),
);

/** One icon as inline SVG. Unknown names return an empty string; validation reports them. */
export function icon(name, cls = 'ico') {
  if (!Object.hasOwn(ICONS, name)) return '';
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${FILLED[name]}</svg>`;
}
