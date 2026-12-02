import { describe, expect, it } from 'vitest';
import { GameStorage } from '../../src/core/storage/GameStorage';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('GameStorage', () => {
  it('keeps games isolated, persists values, and falls back on invalid data', () => {
    const storage = memoryStorage();
    const a = new GameStorage('a', storage);
    const b = new GameStorage('b', storage);
    expect(a.save('score', 42)).toBe(true);
    expect(a.load('score', 0)).toBe(42);
    expect(b.load('score', 0)).toBe(0);
    storage.setItem('a:v1:score', 'invalid');
    expect(a.load('score', 0)).toBe(0);
  });
  it('does not throw when browser storage is unavailable', () => {
    const unavailable = {
      getItem() {
        throw new Error('denied');
      },
      setItem() {
        throw new Error('denied');
      },
    } as unknown as Storage;
    const storage = new GameStorage('game', unavailable);
    expect(storage.save('score', 1)).toBe(false);
    expect(storage.load('score', 0)).toBe(0);
  });
});
