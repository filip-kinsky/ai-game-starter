---
name: generate-3d-models
description: Create mobile-suitable original 3D assets or import licensed GLB/glTF models for Babylon.js.
---

# Generate 3D models

Read `GAME_DESIGN.md` and define scale, coordinate orientation, pivot, collision shape, material needs, animation clips and mobile budget first. Prefer procedural Babylon.js meshes or low-poly models. Blender/Python and external AI tools are optional, not dependencies; if Blender is unavailable, provide a documented manual export path rather than pretending it ran.

Keep triangle counts, texture sizes, materials and draw calls suitable for mobile; export GLB/glTF with simple animations where useful. Inspect imported files as untrusted data, load them through the actual Babylon asset path, and provide integration code plus a fallback primitive. Explain that complex rigged characters are difficult to generate procedurally. Record source/license/provenance and modifications in `ASSETS.md`; recommend licensed alternatives when rights or quality are unclear.
