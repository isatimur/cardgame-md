# cardgame-md

[![CI](https://github.com/isatimur/cardgame-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/cardgame-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/cardgame-md)](https://github.com/isatimur/cardgame-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-1f4d3f)](https://isatimur.github.io/cardgame-md/)

Describe your card game, get a print-and-play deck with backs, rules and a box to fold.

![Three cards from Hedgerow Keepers in the parchment theme: engraved titles, wax-seal costs and plant art](site/shots/fan-parchment.png)

cardgame-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/cardgame-md/

## What it does

- Turns your game into a small JSON file (and an optional CSV for big decks).
- Prints card sheets with cut marks: poker (63 × 88 mm, 9 per page), tarot or mini, on A4 or US Letter.
- Lines the backs up for two-sided printing, long edge or short edge: the back of each card lands behind it.
- Makes a folded A5 rules booklet, a tuck box sized to your deck, and a play table that deals a shuffled hand.
- Checks the deck: card count, duplicate titles, and text that will not fit.
- Ships five themes. Escapes all text. Works right to left for Arabic and Hebrew.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/cardgame-md
/plugin install cardgame-md@cardgame-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/cardgame-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/cardgame-md render game.json --out-dir print/
```

## Ask your agent

> I'm making a co-op garden card game. Plants cost water and bloom for points, weather cards hit every round. Make me a print-and-play deck.

The skill will:

1. Ask for the cards, types and rules it does not have yet.
2. Write a JSON file next to your notes.
3. Validate it: card count, duplicates, text that will not fit.
4. Show your cards in three themes, so you can pick one.
5. Render the cards, the booklet, the box and the play table.

The skill only makes original games. It never invents rules or numbers you did not give.

## Themes

| | |
| --- | --- |
| ![Parchment theme: vellum cards with engraved titles](site/shots/fan-parchment.png) **parchment**: fantasy almanac | ![Neon theme: glowing frames on deep navy](site/shots/fan-neon.png) **neon**: starship console |
| ![Abstract theme: colour blocks and wide letters](site/shots/fan-abstract.png) **abstract**: gallery print | ![Bright theme: sticker cards with sunburst art](site/shots/fan-bright.png) **bright**: kids' sticker sheet |
| ![Noir theme: typewriter text and venetian-blind art](site/shots/fan-noir.png) **noir**: case file | |

More in [skills/cardgame-md/references/themes.md](skills/cardgame-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/cardgame-md.mjs <command>`. Without a clone, use `npx github:isatimur/cardgame-md <command>`.

```text
cardgame-md validate <game.json> [--csv cards.csv]
cardgame-md render   <game.json> [--theme <id>] [--size poker|tarot|mini] [--paper a4|letter]
                     [--duplex long|short] [--only cards,rules,box,table] [--out-dir print/]
cardgame-md preview  <game.json> [--themes a,b,c] [--out previews.html]
cardgame-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
cardgame-md themes   [--icons]
```

The input format is in [skills/cardgame-md/references/schema.md](skills/cardgame-md/references/schema.md) and [schema/cardgame-md.schema.json](schema/cardgame-md.schema.json). The box formula is in [skills/cardgame-md/references/box.md](skills/cardgame-md/references/box.md). The five games in [examples/](examples/) are fictional, and one is in Portuguese.

## Develop

```bash
npm test             # engine, layout, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right page count (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
