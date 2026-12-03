import { describe, expect, it } from 'vitest';
import { GameSession } from '../../src/core/session/GameSession';
import { GameStorage } from '../../src/core/storage/GameStorage';
import { applyMenuAction } from '../../src/ui/gameMenu';
import { canPollGamepad, normalizeFocusedIndex } from '../../src/ui/gameMenu';
import { isPauseKey } from '../../src/game/config';

function storage(): GameStorage {
  const data = new Map<string, string>();
  return new GameStorage('session-test', {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: () => null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  });
}

describe('GameSession', () => {
  it('does not treat pause keys as title start keys', () => {
    expect(isPauseKey('Escape')).toBe(true);
    expect(isPauseKey('KeyP')).toBe(true);
    expect(isPauseKey('Enter')).toBe(false);
  });

  it('transitions through title, play, pause, game-over, victory, and restart', () => {
    const session = new GameSession(storage());
    expect(session.state).toBe('title');
    expect(session.start()).toBe(true);
    expect(session.pause()).toBe(true);
    expect(session.resume()).toBe(true);
    expect(session.end('game-over')).toBe(true);
    expect(session.restart()).toBe(true);
    expect(session.end('victory')).toBe(true);
    expect(session.state).toBe('victory');
    expect(session.restart()).toBe(true);
    expect(session.state).toBe('playing');
    expect(session.score).toBe(0);
  });

  it('rejects invalid transitions and persists the highest score', () => {
    const gameStorage = storage();
    const first = new GameSession(gameStorage);
    expect(first.pause()).toBe(false);
    first.start();
    first.addScore(42);
    first.end('game-over');
    const second = new GameSession(gameStorage);
    expect(second.highScore).toBe(42);
    second.start();
    second.addScore(10);
    expect(second.highScore).toBe(42);
    expect(second.addScore(-1)).toBe(false);
  });

  it('restarts from the pause menu and preserves the high score', () => {
    const session = new GameSession(storage());
    session.start();
    session.addScore(42);
    session.pause();
    expect(applyMenuAction(session, 'restart')).toBe(true);
    expect(session.state).toBe('playing');
    expect(session.score).toBe(0);
    expect(session.highScore).toBe(42);
  });

  it('notifies restart listeners without notifying them on resume', () => {
    const session = new GameSession(storage());
    let restarts = 0;
    session.onRestart(() => {
      restarts += 1;
    });
    session.start();
    session.pause();
    session.resume();
    expect(restarts).toBe(0);
    session.pause();
    session.restart();
    expect(restarts).toBe(1);
  });

  it('maps semantic menu actions for keyboard or gamepad callers', () => {
    const session = new GameSession(storage());
    expect(applyMenuAction(session, 'start')).toBe(true);
    expect(applyMenuAction(session, 'pause')).toBe(true);
    expect(applyMenuAction(session, 'resume')).toBe(true);
    expect(applyMenuAction(session, 'restart')).toBe(false);
  });

  it('does not poll menu gamepads while hidden or unfocused', () => {
    expect(canPollGamepad({ hidden: true, hasFocus: () => true })).toBe(false);
    expect(canPollGamepad({ hidden: false, hasFocus: () => false })).toBe(false);
    expect(canPollGamepad({ hidden: false, hasFocus: () => true })).toBe(true);
  });

  it('normalizes menu focus when the action list shrinks', () => {
    expect(normalizeFocusedIndex(1, 1)).toBe(0);
    expect(normalizeFocusedIndex(3, 2)).toBe(1);
    expect(normalizeFocusedIndex(-1, 2)).toBe(0);
  });
});
