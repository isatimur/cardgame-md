# Game JSON

One game is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

## The game

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `name` | yes | text | 40 | The game's name. It goes on every back, the box and the booklet. |
| `types` | yes | list | 12 | The card types. See below. |
| `cards` | yes, or `cardsCsv` | list | 400 cards | The cards. See below. |
| `cardsCsv` | no | file name | | A CSV file next to the JSON with more cards. |
| `tagline` | no | text | 120 | One sentence for the cover and the box. |
| `designer` | no | text | 60 | Printed on the back cover. |
| `players`, `age`, `time` | no | text | 16, 8, 20 | Such as `"2–4"`, `"10+"`, `"30 min"`. |
| `keywords` | no | list of words | 40 | Highlighted wherever they appear in rules text. |
| `suits` | no | list | 12 | Suits: `id`, `label`, `colour`, `icon`. A card's suit colour wins over its type colour. |
| `rules` | no | text | 16000 | The rules booklet. See below. |
| `theme` | no | `parchment`, `neon`, `abstract`, `bright`, `noir` | | Default `parchment`. See [themes.md](themes.md). |
| `size` | no | `poker`, `tarot`, `mini` | | 63 × 88, 70 × 120 or 44 × 63 mm. Default `poker`. |
| `paper` | no | `a4`, `letter` | | Default `a4`. |
| `duplex` | no | `long`, `short` | | The edge the printer flips on. Default `long`. |
| `box` | no | `{ "thickness": 0.32 }` | 0.1 to 1.5 | One card's thickness in mm, for the tuck box. |
| `table` | no | `{ "hand": 5 }` | 1 to 12 | Cards to deal on the play table. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa`, `ur` read right to left. |

Any other field is an error.

## A card type

| Field | What it holds |
| --- | --- |
| `id` | Lower-case letters, digits and dashes. Cards name it in `type`. |
| `label` | The name printed on the card, such as "Action". 24 characters. |
| `colour` | A hex colour such as `"#3f6b3a"`. |
| `icon` | The default art for its cards. One of the icon names below. |
| `costLabel`, `valueLabel` | Small labels under the cost and the value, such as "water" or "points". 12 characters. |
| `show` | Which parts the type's cards show: `cost`, `value`, `art`, `type`, `rules`, `flavour`, `foot`. Default: all. The title always shows. |
| `titleArt` | `true` draws the card title large as the art. For letter or number cards. |

## A card

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 40 | Unique in the deck. For copies, use `quantity`. |
| `type` | yes | | A type `id`. |
| `cost`, `value` | no | 4 | A number or short text. |
| `suit` | no | | A suit `id`. |
| `icon` | no | | The art. Falls back to the suit's icon, then the type's. |
| `art` | no | 24 shapes | Shapes on a 100 × 70 canvas instead of the icon. See below. |
| `rules` | no | 420 | The card's rules text. |
| `flavour` | no | 200 | A line in italics under the rules. |
| `quantity` | no | 1 to 99 | Copies of this card. Default 1. |

### Rules text on cards

`**bold**`, `*italic*`, `[icon]` for an inline icon (such as `[drop]`), and every word in `keywords` is highlighted. A line break stays a line break. HTML shows as text; it never runs.

### Art shapes

Each shape is an object with `"shape"` and its numbers. The canvas is 100 wide and 70 tall.

| Shape | Numbers |
| --- | --- |
| `circle` | `x`, `y`, `r` |
| `ellipse` | `x`, `y`, `rx`, `ry` |
| `rect` | `x`, `y` (centre), `w`, `h`, `r` (corner) |
| `triangle` | `x`, `y`, `size` |
| `star` | `x`, `y`, `r`, `points` (3 to 12) |
| `line` | `x`, `y`, `x2`, `y2`, `width` |
| `icon` | `x`, `y`, `size`, `name` |

Every shape takes `fill`, `stroke`, `opacity` (0 to 1) and `rotate` (degrees). Colours are a hex colour, `none`, or a theme colour: `card`, `ink`, `paper`, `accent`, `soft`.

### Icons

sprout, leaf, flower, sun, drop, cloud, snowflake, mushroom, tree, bee, snail, rocket, planet, star, moon, crate, coin, gear, bolt, signal, comet, orbit, shield, eye, key, lock, magnifier, footprint, hat, candle, clock, letter, hourglass, bell, door, book, quill, bubble, heart, crown, people, dice, fish, shell, wave, anchor, boat, whale, octopus, crab, turtle, circle, square, triangle, diamond, hexagon, spiral.

`node "ENGINE" themes --icons` lists them too.

## Cards from CSV

Set `"cardsCsv": "cards.csv"`, or pass `--csv cards.csv`. The first row names the columns:

```csv
title,type,suit,value,quantity,rules
A,letter,indigo,1,4,
Knot,loom,,,2,"**Knot**: join two of your words."
```

Columns: `title`, `type`, `cost`, `value`, `suit`, `icon`, `rules`, `flavour` (or `flavor`), `quantity`. Quote a cell that holds a comma. CSV rows come after the cards in the JSON. Errors name the CSV row.

## The rules booklet

The `rules` text becomes the booklet, after a cover and a "What is in the deck" table the engine builds from your cards.

- `# Heading` starts a section; `## Heading` a sub-section.
- Lines that start with `- ` make a list; `1. ` a numbered list.
- Lines that start with `> ` make a tip box.
- A blank line starts a new paragraph.
- `**bold**`, `*italic*`, `[icon]` and keywords work as on cards.

## Validation

`validate` checks every field, then:

- counts the cards, in total and per type;
- reports duplicate titles (two cards with the same title are an error; use `quantity`);
- estimates whether each card's text fits. A card whose text cannot fit even at 6 pt is an error. Text that must shrink is a warning. The rendered sheet measures the real text, shrinks it, never below 6 pt, and marks any card that still overflows with "Text too long".
