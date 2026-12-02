import { AudioSettings } from './AudioSettings';

type AudioChannel = 'music' | 'sfx';
type AudioContextFactory = () => AudioContext;

function defaultContext(): AudioContext {
  const Constructor =
    globalThis.AudioContext ??
    (globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Constructor) throw new Error('Web Audio API is unavailable');
  return new Constructor();
}

/** Small Web Audio adapter. Call activate from a user gesture before playback. */
export class AudioManager {
  private context: AudioContext | undefined;
  private readonly factory: AudioContextFactory;
  private readonly settings: AudioSettings;
  private musicGain?: GainNode;
  private sfxGain?: GainNode;

  constructor(factory: AudioContextFactory = defaultContext, settings = new AudioSettings()) {
    this.factory = factory;
    this.settings = settings;
  }

  state(): AudioContextState | 'unavailable' {
    return this.context?.state ?? 'suspended';
  }

  get audioSettings(): AudioSettings {
    return this.settings;
  }

  async activate(): Promise<boolean> {
    try {
      this.context ??= this.factory();
      this.musicGain ??= this.createGain();
      this.sfxGain ??= this.createGain();
      this.applySettings();
      if (this.context.state === 'suspended') await this.context.resume();
      return true;
    } catch {
      return false;
    }
  }

  applySettings(): void {
    if (this.musicGain) this.musicGain.gain.value = this.settings.effective('music');
    if (this.sfxGain) this.sfxGain.gain.value = this.settings.effective('sfx');
  }

  play(buffer: AudioBuffer, channel: AudioChannel): boolean {
    try {
      if (!this.context || !this.musicGain || !this.sfxGain) return false;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(channel === 'music' ? this.musicGain : this.sfxGain);
      source.start();
      return true;
    } catch {
      return false;
    }
  }

  private createGain(): GainNode {
    const gain = this.context!.createGain();
    gain.connect(this.context!.destination);
    return gain;
  }
}
