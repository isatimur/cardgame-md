# Contributing

Thanks for helping. Bug reports, theme ideas and small fixes are all welcome.
For a big change, open an issue first so we can agree on the plan.

## Set up

You need Node 20 or newer. There is nothing to install.

```bash
git clone https://github.com/isatimur/cardgame-md.git
cd cardgame-md
npm test
```

The engine has no runtime dependencies. Keep it that way.

## Where things live

- `skills/cardgame-md/`: the skill. `SKILL.md`, `references/`, `schema.json` and the engine in `scripts/`. This folder is all that `npx skills add` copies, so the engine must work from here alone.
- `cli/cardgame-md.mjs`: a thin wrapper for `npx github:isatimur/cardgame-md`. Do not add a top-level `bin/` or `themes/` folder; they break plugin install.
- `schema/cardgame-md.schema.json`: the public schema. `skills/cardgame-md/schema.json` is a copy, and a test keeps them equal.
- `scripts/`: repo tools (site, shots, og image, print check, repo check). They are not shipped to npm.

## Run the checks

```bash
npm test             # unit tests
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # cards, booklets and boxes print to the right page count
```

`print-check`, `site`, `og` and `shots` need Playwright. The scripts look for it in this order:
the `PLAYWRIGHT_PATH` environment variable, a local `playwright` install, then the global install of your Node.

```bash
npm install --no-save playwright && npx playwright install chromium
```

## Add a theme

1. Copy a theme in `skills/cardgame-md/scripts/themes/` to `<id>.mjs`.
2. Set `id`, `label`, `mood` and `fonts`, write `back(game)` for the card back, and write the CSS for the card faces, the booklet pages and the box panels. Scope every selector to `.theme-<id>`.
3. Register it in `themes/index.mjs`.
4. Add the id to the `theme` enum in `schema/cardgame-md.schema.json`, then copy that file to `skills/cardgame-md/schema.json`.
5. Add a row to `skills/cardgame-md/references/themes.md`.
6. Run `npm test`, `npm run print-check` and `npm run site`. Look at the shots.

The tests render every theme, so a new theme gets the XSS checks for free.

## Add an icon

Draw it on a 24 × 24 grid with round strokes, add it to `scripts/lib/icons.mjs`, and add its name to the `icon` enum in both schema files. Draw every icon yourself; do not copy icons from a set or a game.

## Examples

Examples are original, fictional games. Do not add a published game, its names or its art.

## Pull requests

- Keep each pull request to one change, squashed to one commit.
- Add or update a test for any change to the engine.
- Write docs in short, plain sentences.
- Add a line to `CHANGELOG.md` under **Unreleased**.
