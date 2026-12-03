import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { gameConfig } from './src/game/config';

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!,
  );

const background = `#${gameConfig.theme.background.toString(16).padStart(6, '0')}`;

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'game-metadata',
      transformIndexHtml(html) {
        return html
          .replaceAll('%GAME_NAME%', escapeHtml(gameConfig.name))
          .replaceAll('%GAME_DESCRIPTION%', escapeHtml(gameConfig.description))
          .replaceAll('%GAME_THEME%', background);
      },
    },
    VitePWA({
      registerType: 'prompt',
      manifest: {
        name: gameConfig.name,
        short_name: gameConfig.shortName,
        id: './',
        description: gameConfig.description,
        theme_color: background,
        background_color: background,
        display: 'standalone',
        orientation: gameConfig.orientation,
        scope: './',
        start_url: './',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: 'index.html',
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg,wav,mp3,ogg,glb,gltf,bin,wasm,json,webmanifest}',
        ],
      },
    }),
  ],
});
