/** Versioned, per-game local storage. Storage denial is a recoverable condition. */
export class GameStorage {
  private prefix: string;
  private storage: Storage | undefined;

  constructor(namespace: string, storage?: Storage) {
    this.prefix = `${namespace}:v1:`;
    try {
      this.storage = storage ?? globalThis.localStorage;
    } catch {
      this.storage = undefined;
    }
  }

  load<T>(key: string, fallback: T): T {
    try {
      const value = this.storage?.getItem(this.prefix + key);
      return value == null ? fallback : (JSON.parse(value) as T);
    } catch {
      return fallback;
    }
  }

  save<T>(key: string, value: T): boolean {
    try {
      if (!this.storage) return false;
      this.storage.setItem(this.prefix + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string): boolean {
    try {
      if (!this.storage) return false;
      this.storage.removeItem(this.prefix + key);
      return true;
    } catch {
      return false;
    }
  }
}
