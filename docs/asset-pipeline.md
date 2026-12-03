# Local asset pipeline

The starter includes small, deterministic, dependency-free generators for original placeholder assets. They run with the Node.js runtime already required by the project; they do not call an image service, require API keys, or download third-party content.

## Generate sprites and backgrounds

```bash
node tools/generate-assets.mjs --output public/assets --seed 7
```

This writes a procedural 32×32 spaceship to `sprites/ship.png` and a 320×180 star field to `images/space.png`. Reusing the same seed produces byte-identical PNGs, which is useful in tests and acceptance runs. The generator is intentionally a small starting point: agents can extend it with additional shapes while keeping the seed stable.

## Generate sound effects

```bash
node tools/generate-audio.mjs --output public/assets
```

This writes short mono 44.1 kHz 16-bit PCM WAV files (`laser.wav`, `hit.wav`, and `confirm.wav`) under the output directory’s `sfx/` folder (for this command, `public/assets/sfx/`). The tones are deliberately simple and can be replaced with authored or more expressive procedural sounds later.

## Provenance and production use

Generated assets are original output from local code. Record generator version, seed, and any edits in the asset manifest or pull request. Inspect generated files in the game and test production URLs before publishing. Keep assets small for mobile and do not treat these placeholders as a complete art direction.

The generators overwrite files with the same names in their output directories. Use a separate output directory when experimenting, then copy reviewed files into the game. See [the asset guide](../ASSETS.md) for engine imports, spritesheets, tilemaps, filtering, 3D models, caching, and licensing.

The generator functions are exported for deterministic unit tests; the command-line interface is the supported developer workflow. Both scripts accept absolute or relative output paths and work on Windows, macOS, and Linux Node.js installations.
