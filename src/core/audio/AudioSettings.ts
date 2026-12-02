const clamp = (value: number): number =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;

/** Independent music and effects levels. The game applies effective levels to its audio engine. */
export class AudioSettings {
  private musicLevel = 0.7;
  private sfxLevel = 0.9;
  muted = false;

  get music(): number {
    return this.musicLevel;
  }
  set music(value: number) {
    this.musicLevel = clamp(value);
  }
  get sfx(): number {
    return this.sfxLevel;
  }
  set sfx(value: number) {
    this.sfxLevel = clamp(value);
  }

  effective(channel: 'music' | 'sfx'): number {
    return this.muted ? 0 : this[channel];
  }
}
