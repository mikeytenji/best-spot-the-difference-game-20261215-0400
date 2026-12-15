# The Glasshouse Twins

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mikeytenji/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mikeytenji/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Six bright conservatory scenes - Morning Glasshouse, Fern Library,
Butterfly Dome, Clockwork Orangery, Rain Conservatory and Sunset
Aviary - each drawn twice as near-identical twin panels with **8 planted
differences per scene, 48 in total**: objects vanish, change colour,
move, grow, flip, lose their shadow, change pattern or change count,
and the backdrop itself shifts (clouds, sun rays, bunting, vines,
tinted panes, floor tiles).

## How to play

- **Click / tap** a difference on either twin. Found differences get a
  bright ring on both panels; the giant counter tracks how many remain.
- **Hold SPACE** for blink-compare: the right twin flashes over the
  left so changes pop out.
- **Twin loupe**: a magnifying circle follows your mouse on *both*
  panels at once.
- **H** spends a hint (pulsing ring, costs 10 seconds and 150 points).
- **Arrow keys / WASD + ENTER** play fully by keyboard; **P** pauses,
  **R** restarts the scene, **M** mutes, **1-6** jump to unlocked scenes.
- Wrong clicks cost 5 seconds and crack the glass. Fast consecutive
  finds build a combo chain worth more points and a higher chime.
- Clear a scene for a time bonus and unlock the next; finish all six
  for an S/A/B/C/D grade with per-scene statistics.

Everything is original code: canvas vector illustration, procedural
WebAudio sound, no external assets and no network requests. The game
is the static site in `game/`; `main.ts` copies it plus `screenshots/`
to the output directory and writes the make.fun `dossier.json`.
