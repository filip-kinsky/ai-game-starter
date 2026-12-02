import Phaser from 'phaser';
import { gameConfig } from './game/config';
import { StarterScene } from './game/scenes/StarterScene';
import { mountControllerDiagnostics } from './ui/controllerDiagnostics';
import { AudioManager } from './core/audio/AudioManager';
import { GameStorage } from './core/storage/GameStorage';
import { loadAudioSettings, mountAudioSettings } from './ui/settings';
import { GameSession } from './core/session/GameSession';
import { mountGameMenu } from './ui/gameMenu';

const storage = new GameStorage(
  `${gameConfig.saveNamespace}:${new URL(import.meta.env.BASE_URL, window.location.href).pathname}`,
);
const starterScene = new StarterScene(new GameSession(storage));

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: gameConfig.width,
  height: gameConfig.height,
  backgroundColor: gameConfig.theme.background,
  scene: [starterScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: gameConfig.width,
    height: gameConfig.height,
  },
  render: { antialias: true, pixelArt: false },
};

new Phaser.Game(config);

const gameMenuContainer = document.querySelector<HTMLElement>('#game-menu');
if (gameMenuContainer) {
  mountGameMenu({
    container: gameMenuContainer,
    session: starterScene.session,
    onAction: () => {
      starterScene.syncStatus();
    },
  });
}
const versionLabel = document.querySelector<HTMLElement>('#game-version');
if (versionLabel) versionLabel.textContent = `v${gameConfig.version}`;

const diagnosticsToggle = document.querySelector<HTMLButtonElement>('#diagnostics-toggle');
const diagnosticsContainer = document.querySelector<HTMLElement>('#controller-diagnostics');
if (diagnosticsToggle && diagnosticsContainer) {
  const diagnostics = mountControllerDiagnostics({
    container: diagnosticsContainer,
    pollIntervalMs: 500,
    inputManager: starterScene.inputManager,
    storage,
  });
  diagnosticsToggle.addEventListener('click', () => {
    const expanded = diagnosticsToggle.getAttribute('aria-expanded') === 'true';
    diagnosticsToggle.setAttribute('aria-expanded', String(!expanded));
    diagnosticsContainer.hidden = expanded;
    if (!expanded) diagnostics.refresh();
  });
}

const audio = new AudioManager(undefined, loadAudioSettings(storage));
const audioToggle = document.querySelector<HTMLButtonElement>('#audio-toggle');
const audioContainer = document.querySelector<HTMLElement>('#audio-settings');
if (audioToggle && audioContainer) {
  mountAudioSettings({ container: audioContainer, storage, audio });
  audioToggle.addEventListener('click', () => {
    const expanded = audioToggle.getAttribute('aria-expanded') === 'true';
    audioToggle.setAttribute('aria-expanded', String(!expanded));
    audioContainer.hidden = expanded;
    if (!expanded) void audio.activate();
  });
}

// Keep updates opt-in: a player can finish the current round before reloading.
if (import.meta.env.PROD) {
  void import('virtual:pwa-register').then(({ registerSW }) => {
    const updateSW = registerSW({
      immediate: false,
      onNeedRefresh() {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'New version available — reload';
        button.className = 'pwa-update';
        button.addEventListener('click', () => void updateSW(true));
        document.body.append(button);
      },
    });
  });
}
