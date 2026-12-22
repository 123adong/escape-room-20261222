# The Clockmaker's Last Hour

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Rank](https://make.fun/badge/best-escape-room-game-20261221-1600/123adong/escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![Reward](https://make.fun/badge/best-escape-room-game-20261221-1600/123adong/escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete, original escape-room game in a single frame: one moonlit
clockmaker's workshop, three locks in a chain, and a clue hiding in plain
sight on the wall. Pure HTML/canvas/JavaScript — no libraries, no image or
audio files, no network requests. Open it offline in a desktop browser and
play with mouse and keyboard.

## The room

Midnight. The old clockmaker E. Wren has locked you in his workshop — a
keypad safe, a cabinet of three rings, and one rusted iron door — and
promised you would be out by dawn. Everything you need is in this one room:
a bookshelf, a workbench, a desk, a vent grille, four stopped pocket
watches, and Mainspring, the cat, asleep on the rug.

## The three locks

1. **Lock I — the keypad safe.** Four pocket watches hang on the wall,
   stopped at four different hours. Read the short hands, left to right:
   that is the code, hiding in plain sight. Inside are a brass winding key
   and Wren's note.
2. **Lock II — the cabinet of three rings.** Wind it with the brass key,
   fit the spare gear hidden in the vent (you will need the screwdriver
   from the toolbox), then set the three symbol rings — moon, star, gear,
   key, bell, sun — in the order the note names, and pull the lever. The
   iron door key hangs inside.
3. **Lock III — the iron door.** The keyhole is rusted solid; oil it with
   the can from the desk drawer, then turn the iron key and walk into dawn.

Each lock you open draws back one of the three bolts on the door, and the
checklist at the top of the screen tracks your progress.

## How to play

- **Click** to search the room; hovering names what you can touch, and
  close-ups open for the keypad, the rings, the watches and the note.
- **Satchel** (bottom bar): found items collect there. Click an item to
  examine it, then click where it belongs to use it. (Most things also
  work by simply clicking the right place while carrying the right tool.)
- **Hints**: the 💡 button (or `?`) spends a hint pointed at your next step.
- **Keyboard**: `H` help · `M` mute · `R` restart · `Esc` step back / pause ·
  `1`–`6` pick a satchel item · digits type on the keypad ·
  `←`/`→` choose a hotspot, `Enter` touches it.
- **Difficulty**: Story (6 hints, watch hours labelled), Classic (3 hints),
  Expert (1 hint) — switch on the title screen.
- **Replay**: every room number re-rolls the safe code and the ring order,
  so a different room is a genuinely different escape. Your best time is
  remembered, and the win screen ranks your escape from *Out, Eventually*
  to *Grand Clockmaker*.

## What's inside

- One richly painted room in a single 1280×720 frame: moonlit arched
  window, damask wallpaper, bookshelf with hourglass and globe, regulator
  clock with a swinging pendulum, turning gears, candle and green-shaded
  lamp with flickering light, dust motes, and a sleeping cat.
- Animated safe, cabinet and door; particle bursts on every lock;
  synthesized WebAudio sound (keypad beeps, ring clicks, rust, dawn birds
  are implied) with a mute toggle. No audio files.
- Timer, click counter, hint budget, objective checklist, message log,
  pause, restart, help overlay, and a dawn win screen with rank and stats.

## Run it

Static files only — open `game/index.html` in a desktop browser, or serve
the folder:

```sh
node serve.ts          # then open the printed address
node main.ts           # hand in: copies game/ + screenshots/ to /output
                       # (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
```

MIT licensed. An original work: story, art, code and sound made for this
bounty.
