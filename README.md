# Ember Clash — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/mrfinch21/best-two-player-fighting-game-20261129-1200-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/mrfinch21/best-two-player-fighting-game-20261129-1200-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash** — Kira, the Ember Fist, versus Bram, the Stone Guard, on a sunset dojo bridge. A complete two-player fighting game in plain static files: two fighters on one screen, health bars, a 60-second timer, best-of-3 rounds, and a round that ends with a winner.

Moves with distinct reach and recovery: a fast short punch, a slower long kick, a meter-powered special projectile (fireball for Kira, hurled rock for Bram), a block that takes chip damage, jumps, and knockback. Hits freeze the action for a frame (hit-stop), sparks fly, the screen shakes, and a K.O. banner ends the round. Synthesized WebAudio sounds, no audio files. Original art, names and sounds — nothing copied from a commercial game.

## Controls

- **P1:** A/D move · W jump · S block · F punch · G kick · H special
- **P2:** ←/→ move · ↑ jump · ↓ block · , punch · . kick · / special
- **Mouse:** click FIGHT to start, REMATCH to play again.

## Run it

Serve `game/` with any static server and open `game/index.html`, or:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The program copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`. Screenshots are real renders of the game's own code in a headless browser: title, mid-fight, special clash, and K.O.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yppeq605&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
