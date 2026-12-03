import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const marker = '.ai-game-starter-generated';

export async function syncSkills(source, target, log = console) {
  const entries = await readdir(source, { withFileTypes: true });
  await mkdir(target, { recursive: true });
  let synced = 0;
  let skipped = 0;
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const from = join(source, entry.name);
    const to = join(target, entry.name);
    try {
      await readFile(join(to, marker));
    } catch {
      try {
        await readFile(to);
        throw new Error(`Cannot sync ${entry.name}: target skill is a file.`);
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('Cannot sync')) throw error;
        if ((await readdir(target)).includes(entry.name)) {
          log.warn(`Skipped existing user-authored skill: ${entry.name}`);
          skipped++;
          continue;
        }
      }
    }
    await rm(to, { recursive: true, force: true });
    await cp(from, to, { recursive: true });
    await writeFile(
      join(to, marker),
      'Generated from .github/skills; edit the canonical source instead.\n',
    );
    synced++;
  }
  return { synced, skipped };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
  const source = join(root, '.github', 'skills');
  const target = join(root, '.agents', 'skills');
  const result = await syncSkills(source, target);
  console.log(
    `Synced ${result.synced} skills to ${target}${result.skipped ? `; skipped ${result.skipped} user-authored skills` : ''}`,
  );
}
