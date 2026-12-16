# The Glasshouse Twins

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mikeytenji/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mikeytenji/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

**Fourteen conservatory scenes, 112 planted differences** - Morning
Glasshouse, Fern Library, Butterfly Dome, Clockwork Orangery, Rain
Conservatory, Sunset Aviary, Moonlit Fernery, Coral Aquarium House,
Autumn Harvest Hall, Snow Globe Conservatory, Desert Cactus Dome,
Firefly Night Garden, Crystal Cave and Candy Greenhouse. Each scene is drawn twice as near-identical twin
panels with **8 differences**: objects vanish, change colour, move,
grow, flip, lose their shadow, change pattern or change count, and the
backdrop itself shifts (clouds, sun rays, bunting, vines, tinted panes,
floor tiles). Every scene has its own palette, weather and props -
lanterns and a crescent moon, coral, seahorses, reef fish and glowing
jellyfish, pumpkins, a snowman and pines, cacti on dunes, firefly jars,
faceted glowing crystals and swirled lollipops - all original canvas
vector illustration with a far dome silhouette layer, god-ray light
shafts, layered foreground leaves, glass shine and sparkle.

## How to play

- **Click / tap** a difference on either twin. Found differences get a
  bright ring on both panels; the giant counter tracks how many remain.
- **Bloom Chain**: every find grows a bloom flower around the ring on
  both twins and fills the bloom meter in the banner. Chained finds are
  worth more points; a wrong click wilts the chain to zero.
- **Relic Hunt**: one golden relic butterfly hides in every scene
  (Dawn, Fern, Wing, Gear, Rain, Sunset, Moon, Coral, Harvest, Frost,
  Dune, Firefly, Crystal and Candy relics). Click it for +250 points and
  fill the 14-relic collection shown in the banner, scene strip and end
  screen.
- **Hold SPACE** for blink-compare: the right twin flashes over the
  left so changes pop out.
- **Twin loupe 1.9x**: a magnifying circle follows your mouse on *both*
  panels at once.
- **H** spends a hint (pulsing ring, costs 10 seconds and 150 points).
- **Arrow keys / WASD + ENTER** play fully by keyboard; **P** pauses,
  **R** restarts the scene, **M** mutes, **1-9 / 0** and the scene
  chips jump to unlocked scenes.
- Wrong clicks cost 5 seconds and crack the glass. Fast consecutive
  finds build a combo chain worth more points and a higher chime.
- Clear a scene for a time bonus and unlock the next; finish all
  fourteen for an S/A/B/C/D grade with per-scene statistics and the
  relic collection strip.

Everything is original code: canvas vector illustration, procedural
WebAudio sound, no external assets and no network requests. The game
is the static site in `game/`; `main.ts` copies it plus `screenshots/`
to the output directory and writes the make.fun `dossier.json`.
