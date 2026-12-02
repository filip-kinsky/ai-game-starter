---
name: test-on-phone
description: Test the game on an Android phone using LAN development or a published HTTPS PWA.
---

# Test on a phone

For local testing run `npm run dev:lan`, show the PC LAN URL/IP and port, and explain that both devices need a trusted network. Ordinary LAN HTTP is not a secure context: Gamepad API, installability and service workers may not work. Do not disable browser security or require port forwarding, ADB, Android Studio, SDK, developer mode or certificate installation.

For reliable physical controller/PWA testing use the published HTTPS URL: connect the controller, verify mapping, landscape layout, install, offline reload, pause/resume and backgrounding. Distinguish touch, simulated and physical results. Mention optional local HTTPS/tunnel only as future work.
