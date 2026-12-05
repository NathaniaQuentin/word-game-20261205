[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/NathaniaQuentin/word-game-20261205/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/NathaniaQuentin/word-game-20261205/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Tailspin — a two-letter word relay

Every word hands its **last two letters** to the next. Keep the spin going.

DRAGON ends in **ON**, so your word must start with **ON** — ONION, ONCE, ONLY.
ONION ends in **ON** again, so ONSET follows. ONSET ends in **ET**, so ETERNAL.
Each word is a baton pass, and the tail pair is lit up on every tile so you
always see what the next word has to pick up.

## How to play

- **One rule:** your word must start with the last two letters of the word
  before it, be in the wordbook (1,065 common words), and not be already in
  your chain.
- **Score:** 2 points per letter. A streak pays +2 more each time. A word off
  a rare pair — one that opens only a few words — pays a bonus (+3, or +6 for
  the rarest pairs).
- **The run:** 25 seconds per word, 3 lives, 10 words to finish. A hint fills
  the input with a legal word for 5 points (3 per run). If a tail ever spins
  dry, the game deals a fresh start word instead of stranding you.

## Play it

Serve `game/` with any static HTTP server and open `index.html` — no install,
no network. For example:

```
npx serve game
```

or

```
python3 -m http.server --directory game 8080
```

## Files

- `game/index.html` — the page shell
- `game/styles.css` — the paper-and-ink look
- `game/src/main.js` — boot, the clock, and the screenshot demo states
- `game/src/render.js` — the start, play, and end screens
- `game/src/run.js` — one run: chain, score, lives, clock, hints
- `game/src/rules.js` — what counts as a legal word, and what it scores
- `game/src/words.js` — the wordbook (1,063 words) and its pair lookups
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `vendor/makefun-game.ts` — the dossier house's library, unchanged from the kit

## Screenshots

`shots.json` takes them from the demo states: `?shot=start`, `?shot=play`,
and `?shot=end`, each with `&seed=1` for the fixed start word DRAGON.
