import { AudioManager } from '../core/audio/AudioManager';
import { AudioSettings } from '../core/audio/AudioSettings';
import { GameStorage } from '../core/storage/GameStorage';

const STORAGE_KEY = 'audio-settings';
interface SavedAudioSettings {
  music: number;
  sfx: number;
  muted: boolean;
}

export function loadAudioSettings(
  storage: GameStorage,
  defaults: SavedAudioSettings = { music: 0.7, sfx: 0.9, muted: false },
): AudioSettings {
  const saved = storage.load<unknown>(STORAGE_KEY, null);
  const settings = new AudioSettings();
  settings.music = defaults.music;
  settings.sfx = defaults.sfx;
  settings.muted = defaults.muted;
  if (saved && typeof saved === 'object') {
    const values = saved as Partial<SavedAudioSettings>;
    if (typeof values.music === 'number' && Number.isFinite(values.music))
      settings.music = values.music;
    if (typeof values.sfx === 'number' && Number.isFinite(values.sfx)) settings.sfx = values.sfx;
    if (typeof values.muted === 'boolean') settings.muted = values.muted;
  }
  return settings;
}

export function saveAudioSettings(storage: GameStorage, settings: AudioSettings): boolean {
  return storage.save<SavedAudioSettings>(STORAGE_KEY, {
    music: settings.music,
    sfx: settings.sfx,
    muted: settings.muted,
  });
}

export interface AudioSettingsOptions {
  container: HTMLElement;
  storage: GameStorage;
  audio?: AudioManager;
}

export interface AudioSettingsHandle {
  destroy(): void;
}

export function mountAudioSettings(options: AudioSettingsOptions): AudioSettingsHandle {
  const settings = options.audio?.audioSettings ?? loadAudioSettings(options.storage);
  const document = options.container.ownerDocument;
  options.container.replaceChildren();
  options.container.setAttribute('aria-label', 'Audio settings');
  const heading = document.createElement('h2');
  heading.textContent = 'Audio settings';
  options.container.append(heading);

  const music = slider(document, 'Music volume', settings.music);
  const sfx = slider(document, 'Sound effects volume', settings.sfx);
  const muteLabel = document.createElement('label');
  const mute = document.createElement('input');
  mute.type = 'checkbox';
  mute.checked = settings.muted;
  muteLabel.append(mute, document.createTextNode(' Mute all audio'));
  options.container.append(music.label, music.output, sfx.label, sfx.output, muteLabel);

  const update = (): void => {
    settings.music = Number(music.input.value);
    settings.sfx = Number(sfx.input.value);
    settings.muted = mute.checked;
    music.output.textContent = `${Math.round(settings.music * 100)}%`;
    sfx.output.textContent = `${Math.round(settings.sfx * 100)}%`;
    options.audio?.applySettings();
    saveAudioSettings(options.storage, settings);
  };
  music.input.addEventListener('input', update);
  sfx.input.addEventListener('input', update);
  mute.addEventListener('change', update);
  return { destroy: () => options.container.replaceChildren() };
}

function slider(
  document: Document,
  name: string,
  value: number,
): { label: HTMLLabelElement; input: HTMLInputElement; output: HTMLOutputElement } {
  const label = document.createElement('label');
  label.textContent = name;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '1';
  input.step = '0.01';
  input.value = String(value);
  input.setAttribute('aria-label', name);
  const output = document.createElement('output');
  output.textContent = `${Math.round(value * 100)}%`;
  label.append(input);
  return { label, input, output };
}
