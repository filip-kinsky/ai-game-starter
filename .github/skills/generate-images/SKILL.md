---
name: generate-images
description: Create backgrounds, title art, UI graphics and textures using procedural or authorized image workflows.
---

# Generate images

Read the current visual direction in `GAME_DESIGN.md`. For backgrounds, title screens, icons, UI graphics and textures, define intended dimensions, aspect ratio, safe area, palette, contrast and compression target before generating. Choose SVG/procedural raster generation for simple scalable art; use an external image tool only when the host confirms it is available and authorized. Do not silently download or invent a generator.

Preserve editable source/prompts or generation scripts, output optimized PNG/WebP/SVG under the appropriate `public/assets/` directory, and provide import dimensions, anchor/crop behavior and responsive usage guidance. Inspect the result at desktop and mobile sizes, verify no text is clipped, and record provenance and modifications in `ASSETS.md`.
