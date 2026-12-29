# AGENTS.md — Elementary Theme

Tool-agnostic brief for AI coding agents (Claude Code, Copilot coding agent, Codex). A custom WordPress **block theme** built on `rtcamp/wp-primitives` (in `vendor-prefixed/`, prefixed by Strauss with `extra.strauss.namespace_prefix` from `composer.json`).

## Authoritative rules

The review rules ARE the coding rules: the same files Copilot reviews against. Follow them when writing code; they hold the full detail:

- `.github/instructions/primitives-php.instructions.md`: framework architecture, security, testing, and the do/don't flags. Shipped from `rtcamp/wp-primitives`; the committed copy is refreshed by `npm run sync-ai`, which also runs on `npm install`. Commit it when it changes after a framework upgrade.
- `.github/instructions/structure.instructions.md`: theme layout and wiring.
- `.github/copilot-instructions.md`: overview + conventions.

## Key principles (full detail in the files above)

- **TDD**: write the failing PHPUnit test first (`tests/php/` mirrors `inc/`), then code.
- **Don't default to Singleton.** Hook WordPress via the framework `Loader` + `Registrable`; use `Shareable` only when an instance must be retrieved later via `get_shared()`. `Singleton` is for `Main` only.
- **Extend the framework abstracts** (e.g. an options page → `AbstractSettingsPage`) instead of hand-rolling registration.
- **Prefer `theme.json` / block patterns / template parts** over hardcoded markup or styling in PHP.
- **WordPress security**: escape/sanitize, nonce + `current_user_can()` before mutations, `$wpdb->prepare()`, a real REST `permission_callback`.
- `declare( strict_types = 1 );`, full types, `@package`/`@since`, `static::` not `self::`, PSR-4 (namespace === dir).

## Structure

`inc/` (PSR-4 `rtCamp\Theme\Elementary\`): `Main.php` (boot), `Core/` (`ThemeSetup`/`Menu`/`Assets`, implement `Registrable`), `Modules/`. `Main::CLASSES` lists classes directly (no `AbstractModule` grouping yet). Block config in `theme.json`, `templates/`, `parts/`, `patterns/`, `styles/`. Text domain `elementary-theme`. `tests/php/` mirrors `inc/`; `inc/Modules/` classes are scaffolding; delete unused.

To add a feature: write the test, implement `Registrable` (or extend an abstract), add its `::class` to `Main::CLASSES`.

## AI tooling

The two core tasks, **init** (set up / manage the theme) and **scaffold** (add one
feature, TDD-first), exist for both assistants and must stay in step:

- **Claude Code:** skills in `.claude/skills/` (`init`, `scaffold`, `setup`). Index: `.claude/skills/README.md`.
- **GitHub Copilot:** prompt files in `.github/prompts/` (`init`, `scaffold`), invoked as `/init` and `/scaffold` in Copilot Chat.
- Both follow this file and the path-scoped rules. `scaffold` / `setup` track `@rtcamp/wp-tooling`; framework instructions re-sync with `npm run sync-ai`.

## Guardrails (all AI tools) - BASE, non-negotiable

- **Never run history- or remote-affecting `git`/`gh`.** No `commit`, `push`, `branch -D`, `reset --hard`, `rebase`, `tag`, `git add` for a commit, PR create/merge, issue/PR comment, `gh secret set`, or any write to a remote or to git history. Surface every one of those as a developer action: print the exact command for the developer to run. Read/setup git is allowed: `git clone`, `git checkout`, `git status`, `git diff` may run with consent.
- **Never do a destructive operation outside this theme directory.** Do not delete or overwrite existing files in sibling repos (`../wp-tooling`, `../wp-primitives`, ...) or anywhere else on disk. Cloning a NEW sibling that does not already exist is additive and allowed; modifying or removing existing out-of-repo content is not.
- Never run a package manager (`npm install`, `composer require/update`) or a build (`npm run build:*`) without explicit consent; print the command instead. The one consented exception is `npm run init` (the theme's own setup script, on a clean tree). In-repo install steps may run with consent.
- Never read, log, or transmit secret values.
- Never apply cross-file wiring without showing the diff and getting consent.
