# Test on a phone

For quick layout checks, connect the computer and phone to the same trusted Wi-Fi network, run `npm run dev:lan`, and open the network URL shown by Vite in Chrome on the phone. Local HTTP may not provide a secure context, so gamepad and PWA features may be unavailable. Never bypass browser security or expose the development server to the public internet.

For installation, controller, offline, and sharing checks, use an approved HTTPS deployment. No Android Studio, ADB, or developer mode is required.

## Physical device checklist

Use a Pixel 7a and GameSir X5 Lite when available, or record the model of another compatible phone and controller. These checks are manual; simulated browser tests do not prove physical device compatibility.

- Open the published HTTPS game in Chrome and connect the controller. Press a button to allow discovery if necessary.
- Open controller diagnostics. Check the reported ID and mapping, then test the D-pad, both sticks, face buttons, shoulders, triggers, and dead zones. Use the mapping controls if a button is unexpected.
- Play the game and navigate its menus with the controller. Pause and resume; disconnect and reconnect the controller, then background and reopen the game. Confirm no input remains stuck.
- Install the PWA using Chrome's install or add-to-home-screen option, and launch it from the home screen. Check landscape behavior, audio after a user gesture, and persistence after a reload.
- Load the game successfully while online, then disconnect networking and relaunch or reload. Verify offline gameplay and saved high scores.
- After an approved new deployment, check the update notification. Accept it at a safe point and confirm the new version loads.

Record the browser, device, controller, build version, and any failures. Orientation locking, fullscreen, browser storage, and controller access vary by browser and device.
