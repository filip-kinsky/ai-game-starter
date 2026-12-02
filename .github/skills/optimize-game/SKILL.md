---
name: optimize-game
description: Measure and improve frame rate, load, memory, audio and mobile battery costs without speculative tuning.
---

# Optimize

Measure a baseline before changing code: startup/load timings, asset sizes, frame timing, memory, draw calls where available, audio and mobile-sized viewport behavior. Identify the measured bottleneck, make the smallest change, and compare results while preserving gameplay and visual quality unless the developer agrees to a trade-off. Prefer asset compression, lazy loading, bounded caches, lower internal resolution for pixel art/heavy 3D, and fewer draw calls over broad rewrites. Record device/browser and limitations.
