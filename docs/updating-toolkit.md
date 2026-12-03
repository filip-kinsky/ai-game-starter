# Updating a game made from this template

GitHub template repositories do not automatically send later fixes to games created from them. The `update-toolkit` skill can help review and selectively adopt changes; it should not replace the game wholesale.

1. Commit or otherwise back up the working game. Check `git status` and resolve or preserve existing changes before starting.
2. Inspect `.github/toolkit.json` for the recorded toolkit version and `templateOrigin`. If the origin is `null`, use the source repository only after verifying it. The GitHub API may provide the source through `template_repository.html_url`; a private or unavailable source may not be discoverable. Ask the repository owner if needed. Do not copy a private source URL into a public repository without permission.
3. Add a Git remote named `template` using the verified URL, then fetch it. For example, replace `<verified-template-url>` in the first command with the actual URL:

   ```bash
   git remote add template <verified-template-url>
   git fetch template
   ```

   If a `template` remote already exists, inspect `git remote -v` and use the correct existing remote; do not overwrite it. Fetching requires read access to the source repository.

4. Determine the source's default branch, then compare the affected files. For a source branch named `main`, these read-only commands show history and differences:

   ```bash
   git log --oneline template/main -- .github/skills src/core .github/workflows tools
   git diff HEAD template/main -- .github/skills .github/copilot-instructions.md src/core .github/workflows tools
   ```

   Use the actual default branch if it is not `main`. Review PWA configuration, dependencies, and documentation as well when the upstream change needs them. A difference is not automatically safe to apply: the game may have intentional customizations.

5. Apply selected changes in small groups, preserving game scenes, assets, metadata, saved-data compatibility, and unrelated edits. Resolve conflicts deliberately. Run relevant tests after each group; for input or PWA changes, include browser, production subpath, and offline checks as described in [testing](testing.md). Test the game itself, not just the toolkit files.
6. Record the upstream version or revision actually applied in the game’s change notes and update the version in `.github/toolkit.json` when appropriate. Keep `templateOrigin` null if publishing it would reveal a private source. Record manual migration steps and any changes intentionally deferred.

For an AI-assisted update, ask the agent to invoke `update-toolkit` and review the proposed diff before accepting changes. The workflow is selective and Git-based; it does not install a separate package manager or automatically merge upstream changes.
