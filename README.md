[![Livive](docs/assets/livive-banner.png)](https://www.livive.net/)

# Play Park

[![Play Park Demo](docs/assets/demos/latest/demo.gif)](https://pp.livive.net/)

A tiny browser playground at [pp.livive.net](https://pp.livive.net) featuring a seeded 64 × 64 tile park, locally generated **DiceBear Voxel Art** characters, companion buddies, mini-games, and wandering neighbours.

Everything runs in the browser with no runtime network requests or build step required.

## Quick Start

```sh
./install.sh    # install dev dependencies
./run.sh        # start local static server at http://localhost:4173
```

Or with npm / Docker:

```sh
npm start
# or
docker compose -f docker/compose.yaml up --build
```

Run the test suite:

```sh
npm test
```

## Documentation

- [Features, Controls & Architecture Guide](docs/guide.md)

-----

[![Mapped by AI-Atlas](https://getaiatlas.com/api/badge/jpeckenpaugh/pp-livive-net)](https://getaiatlas.com/projects/jpeckenpaugh/pp-livive-net)
