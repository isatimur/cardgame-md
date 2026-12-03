# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `cardgame-md` for Claude Code, Cursor, Codex and other agents. The skill collects the game, writes a JSON file, validates it, shows three themes and renders the kit. It makes original games only.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Card sheets with cut marks in poker (63 × 88 mm, 9 per page), tarot and mini sizes, on A4 and US Letter, with backs imposed for two-sided printing on the long or the short edge.
- A rules booklet from markdown-like text: a cover, a deck contents table, the rules, folded to A5 or Half Letter and imposed for saddle stitching.
- A tuck box net sized to the deck: depth = card count × card thickness + 2 mm, rounded up to 0.5 mm.
- A play table page that shuffles the deck and deals a hand, with a seed for repeatable shuffles.
- Cards from JSON or CSV. Card types with their own parts, suits, keyword highlighting, inline icons, a drawn icon set and shape art.
- Validation of the total card count, duplicate titles and text that cannot fit. The rendered sheet shrinks long text, never below 6 pt, and flags any card that still overflows.
- Five themes: `parchment`, `neon`, `abstract`, `bright` and `noir`.
- Five fictional example games, one in Portuguese and one with its cards in CSV.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/cardgame-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/cardgame-md/releases/tag/v0.1.0
