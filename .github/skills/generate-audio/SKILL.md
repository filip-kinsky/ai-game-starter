---
name: generate-audio
description: Create original responsive sound effects and looping music with browser-safe delivery and volume controls.
---

# Generate audio

Read the game's visual/gameplay direction and list events, duration, pitch range, loop points, loudness and mobile file budget before generating. Prefer Web Audio or small jsfxr-style synthesis and optional Tone.js; generate WAV/other web-compatible files only when a file asset is useful. Keep generators or editable source, and write shipped audio to `public/assets/audio/music/` or `public/assets/audio/sfx/`.

Cover requested effects (shoot, hit, explosion, collect, victory, defeat, menu) and optional ambient/music loops, with variations to reduce repetition. Integrate separate music/SFX volume and mute through reusable settings, start audio only after a user gesture, and test muted/autoplay-blocked states. Inspect loops for clicks and normalize levels. Do not copy copyrighted tracks or distinctive melodies; record generator/provenance and modifications in `ASSETS.md`.
