/* global Buffer */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let value = n;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(data) {
  let value = 0xffffffff;
  for (const byte of data) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length, 0);
  name.copy(result, 4);
  data.copy(result, 8);
  result.writeUInt32BE(crc32(Buffer.concat([name, data])), data.length + 8);
  return result;
}

function png(size, pixels) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    rows[(size * 4 + 1) * y] = 0;
    pixels.copy(rows, (size * 4 + 1) * y + 1, size * 4 * y, size * 4 * (y + 1));
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from('\x89PNG\r\n\x1a\n', 'binary'),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(rows)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function setPixel(pixels, size, x, y, color) {
  if (x >= 0 && y >= 0 && x < size && y < size) pixels.set(color, (y * size + x) * 4);
}

function makeIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const scale = size / 512;
  for (let i = 0; i < pixels.length; i += 4) pixels.set([11, 16, 32, 255], i);
  const center = size / 2;
  const radius = size * 0.31;
  for (let y = 0; y < size; y += 1)
    for (let x = 0; x < size; x += 1) {
      const distance = Math.hypot(x - center, y - center);
      if (distance > radius - size * 0.025 && distance < radius + size * 0.025)
        setPixel(pixels, size, x, y, [55, 220, 255, 255]);
    }
  const points = [
    [0, -0.22],
    [0.07, -0.04],
    [0.22, 0],
    [0.07, 0.04],
    [0, 0.22],
    [-0.07, 0.04],
    [-0.22, 0],
    [-0.07, -0.04],
  ];
  for (let y = Math.floor(center - size * 0.25); y <= center + size * 0.25; y += 1)
    for (let x = Math.floor(center - size * 0.25); x <= center + size * 0.25; x += 1) {
      const px = (x - center) / size;
      const py = (y - center) / size;
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i];
        const [xj, yj] = points[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) setPixel(pixels, size, x, y, [230, 250, 255, 255]);
    }
  for (let i = 0; i < 5; i += 1)
    setPixel(pixels, size, center - 2 * scale + i, center + size * 0.28, [255, 150, 65, 255]);
  return pixels;
}

export function generatePwaIcons(output = 'public') {
  for (const size of [192, 512]) {
    const file = `${resolve(output)}/pwa-${size}x${size}.png`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, png(size, makeIcon(size)));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) generatePwaIcons(process.argv[2] ?? 'public');
