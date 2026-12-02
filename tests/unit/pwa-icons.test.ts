import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const publicRoot = join(process.cwd(), 'public');

function pngSize(file: string): [number, number] {
  const data = readFileSync(file);
  expect(data.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

describe('PWA icons', () => {
  it('ships both manifest-referenced icon sizes', () => {
    expect(existsSync(join(publicRoot, 'pwa-192x192.png'))).toBe(true);
    expect(existsSync(join(publicRoot, 'pwa-512x512.png'))).toBe(true);
    expect(pngSize(join(publicRoot, 'pwa-192x192.png'))).toEqual([192, 192]);
    expect(pngSize(join(publicRoot, 'pwa-512x512.png'))).toEqual([512, 512]);
  });

  it('keeps icon names aligned with the Vite PWA manifest', () => {
    const config = readFileSync(join(process.cwd(), 'vite.config.ts'), 'utf8');
    expect(config).toContain("src: 'pwa-192x192.png'");
    expect(config).toContain("src: 'pwa-512x512.png'");
    expect(config).toContain("purpose: 'maskable'");
  });
});
