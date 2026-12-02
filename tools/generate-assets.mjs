/* global Buffer */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const result = Buffer.alloc(12 + data.length);
  result.writeUInt32BE(data.length, 0);
  name.copy(result, 4);
  data.copy(result, 8);
  result.writeUInt32BE(crc32(Buffer.concat([name, data])), data.length + 8);
  return result;
}

function png(width, height, pixels) {
  const scanlines = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    scanlines[(width * 4 + 1) * y] = 0;
    pixels.copy(scanlines, (width * 4 + 1) * y + 1, width * 4 * y, width * 4 * (y + 1));
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from('\x89PNG\r\n\x1a\n', 'binary'),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function random(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function canvas(width, height, fill) {
  const pixels = Buffer.alloc(width * height * 4, 0);
  for (let i = 0; i < pixels.length; i += 4) pixels.set(fill, i);
  return pixels;
}

function pixel(pixels, width, x, y, color) {
  if (x < 0 || y < 0 || x >= width) return;
  pixels.set(color, (y * width + x) * 4);
}

function writePng(file, width, height, pixels) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, png(width, height, pixels));
}

export function generateAssets(output, seed = 1) {
  const next = random(seed);
  const ship = canvas(32, 32, [0, 0, 0, 0]);
  const cyan = [55, 220, 255, 255];
  const white = [230, 250, 255, 255];
  for (let y = 4; y < 28; y += 1)
    for (let x = 4; x < 28; x += 1) {
      const distance = Math.abs(x - 16) + Math.abs(y - 16) * 0.6;
      if (distance < 15 && (x + y) % 3 !== 0) pixel(ship, 32, x, y, distance < 7 ? white : cyan);
    }
  writePng(join(output, 'sprites', 'ship.png'), 32, 32, ship);
  const background = canvas(320, 180, [5, 9, 28, 255]);
  for (let i = 0; i < 80; i += 1) {
    const x = Math.floor(next() * 320);
    const y = Math.floor(next() * 180);
    const brightness = 90 + Math.floor(next() * 150);
    pixel(background, 320, x, y, [brightness, brightness, 255, 255]);
  }
  writePng(join(output, 'images', 'space.png'), 320, 180, background);
}

function cli() {
  const args = process.argv.slice(2);
  const outputIndex = args.indexOf('--output');
  const output = resolve(outputIndex >= 0 ? args[outputIndex + 1] : 'public/assets');
  const seedIndex = args.indexOf('--seed');
  const seed = seedIndex >= 0 ? Number(args[seedIndex + 1]) : 1;
  generateAssets(output, Number.isFinite(seed) ? seed : 1);
  console.log(`Generated sprites and backgrounds in ${output}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) cli();
