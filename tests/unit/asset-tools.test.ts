import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateAssets } from '../../tools/generate-assets.mjs';
import { generateAudio } from '../../tools/generate-audio.mjs';

describe('asset generators', () => {
  it('generates deterministic PNG sprite and background assets', () => {
    const output = mkdtempSync(join(tmpdir(), 'ai-game-assets-'));
    try {
      generateAssets(output, 7);
      const sprite = readFileSync(join(output, 'sprites', 'ship.png'));
      const background = readFileSync(join(output, 'images', 'space.png'));
      expect(sprite.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(background.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      const first = sprite.toString('hex');
      generateAssets(output, 7);
      expect(readFileSync(join(output, 'sprites', 'ship.png')).toString('hex')).toBe(first);
    } finally {
      rmSync(output, { recursive: true, force: true });
    }
  });

  it('generates valid PCM WAV sound effects', () => {
    const output = mkdtempSync(join(tmpdir(), 'ai-game-audio-'));
    try {
      generateAudio(output);
      const wav = readFileSync(join(output, 'sfx', 'laser.wav'));
      expect(wav.subarray(0, 4).toString()).toBe('RIFF');
      expect(wav.subarray(8, 12).toString()).toBe('WAVE');
      expect(wav.readUInt16LE(20)).toBe(1);
      expect(wav.readUInt16LE(22)).toBe(1);
      expect(wav.readUInt32LE(24)).toBe(44100);
    } finally {
      rmSync(output, { recursive: true, force: true });
    }
  });
});
