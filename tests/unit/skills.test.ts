import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { syncProjectSkills, syncSkills } from '../../.github/skills/sync-skills.mjs';

const required = [
  'welcome',
  'build-demo-game',
  'new-game',
  'create-3d-game',
  'iterate-game',
  'playtest-game',
  'debug-game',
  'improve-game-feel',
  'test-on-phone',
  'publish-game',
  'generate-sprites',
  'generate-images',
  'generate-audio',
  'find-assets',
  'generate-3d-models',
  'save-checkpoint',
  'learn-code',
  'optimize-game',
  'update-toolkit',
  'validate-toolkit',
];

describe('agent skills', () => {
  it('has valid matching frontmatter and useful descriptions for every required skill', async () => {
    for (const name of required) {
      const source = await readFile(
        join(process.cwd(), '.github', 'skills', name, 'SKILL.md'),
        'utf8',
      );
      const frontmatter = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? '';
      const skillName = /^name:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim();
      const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim();
      expect(skillName, `${name} frontmatter name`).toBe(name);
      expect(description, `${name} description`).toMatch(/^.{20,}$/);
    }
  });

  it('syncs generated skills while preserving user-authored directories', async () => {
    const root = await mkdtemp(join(tmpdir(), 'ai-game-skills-'));
    try {
      const source = join(root, 'source');
      const target = join(root, 'target');
      await mkdir(join(source, 'generated'), { recursive: true });
      await writeFile(join(source, 'generated', 'SKILL.md'), 'generated-v1');
      await mkdir(join(source, 'custom'), { recursive: true });
      await writeFile(join(source, 'custom', 'SKILL.md'), 'canonical-custom');
      await mkdir(join(target, 'generated'), { recursive: true });
      await writeFile(join(target, 'generated', '.ai-game-starter-generated'), 'marker');
      await writeFile(join(target, 'generated', 'SKILL.md'), 'old');
      await mkdir(join(target, 'custom'), { recursive: true });
      await writeFile(join(target, 'custom', 'SKILL.md'), 'user-authored');

      const first = await syncSkills(source, target, { warn: () => undefined });
      expect(first).toEqual({ synced: 1, skipped: 1 });
      expect(await readFile(join(target, 'generated', 'SKILL.md'), 'utf8')).toBe('generated-v1');
      expect(await readFile(join(target, 'custom', 'SKILL.md'), 'utf8')).toBe('user-authored');

      await writeFile(join(source, 'generated', 'SKILL.md'), 'generated-v2');
      const second = await syncSkills(source, target, { warn: () => undefined });
      expect(second.synced).toBe(1);
      expect(await readFile(join(target, 'generated', 'SKILL.md'), 'utf8')).toBe('generated-v2');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
  it('makes project skills available to both Codex and Claude without replacing user skills', async () => {
    const root = await mkdtemp(join(tmpdir(), 'ai-game-skills-cli-'));
    try {
      const source = join(root, '.github', 'skills');
      await mkdir(join(source, 'welcome'), { recursive: true });
      await writeFile(join(source, 'welcome', 'SKILL.md'), 'shared skill');
      await mkdir(join(source, 'custom'));
      await writeFile(join(source, 'custom', 'SKILL.md'), 'canonical skill');
      for (const agent of ['.agents', '.claude']) {
        await mkdir(join(root, agent, 'skills', 'custom'), { recursive: true });
        await writeFile(join(root, agent, 'skills', 'custom', 'SKILL.md'), 'user skill');
      }
      await syncProjectSkills(root, { warn: () => undefined, log: () => undefined });
      for (const agent of ['.agents', '.claude']) {
        expect(await readFile(join(root, agent, 'skills', 'welcome', 'SKILL.md'), 'utf8')).toBe(
          'shared skill',
        );
        expect(await readFile(join(root, agent, 'skills', 'custom', 'SKILL.md'), 'utf8')).toBe(
          'user skill',
        );
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
