import { describe, expect, it } from 'vitest';
import { installPromptMessage } from '../../src/ui/pwaInstall';

describe('PWA install guidance', () => {
  it('explains both supported and unavailable install prompt states', () => {
    expect(installPromptMessage(true)).toContain('Install');
    expect(installPromptMessage(false)).toContain('browser prompt is unavailable');
  });
});
