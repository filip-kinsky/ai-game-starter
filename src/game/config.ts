import type Phaser from 'phaser';
import type { Binding } from '../core/input/InputManager';

export const gameConfig = {
  name: 'AI Game Starter',
  shortName: 'AI Game',
  description: 'A mobile-first Phaser 4 game starter.',
  version: '0.1.0',
  width: 960,
  height: 540,
  orientation: 'landscape' as const,
  theme: { background: 0x0b1020, accent: '#7dd3fc', text: '#e2e8f0' },
  inputBindings: {
    confirm: { keys: ['Enter', 'Space'], buttons: [0] },
    cancel: { keys: ['Escape'], buttons: [1] },
    start: { keys: [], buttons: [9] },
    select: { keys: [], buttons: [8] },
    leftShoulder: { keys: [], buttons: [4] },
    rightShoulder: { keys: [], buttons: [5] },
    leftTrigger: { keys: [], buttons: [6] },
    rightTrigger: { keys: [], buttons: [7] },
    pause: { keys: ['Escape', 'KeyP'], buttons: [9] },
    up: { keys: ['ArrowUp', 'KeyW'], buttons: [12] },
    down: { keys: ['ArrowDown', 'KeyS'], buttons: [13] },
    left: { keys: ['ArrowLeft', 'KeyA'], buttons: [14] },
    right: { keys: ['ArrowRight', 'KeyD'], buttons: [15] },
  } satisfies Record<string, Binding>,
  audio: { enabledByDefault: true, musicVolume: 0.7, sfxVolume: 0.9 },
  saveNamespace: 'ai-game-starter',
};

export function isPauseKey(code: string): boolean {
  return gameConfig.inputBindings.pause.keys.includes(code);
}

export type GameConfig = typeof gameConfig;
export type GameScene = Phaser.Scene;
