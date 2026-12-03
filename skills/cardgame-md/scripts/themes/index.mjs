// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.
// A theme has id, label, mood, fonts, css (every rule scoped to .theme-<id>)
// and back(game), which returns the inner HTML of a card back.

import parchment from './parchment.mjs';
import neon from './neon.mjs';
import abstract from './abstract.mjs';
import bright from './bright.mjs';
import noir from './noir.mjs';

export const THEMES = Object.fromEntries([parchment, neon, abstract, bright, noir].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'parchment';
