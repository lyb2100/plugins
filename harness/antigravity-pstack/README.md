# antigravity-pstack (Draft)

Generated Antigravity plugin bundle adapted from [`pstack`](../../pstack/) `v0.15.51` (60 skills).

> **Status:** Draft only — **not installed or enabled** in `.agents/` or `~/.gemini/config/`.
> `plugin.json` also sets `"disabled": true` so it remains off by default even if copied into a `plugins/` directory.

## Layout

```text
harness/antigravity-pstack/
├── plugin.json                  # Antigravity plugin manifest (disabled: true)
├── rules/AGENTS.md              # Harness adapter rule (active only when enabled)
├── docs/harness/antigravity.md  # Cursor → Antigravity mapping table
├── agents/                      # Adapted subagent prompt definitions
├── skills/                      # 60 skills (sibling paths preserved)
└── LICENSE
```

## Regenerate after upstream sync

```bash
node scripts/generate-antigravity-pstack.mjs
```

Pass `--auto-invoke` if you also want to strip `disable-model-invocation: true` from skill frontmatter.

## What was adapted

* Added `plugin.json` matching Antigravity's plugin format (with `"disabled": true`).
* Added `rules/AGENTS.md` and `docs/harness/antigravity.md` mapping Cursor tools, subagent fields, paths, and Cursor-only features to Antigravity.
* Stripped Cursor UI-only frontmatter keys (`icon`, `color`) from `SKILL.md` files while keeping sibling directory references (`../<name>/SKILL.md`) intact.
* Stripped Cursor-specific `model:` / `is_background:` fields from `agents/*.md` and replaced `~/.cursor/plugins/` lookup instructions in `poteto-agent.md`.
* Excluded Cursor-only `automations/benny`.

## How to apply later (when you are ready)

Copy or symlink this folder into your workspace or global plugins directory:

* Workspace: `.agents/plugins/pstack/`
* Global: `~/.gemini/config/plugins/pstack/`

Then remove `"disabled": true` in `plugin.json` (or enable it in Antigravity plugin settings / `config.json`).
