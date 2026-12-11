<p align="center">
  <a href="https://www.livive.net/">
    <img src="docs/assets/livive-banner.png" alt="Livive — interactive portfolio of games, AI/ML, vision, language, and dev tools" width="100%">
  </a>
</p>

# pp-livive-net

**Play Park** is a tiny browser playground: a seeded 64 × 64 tile park with locally
generated DiceBear Voxel Art characters, wandering neighbours, mini-games, and
offline multilingual voices — no build step and no runtime API calls.

[![CI](https://github.com/jpeckenpaugh/pp-livive-net/actions/workflows/ci.yml/badge.svg)](https://github.com/jpeckenpaugh/pp-livive-net/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](#license)

**▶ [Play in the browser](https://pp.livive.net/)** — walk the park, bump into a
neighbour, play a board game, furnish a home, and run a side-scroller course.

<p align="center">
  <a href="https://pp.livive.net/">
    <img src="docs/assets/demos/latest/demo.gif" alt="Play Park demo: a seeded voxel park, wandering neighbours, dialogue, minigames, and a furnished home" width="100%">
  </a>
</p>
<p align="center"><sub>Play Park demo · <a href="https://pp.livive.net/">Play live</a> · <a href="https://www.livive.net/p/pp-livive-net/">Livive project page</a></sub></p>

## What it is

- **Seeded 64 × 64 park.** Procedural terrain (grass, dirt, sand, ponds, flowers),
  strict tile collision, camera and minimap — the same seed gives the same park.
- **Offline character generation.** Players and humanoid NPCs are DiceBear Voxel Art
  recipes `{ seed, look }` rendered to local SVGs; companions use pre-rasterized
  Cube World sprite sheets. No avatar API requests at runtime.
- **Neighbours with lives.** Wandering NPCs with names and vibes, bump-to-talk
  dialogue, friendship levels, and a stable multilingual RASP voice per neighbour,
  cast from a vendored wasm corpus with an IndexedDB PCM cache.
- **Games and places.** Fetch, tic-tac-toe, checkers, and three side-scroller
  courses, plus a home to furnish and a shop with trades and furniture.
- **Local-first saves.** Everything persists to `localStorage` under versioned
  schema migrations, with synthesized sound effects and a saved mute preference.

## Quick start

```sh
./install.sh    # install dev dependencies (only needed for tests and tooling)
./run.sh        # static server at http://localhost:4173
npm test        # node:test suites in test/
```

Or serve with npm / Docker:

```sh
npm start
docker compose -f docker/compose.yaml up --build
```

The site is plain HTML, CSS, and native ES modules — serving the repository root is
the whole build. Rebuild generated assets only when needed:

```sh
npm run vendor       # rebuild vendor/dicebear-voxel.js
npm run render:pets  # re-render data/cubeworld_pets.json
npm run voice:vendor # re-vendor the pinned voice corpus (--check: drift gate)
npm run voice:pools  # regenerate data/voice_pools.json
```

## Documentation

| Doc | Contents |
| --- | --- |
| [Guide](docs/guide.md) | features, controls, architecture, and project layout |
| [Always-on world editing](docs/always-on-world-editing.md) | analysis of the decorate/edit mode and an always-on editing proposal |
| [Course visuals sprint](docs/course-visuals-sprint.md) | side-scroller course entrances, board art, and visual notes |
| [Expansion specs](docs/expansion-specs.md) | side-scroller, shop/town, and trading specifications |
| [Home furnishing](docs/home-furnishing-plan.md) | current home state and a furnish/rearrange plan |
| [Initiatives v1](docs/initiatives.md) | first-round project initiatives and acceptance criteria |
| [Location plan](docs/location-plan.md) | plaza/park, town, beach, and school/library locations |
| [Phase 2](docs/phase-2.md) | NPC ownership, earnings, equipment, and growth roadmap |
| [Playtest recommendations](docs/playtest-recommendations-01.md) | external playtest review and action plan |
| [Priorities 02](docs/priorities-02-plan.md) | locations, home, side-scroller, and trading delivery cycle |
| [Prop expansion](docs/prop-expansion-plan.md) | prop inventory and expansion strategy |
| [Voice integration](docs/voice-integration-plan.md) | dgen bake → RASP casting → Play Park playback pipeline |
| [World editing plan](docs/world-editing-plan.md) | current editing surfaces and a unified world-editing proposal |

## Project layout

```
index.html   site entry point (GitHub Pages serves the repo root)
css/         app styles and park palette
src/         ES modules: world, rendering, movement, dialogue, games, UI, voice
data/        JSON catalogs for terrain, NPCs, props, items, dialogue, and voice
assets/      Cube World pet sources, nature scenery, and sprite inputs
vendor/      committed DiceBear bundle and RASP engine + voice clips
scripts/     asset generators (pets, voice pools, voice corpus vendor)
test/        node:test suites for pure logic
docs/        guide, specs, and planning documents
docker/      static-server image and compose file
config/      default runtime configuration
.github/     CI workflow
```

## Automation API

`window.playPark` keeps every existing getter and adds `control`:

```js
window.playPark.control.getState(); // plain JSON snapshot + tour status
window.playPark.control.startTour(); // walk to the nearest neighbour, greet
                                     // them, open Tic-Tac-Toe, play a move
window.playPark.control.stopTour();
window.playPark.control.restart();
```

`playpark:event` carries `{ v: 1, type, label, ... }` (`turn`, `win`, `lose`,
`score`, `state`, `step`) for tour steps, mini-game open/turn/finish events,
and tour completion. Real keyboard or pointer input stops the tour.

The tour needs an active, populated park (at least one neighbour). On a fresh
zero-neighbour wizard park it emits `tour-blocked` with reason
`no-neighbours` and stops without changing the world.

## License

MIT — see [LICENSE](LICENSE). Character avatars use [DiceBear](https://www.dicebear.com/)
(CC0 1.0), Cube World pets use [Quaternius](https://quaternius.com/) (CC0), and park
nature scenery uses [Kitbitz](https://kitbitz.art/) (CC0 1.0).

-----

[![Mapped by AI-Atlas](https://getaiatlas.com/api/badge/jpeckenpaugh/pp-livive-net)](https://getaiatlas.com/projects/jpeckenpaugh/pp-livive-net)
