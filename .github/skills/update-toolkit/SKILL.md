---
name: update-toolkit
description: Selectively adopt improvements from the original template without overwriting game-specific work.
---

# Update toolkit

Read `.github/toolkit.json` for the template URL and toolkit version. If `templateOrigin` is null, use `gh repo view --json nameWithOwner -q .nameWithOwner` and the GitHub API field `template_repository.html_url` to discover the source when available. If discovery is unavailable or empty, ask for the original template URL when updating; never invent it. Save a verified URL only after checking that recording it is appropriate for the repository's visibility. Compare the recorded version and upstream changes to skills, Copilot instructions, input, PWA, CI and developer tooling. Use a documented Git-based or selective-file update strategy; do not build a package manager. Preserve game code/assets and ask before resolving conflicts. Test after each category and record the applied version in `.github/toolkit.json` and document any manual migration steps. This skill is initially documentation-driven.
