# Asset guide

Assets are game-owned content, not a promise that a complete demo is already present.

## Locations

Store public assets under the relevant directory:

```text
public/assets/sprites/
public/assets/images/
public/assets/models/
public/assets/textures/
public/assets/audio/music/
public/assets/audio/sfx/
public/pwa-192x192.png
public/pwa-512x512.png
```

Use stable, lowercase names and keep source files or generation notes beside generated content when practical. Keep bundles small for mobile and avoid loading unused 3D assets in a 2D game.

## Provenance

Record for every non-procedural asset: creator or generator, source URL or prompt, date, license, attribution requirements, and any modifications. Do not add third-party content without a license compatible with this repository.

The demo workflow should prefer original procedural sprites, images, and sound effects so acceptance does not depend on paid services, API keys, or external downloads.

## Quality checks

Verify dimensions, transparency, audio format, loop points, loading paths, and mobile performance. Test missing-asset behavior and production build URLs. Keep visual direction coherent; asset generation is not a substitute for gameplay testing.

## Importing and preparing assets

Place game-owned files in `public/assets/` and use URLs relative to the deployed game, such as `assets/sprites/ship.png`. Avoid URLs starting with `/`, which point at the domain root and can fail on a GitHub Pages project subpath. Keep PNG transparency and spritesheet frame dimensions consistent; use PNG or WebP for browser-compatible raster images, SVG where appropriate, and common browser-compatible audio formats.

For Phaser 4, queue assets in a scene's `preload()` and use them after loading completes. For example, a fixed-size 32×32 sheet and a Tiled JSON map can be queued as follows:

```ts
this.load.image('background', 'assets/images/space.png');
this.load.spritesheet('ship', 'assets/sprites/ship-sheet.png', {
  frameWidth: 32,
  frameHeight: 32,
});
this.load.tilemapTiledJSON('level', 'assets/maps/level.json');
```

A spritesheet uses fixed-size numbered frames; a packed texture atlas instead pairs an image with atlas metadata. Use the actual frame order and dimensions from the source, and inspect a contact sheet before integrating animation. Set `render.pixelArt: true` in the Phaser game configuration for nearest-neighbor pixel-art rendering when appropriate; leave it off for art that needs smooth filtering. See the [Phaser 4 loader reference](https://docs.phaser.io/api-documentation/4.0.0/class/loader-loaderplugin).

For an optional Babylon.js conversion, place GLB/glTF files under `public/assets/models/`. Install the matching `@babylonjs/loaders` package only when model loading is needed and register the glTF loader before using Babylon's asynchronous scene loader. For `.gltf` files, keep referenced `.bin` buffers and textures at their expected relative paths; a self-contained `.glb` is often simpler to distribute. Check scale, materials, animation clips, and mobile performance after import. See [Babylon's glTF loader setup](https://doc.babylonjs.com/features/featuresDeepDive/importers/glTF) and [model import guide](https://doc.babylonjs.com/features/introductionToFeatures/chap1/first_import). The optional 3D acceptance sample does not itself verify GLB imports.

The small built-in generators demonstrate procedural output:

```bash
node tools/generate-assets.mjs --output generated-assets --seed 1
node tools/generate-audio.mjs --output generated-assets
node tools/generate-pwa-icons.mjs generated-icons
```

The audio generator writes its examples to the chosen output directory’s `sfx/` folder; copy selected files into `public/assets/` after review. These generators overwrite files with the same names in their output directories. These tools create starter examples, not a general-purpose spritesheet or music editor. Preserve editable sources and generator parameters, optimize dimensions and file size for the target device, and verify actual assets offline after a production build. See [publishing](docs/publishing.md) for caching limits.
