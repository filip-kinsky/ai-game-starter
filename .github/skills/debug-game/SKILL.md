---
name: debug-game
description: Reproduce and systematically fix game, browser, asset, input, PWA or mobile problems.
---

# Debug

Reproduce first and record viewport, URL, input, expected/actual state and recent change. Inspect console, network/asset responses, the current shell's `__AI_GAME_STATE__` or a generated game's documented `__GAME_TEST__` hook, frame timing, controller connection/mapping, service-worker/cache state and desktop-versus-Android differences. Make one evidence-based fix at a time; avoid speculative rewrites. Add a regression test for meaningful bugs, rerun the reproduction and relevant checks, then report remaining physical-device or HTTPS limitations.
