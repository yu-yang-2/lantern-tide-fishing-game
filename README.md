# lantern-tide-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yu-yang-2/lantern-tide-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yu-yang-2/lantern-tide-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Lantern Tide is a cozy browser fishing game: charge a cast from a lantern-lit pier into the Shallows, the Deep Water or the Lantern Deep, watch the bobber, set the hook on the plunge — in the first blink for a PERFECT HOOK bonus — then feather the reel to keep line tension in the green while the fish surges and leaps. Fifteen original species (whiskered catfish, a lure-carrying Golden Lanternfish, an armoured Midnight Sturgeon…) hide across three spots — Lantern Dock at dawn, Reed Marsh at midday and Moonlit Cove under the aurora at night — with a field logbook, day quests, combo-streak bonuses, a tackle shop (rod, line, bait and lantern upgrades) and fully synthesised WebAudio sound. No dependencies, no network requests: plain static files under `game/`, played with keyboard and mouse.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

Hold Space or the mouse to charge a cast and release to throw; press again the instant the bobber plunges; hold and release to reel while keeping tension in the green zone. Keys: 1/2/3 change spot, L logbook, B shop, H help, M mute, P pause, R reset the day.

To produce the competition hand-in (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=kh5cb1av&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

<!-- push channel verified 2026-12-17 -->
