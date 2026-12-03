# Agent skills

`.github/skills/` is the canonical source for repository skills because GitHub Copilot discovers it. Codex installations that discover `.agents/skills/` can use the provided sync helper to copy the same directories without maintaining a second hand-edited definition:

```bash
node .github/skills/sync-skills.mjs
```

Run it after adding or changing a skill, then review the generated `.agents/skills` diff. Each copied directory receives a marker file; only directories carrying that marker are replaced on a later sync. Existing `.agents/skills/<name>` directories without the marker are skipped and reported, so user-authored Codex skills are not destroyed. It is intentionally a copy, not a symlink, so it works on Windows, macOS, Linux and normal Git checkouts. CI runs the helper and unit tests that validate required skill frontmatter and verify synchronization, updates, and preservation of user-authored skill directories.

Every skill has a `SKILL.md` with YAML frontmatter (`name`, `description`) and keeps deeper references/scripts local to its directory. Load only the selected skill to preserve context.
