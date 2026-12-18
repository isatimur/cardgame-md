---
name: cardgame-md
description: Turn a described card game into a print-and-play kit - card sheets with cut marks and matching backs for two-sided printing (poker, tarot or mini size, A4 or US Letter), a folded A5 rules booklet, a tuck box net sized to the deck, and a web play table that deals a shuffled hand. Use when the user wants to prototype, playtest or print their own card game, make a deck of custom cards, or turn game rules into printable cards.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/cardgame-md/
  repository: https://github.com/isatimur/cardgame-md
---

# cardgame-md

Turn the user's card game into one JSON file, then into four HTML files: card sheets with backs, a rules booklet, a tuck box and a play table. The user opens them, prints them, or saves them as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/cardgame-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/cardgame-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/cardgame-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/cardgame-md.mjs`.

## Rules

- **Original designs only.** Do not recreate an existing published game, its cards, its characters, its names or its art. If the user asks for one, say so and offer to help them design their own game instead. Icons come from the engine's own set; art is simple shapes.
- **Keep the user's game.** Use their names, numbers and rules. Fix spelling and tidy wording. Do not invent mechanics, card counts or balance numbers they did not give; ask.
- **Keep the user's files.** Do not overwrite or delete their notes, JSON or CSV.
- Write the cards in the user's language and set `lang`. Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the game

Ask in one message for what you do not have yet:

- the name, players, age and play time;
- the card types (for example Action, Resource, Event) and what each type shows: cost, value, art, rules text, flavour text;
- the cards: title, type, numbers, rules text, and how many copies of each;
- the rules of play, in a few short sections.

For a big deck (a letter deck, a numbered deck), offer a CSV file: one row per card. Ask for the card size only if the user cares (default poker, 63 × 88 mm), and the paper (A4 or US Letter).

If the user says "no questions", take the defaults: theme `parchment`, size `poker`, paper `a4`, duplex `long`. Say which defaults you took.

### 2. Write the JSON

Write `<game>.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "name": "Hedgerow Keepers",
  "players": "1–4", "age": "10+", "time": "30 min",
  "keywords": ["Bloom", "Tend"],
  "types": [
    { "id": "plant", "label": "Plant", "colour": "#3f6b3a", "icon": "sprout", "costLabel": "water" }
  ],
  "cards": [
    { "title": "Moon Daisy", "type": "plant", "cost": 1, "value": 2, "quantity": 4,
      "rules": "**Tend**: add one [drop].", "flavour": "It never asks for much." }
  ],
  "rules": "# Set up\n1. Shuffle the deck.\n2. Deal four cards each."
}
```

In card rules: `**bold**`, `*italic*`, `[drop]` for an icon, and every word in `keywords` is highlighted. In the booklet rules: `# heading`, `## sub-heading`, `- list`, `1. list`, `> tip`.

### 3. Validate

```bash
node "ENGINE" validate game.json
```

Fix every error and run it again. It reports the total card count, the count per type, the sheets to print and the box size. It flags duplicate titles and any card whose text will not fit even at 6 pt. Read the warnings too.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview game.json --out game-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render game.json --theme parchment --out-dir print/
```

This writes `game-cards.html`, `game-rules.html`, `game-box.html` and `game-table.html`. Open the table first so the user can deal a hand and playtest on screen. Then the cards.

How to print, to tell the user:

- **Cards**: two-sided, flip on the long edge (or the edge set with `--duplex`), margins none, scale 100%, background graphics on. Cut on the marks.
- **Rules**: two-sided on landscape paper, flip on the short edge. Fold the stack and staple on the fold.
- **Box**: one-sided on card stock. Cut solid lines, fold dashed lines, glue the hatched flaps. The box size and its formula are in [references/box.md](references/box.md).

`node "ENGINE" pdf print/game-cards.html` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser.

## Report back

Tell the user the output paths, the theme, the size and paper, the card count, and any warnings. Keep it short.

## Troubleshooting

- **A card shows "Text too long".** Its text did not fit even at 6 pt. Cut the text, or use `--size tarot`.
- **Backs do not line up.** Print a test sheet. If backs land upside down or on the wrong card, switch `--duplex long` and `--duplex short`.
- **The box is too tight.** Sleeved cards are thicker: set `"box": { "thickness": 0.6 }`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts.

## Related skills

When the job grows past cardgame-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/cardgame-md.

- `papercraft-md`, when the deck needs a custom box: `/plugin install papercraft-md@artifacts`
- `gameboard-md`, when the game also needs a board: `/plugin install gameboard-md@artifacts`
- `scoresheet-md`, when players keep score on paper: `/plugin install scoresheet-md@artifacts`

From other collections:

- `codex-gpt-image-2-5-flare` from MengTo/Skills, when the cards need illustrated artwork: `npx skills add MengTo/Skills --skill codex-gpt-image-2-5-flare`
