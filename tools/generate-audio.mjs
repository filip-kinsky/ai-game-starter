/* global Buffer */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function wav(samples, sampleRate = 44100) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((value, index) =>
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(value * 32767))), index * 2),
  );
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

function tone(startHz, endHz, durationMs, sampleRate = 44100) {
  const count = Math.floor((sampleRate * durationMs) / 1000);
  return Array.from({ length: count }, (_, index) => {
    const progress = index / count;
    const frequency = startHz + (endHz - startHz) * progress;
    const envelope = Math.min(1, progress * 40) * Math.min(1, (1 - progress) * 12);
    return Math.sin((2 * Math.PI * frequency * index) / sampleRate) * envelope * 0.7;
  });
}

export function generateAudio(output) {
  const directory = join(output, 'sfx');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'laser.wav'), wav(tone(900, 180, 160)));
  writeFileSync(join(directory, 'hit.wav'), wav(tone(140, 55, 220)));
  writeFileSync(
    join(directory, 'confirm.wav'),
    wav([...tone(440, 660, 100), ...tone(660, 880, 120)]),
  );
}

function cli() {
  const args = process.argv.slice(2);
  const index = args.indexOf('--output');
  const output = resolve(index >= 0 ? args[index + 1] : 'public/assets');
  generateAudio(output);
  console.log(`Generated sound effects in ${output}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) cli();
