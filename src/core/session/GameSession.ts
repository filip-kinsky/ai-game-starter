import { GameStorage } from '../storage/GameStorage';

export type SessionState = 'title' | 'playing' | 'paused' | 'game-over' | 'victory';
export type EndState = 'game-over' | 'victory';

/** Engine-independent lifecycle and score state for a single-player game. */
export class GameSession {
  private readonly storage: GameStorage;
  private readonly scoreKey: string;
  private best: number;
  private listeners = new Set<() => void>();
  private restartListeners = new Set<() => void>();
  state: SessionState = 'title';
  score = 0;

  constructor(storage: GameStorage, scoreKey = 'high-score') {
    this.storage = storage;
    this.scoreKey = scoreKey;
    const saved = storage.load<number>(scoreKey, 0);
    this.best = Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0;
  }

  get highScore(): number {
    return this.best;
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onRestart(listener: () => void): () => void {
    this.restartListeners.add(listener);
    return () => this.restartListeners.delete(listener);
  }

  start(): boolean {
    if (this.state !== 'title') return false;
    this.score = 0;
    this.state = 'playing';
    this.notify();
    return true;
  }

  pause(): boolean {
    if (this.state !== 'playing') return false;
    this.state = 'paused';
    this.notify();
    return true;
  }

  resume(): boolean {
    if (this.state !== 'paused') return false;
    this.state = 'playing';
    this.notify();
    return true;
  }

  end(state: EndState): boolean {
    if (this.state !== 'playing') return false;
    this.state = state;
    this.persistBest();
    this.notify();
    return true;
  }

  restart(): boolean {
    if (!['title', 'paused', 'game-over', 'victory'].includes(this.state)) return false;
    this.score = 0;
    this.state = 'playing';
    this.restartListeners.forEach((listener) => listener());
    this.notify();
    return true;
  }

  addScore(points: number): boolean {
    if (this.state !== 'playing' || !Number.isFinite(points) || points < 0) return false;
    this.score += Math.floor(points);
    this.persistBest();
    this.notify();
    return true;
  }

  private persistBest(): void {
    if (this.score > this.best) {
      this.best = this.score;
      this.storage.save(this.scoreKey, this.best);
    }
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}
