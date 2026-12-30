# pstack in Antigravity

pstack skills use Cursor names. In Antigravity, read this file once per session, then map each Cursor name in a skill with the tables below. `<pstack>` means the plugin folder that holds `skills/`, `rules/`, and `docs/`. If a Cursor field has no row, drop it and say so. Never pass a field or value the tool schema rejects.

## Tools

| Cursor | Antigravity |
| --- | --- |
| `Task` | `invoke_subagent` (register reusable roles via `define_subagent` when needed) |
| `AskQuestion` | `ask_question` |
| Open a todolist, or copy steps into the todolist tool | `update_steps` |
| Run another pstack skill (`/name` or "the **name** skill") | `lookup_skill` / `lookup_skills`, or `view_file` on `<pstack>/skills/<name>/SKILL.md` |
| `Grep`, `Glob` | `run_command` with `rg` / `find` |
| `Read`, `Write`, `Edit` | `view_file`, `write_to_file`, `replace_file_content` |
| `Shell` / `Bash` | `run_command` |

## Subagent fields

| Cursor | Antigravity |
| --- | --- |
| `subagent_type: generalPurpose` | `TypeName: "self"` (or `"research"` for read-only exploration) |
| `poteto-agent`, `comment-sicko` | Define via `define_subagent` using `<pstack>/agents/poteto-agent.md` or `comment-sicko.md`, or spawn `"self"` whose kickoff first reads `<pstack>/skills/poteto-mode/worker.md` and `SKILL.md` |
| The `model:` line in `poteto-agent`'s file | Holds a Cursor slug. Omit or pass `Model: "inherit"` unless the user explicitly asks for another tier. |
| `readonly: true` | `TypeName: "research"`, or `"self"` with an explicit "do not edit files" instruction and check `git status` afterward |
| `readonly: false` | `TypeName: "self"` |
| `environment: "cloud"` / `cloud_base_branch` | Drop when the remote environment only allows `Workspace: "inherit"`. Tell the worker which branch or commit to inspect. |
| `run_in_background: true` | Omit. `invoke_subagent` runs in the background by default and wakes up on completion. |
| `resume` | `send_message` with the existing subagent's `conversationId` |
| `file_attachments` | List absolute paths in the `Prompt` |

## Models

Antigravity uses `Model: "inherit"` by default for subagents. Cursor model slugs (`claude-opus-5-5-xhigh-fast`, `claude-fable-5-2-high`, `gemini-4-neon-xhigh`, etc.) do not map directly to Antigravity's tool schema. Treat any `pstack-models.mdc` role mapping as advisory and omit Cursor slugs on `invoke_subagent` calls.

## Paths

| Cursor | Antigravity |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.agents/skills/`, `~/.gemini/config/skills/` |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | `.agents/plugins/` or `~/.gemini/config/plugins/`, `plugin.json` |
| `.cursor/rules/*.mdc`, always-applied rules | `AGENTS.md`, `GEMINI.md`, or `.agents/rules/*.md` (and `rules/AGENTS.md` inside a plugin) |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `<pstack>/<path>` when present locally |

## Cursor-only features

Antigravity does not ship Cursor Automations (`automations/benny`), Bugbot, Cursor cloud agents, or `cursor-team-kit` (`/deslop`, `control-ui`, `control-cli`).

| Cursor | Antigravity |
| --- | --- |
| Cursor Automations / routines / webhooks | Skip with a one-line note (`Skipped in Antigravity: <step>. <reason>.`). For scheduled tasks, suggest `/schedule`. |
| Bugbot | Treat Bugbot PR comments as ordinary review threads via `gh`; skip steps that start/configure Bugbot. |
| `control-ui` / browser verification | Use the `browser` subagent or Chrome DevTools MCP when available. |
| `cursor-team-kit` (`/deslop`, `control-cli`) | Skip with a one-line note, or perform equivalent verification via `run_command`. |
| Built-in PR tool | Use `gh` CLI (`gh pr create`, `gh pr view`, etc.). |
