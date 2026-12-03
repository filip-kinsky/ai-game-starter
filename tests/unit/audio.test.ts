import { describe, expect, it } from 'vitest';
import { AudioSettings } from '../../src/core/audio/AudioSettings';
import { AudioManager } from '../../src/core/audio/AudioManager';
import { GameStorage } from '../../src/core/storage/GameStorage';
import { loadAudioSettings, saveAudioSettings } from '../../src/ui/settings';

describe('AudioSettings', () => {
  it('clamps volumes and applies mute to both channels', () => {
    const audio = new AudioSettings();
    audio.music = 2;
    audio.sfx = -1;
    expect(audio.music).toBe(1);
    expect(audio.sfx).toBe(0);
    audio.sfx = 0.6;
    expect(audio.effective('sfx')).toBe(0.6);
    audio.muted = true;
    expect(audio.effective('music')).toBe(0);
    expect(audio.effective('sfx')).toBe(0);
  });
});

describe('AudioManager', () => {
  it('activates lazily and routes playback to separate channel gains', async () => {
    const calls: string[] = [];
    const context = fakeAudioContext(calls);
    const audio = new AudioManager(() => context);
    expect(audio.state()).toBe('suspended');
    await audio.activate();
    expect(calls).toContain('resume');
    audio.play({ duration: 0.1 } as AudioBuffer, 'music');
    audio.play({ duration: 0.1 } as AudioBuffer, 'sfx');
    expect(calls.filter((call) => call === 'connect')).toHaveLength(2);
    expect(calls).toContain('start');
  });

  it('fails safely when Web Audio is unavailable or playback throws', () => {
    const audio = new AudioManager(() => {
      throw new Error('blocked');
    });
    expect(audio.activate()).resolves.toBe(false);
    expect(audio.play({} as AudioBuffer, 'sfx')).toBe(false);
  });
});

describe('audio settings persistence', () => {
  it('uses the game configuration when there is no saved preference', () => {
    const storage = { load: () => null } as unknown as GameStorage;
    const settings = loadAudioSettings(storage, { music: 0.2, sfx: 0.4, muted: true });
    expect([settings.music, settings.sfx, settings.muted]).toEqual([0.2, 0.4, true]);
  });

  it('uses defaults when saved data has an unexpected shape', () => {
    const storage = { load: () => null } as unknown as GameStorage;
    const settings = loadAudioSettings(storage);
    expect(settings.music).toBe(0.7);
    expect(settings.sfx).toBe(0.9);
    expect(settings.muted).toBe(false);
  });

  it('round-trips separate levels and mute through GameStorage', () => {
    const data = new Map<string, string>();
    const storage = new GameStorage('audio-test', {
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
    const settings = new AudioSettings();
    settings.music = 0.25;
    settings.sfx = 0.8;
    settings.muted = true;
    expect(saveAudioSettings(storage, settings)).toBe(true);
    const restored = loadAudioSettings(storage);
    expect(restored.music).toBe(0.25);
    expect(restored.sfx).toBe(0.8);
    expect(restored.muted).toBe(true);
  });
});

function fakeAudioContext(calls: string[]): AudioContext {
  const gain = () => ({ gain: { value: 1 }, connect: () => undefined });
  return {
    state: 'suspended',
    resume: async () => {
      calls.push('resume');
    },
    createGain: () => gain(),
    destination: {},
    createBufferSource: () => ({
      buffer: null,
      connect: () => {
        calls.push('connect');
      },
      start: () => calls.push('start'),
    }),
  } as unknown as AudioContext;
}
