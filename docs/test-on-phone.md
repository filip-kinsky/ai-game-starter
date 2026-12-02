# Test on a phone

For local Wi-Fi testing, run the dev server on the computer's LAN interface (for Vite this is commonly `npm run dev -- --host 0.0.0.0`), find the computer's local IP, and open the printed port from the phone on the same network. Allow the local firewall prompt if necessary.

Test landscape and portrait fallback, touch behavior, audio permission, reconnect/refresh, and an external controller if available. A Pixel 7a and GameSir X5 Lite are reference devices only; the toolkit must remain device-independent. Record browser, device, orientation, and whether input was physical or simulated.
