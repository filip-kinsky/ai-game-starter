---
name: create-3d-game
description: Convert the starter to a playable Babylon.js 3D game while preserving reusable platform infrastructure.
---

# Create a 3D game

Explain the bundle/performance trade-off and confirm the developer wants a 3D conversion before changing the engine. Record the decision in `GAME_DESIGN.md`. Install only requested Babylon modules with npm, remove unused Phaser-specific dependencies/game code, and do not load both large engines in production. Preserve `src/core` input/audio/storage, PWA metadata/update behavior, deployment workflows and test hooks.

1. Create a minimal Babylon canvas/scene with a camera, resize handling, WebGL fallback, one lit interactive or animated object, keyboard input and semantic gamepad actions. Keep the first scene playable before importing assets or adding physics.
2. Add GLB/glTF imports only when needed; validate model paths, materials, textures and animations. Add collision or physics only for a demonstrated gameplay requirement. Support first- or third-person camera movement when the game needs it, not by default.
3. Use WebGPU only behind a capability check and retain WebGL as the reliable baseline. Keep triangle counts, texture sizes, draw calls and memory measurable on mobile-sized viewports.
4. Run `npm run typecheck`, focused tests, `npm run build`, then `npm run dev` and browser playtesting at desktop and mobile sizes. Inspect screenshots, console/network errors and frame timing. Update `GAME_DESIGN.md` and clearly label physical-device checks not performed.
