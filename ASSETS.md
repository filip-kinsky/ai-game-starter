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
public/icons/
```

Use stable, lowercase names and keep source files or generation notes beside generated content when practical. Keep bundles small for mobile and avoid loading unused 3D assets in a 2D game.

## Provenance

Record for every non-procedural asset: creator or generator, source URL or prompt, date, license, attribution requirements, and any modifications. Do not add third-party content without a license compatible with this repository.

The demo workflow should prefer original procedural sprites, images, and sound effects so acceptance does not depend on paid services, API keys, or external downloads.

## Quality checks

Verify dimensions, transparency, audio format, loop points, loading paths, and mobile performance. Test missing-asset behavior and production build URLs. Keep visual direction coherent; asset generation is not a substitute for gameplay testing.
