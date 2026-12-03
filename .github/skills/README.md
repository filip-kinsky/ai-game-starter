# Agent skills

`.github/skills/` is the canonical source for repository skills because GitHub Copilot discovers it. The sync helper copies the same directories to `.agents/skills/` for Codex and `.claude/skills/` for Claude Code without maintaining separate hand-edited definitions:

```bash
node .github/skills/sync-skills.mjs
```

Run it after adding or changing a skill, then check the generated `.agents/skills/` and `.claude/skills/` directories. Each copied directory receives a marker file; only directories carrying that marker are replaced on a later sync. Existing skill directories without the marker are skipped and reported in both destinations, so user-authored skills are not destroyed. Both destination directories are Git-ignored; force-add individual user-authored files if you want to track them. It is intentionally a copy, not a symlink, so it works on Windows, macOS, Linux and normal Git checkouts. CI runs the helper and unit tests that validate required skill frontmatter and verify synchronization, updates, and preservation of user-authored skill directories.

Every skill has a `SKILL.md` with YAML frontmatter (`name`, `description`) and keeps deeper references/scripts local to its directory. Load only the selected skill to preserve context.
