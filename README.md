[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/emberfall-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/emberfall-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# EMBERFALL TACTICS

[![make.fun](https://img.shields.io/badge/make.fun-best--turn--based--tactics--game--20261213--1600-e25822)](https://make.fun/competitions/best-turn-based-tactics-game-20261213-1600)
[![repo](https://img.shields.io/badge/repo-emberfall--tactics-333333)](https://github.com/kimikuman12/emberfall-tactics)

**The battlefield burns: fire spreads one tile each turn, so positioning is a countdown.**

A turn-based tactics game where the map itself is the clock. Burning tiles ignite their
neighbours every turn and scorch any unit standing in them, so every formation has an
expiry date — advance, flank, or weaponize the fireline against the enemy.

## Breadth

- **6 modes** — Ember Campaign, Skirmish, Boss Rush, Ironman, Puzzle Trials, Endless Ash
- **64 campaign maps** across 8 biomes, generated from 8 authored templates
- **48 unit forms** — knight / archer / mage / beast, 12 tiers each, all drawn as distinct sprites
- **24 abilities**, **12 bosses**

## Play

Open `game/index.html` in a browser (single file, no network, no assets).
Click a hero — blue tiles are move range, red tiles are strike range — click a foe to
attack, then **End Turn**: the enemy AI moves and strikes, and the fire spreads.
Keys `1`–`4` switch Battle / Campaign / Modes / Roster.

## Build / verify

```
node main.ts   # copies game/ + screenshots/ to $MAKEFUN_OUTPUT_DIR (or out/), writes dossier.txt,
               # and verifies breadth counts by executing the game data
```

Screenshots in `screenshots/` are real renders of the game's own canvas drawing code
(recording-context shim in `tools/shot.mjs`, rasterized by `tools/raster.py`).

MIT licensed.
