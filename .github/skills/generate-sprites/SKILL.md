---
name: generate-sprites
description: Generate consistent original 2D sprites and sprite sheets with inspectable source and integration metadata.
---

# Generate sprites

Read `GAME_DESIGN.md` first and define a short asset brief: role, dimensions, transparency, palette, orientation, pivot, frame count/FPS and frame order. Prefer deterministic SVG, Canvas or TypeScript generation; Pillow is optional and must not become a prerequisite. Write editable sources/generators under a game-appropriate `tools/` or asset-source directory and output optimized files under `public/assets/sprites/`.

Generate a contact sheet and inspect every frame for alignment, consistent scale, transparency and mobile readability. Integrate with Phaser using the actual version's spritesheet/atlas configuration and pixel-art filtering only when appropriate. Record filename, generator, parameters and provenance in `ASSETS.md`. External image generation is optional: use it only when the host genuinely provides an authorized generator, and never claim licensing or originality without evidence.
