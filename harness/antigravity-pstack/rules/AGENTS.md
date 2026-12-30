# pstack (Antigravity Adapter)

When executing any skill from this plugin, first consult `docs/harness/antigravity.md` inside this plugin folder to map Cursor tool names, subagent fields, and paths to Antigravity equivalents.

- Do not pass Cursor model slugs (e.g. `claude-opus-5-5-xhigh-fast`) to `invoke_subagent`; use `Model: "inherit"` unless the user asks otherwise.
- Map `Task` → `invoke_subagent`, `AskQuestion` → `ask_question`, todolist → `update_steps`, and `resume` → `send_message`.
- Skip Cursor-only features (`automations/benny`, Bugbot triggers, `cursor-team-kit`) with a one-line note and continue.
- For UI/browser verification, use the `browser` subagent or Chrome DevTools MCP when available.
