#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcRoot = path.join(repoRoot, "pstack");
const outRoot = path.join(repoRoot, "harness", "antigravity-pstack");

const stripDisableModelInvocation = process.argv.includes("--auto-invoke");

function cleanSkillFrontmatter(content) {
  if (!content.startsWith("---\n")) return content;
  const endIdx = content.indexOf("\n---\n", 4);
  if (endIdx === -1) return content;

  const fmLines = content.slice(4, endIdx).split("\n");
  const body = content.slice(endIdx + 5);

  const filtered = fmLines.filter((line) => {
    if (/^(icon|color):/.test(line)) return false;
    if (stripDisableModelInvocation && /^disable-model-invocation:/.test(line)) {
      return false;
    }
    return true;
  });

  return `---\n${filtered.join("\n")}\n---\n${body}`;
}

function adaptAgentFile(fileName, content) {
  let result = content;
  if (result.startsWith("---\n")) {
    const endIdx = result.indexOf("\n---\n", 4);
    if (endIdx !== -1) {
      const fmLines = result
        .slice(4, endIdx)
        .split("\n")
        .filter((line) => !/^(model|is_background):/.test(line));
      result = `---\n${fmLines.join("\n")}\n---\n${result.slice(endIdx + 5)}`;
    }
  }
  if (fileName === "poteto-agent.md") {
    result = result.replace(
      /search `~\/\.cursor\/plugins\/` for a file whose path ends in `skills\/poteto-mode\/SKILL\.md`\. If more than one file matches, use the copy whose `\.cursor-plugin\/plugin\.json` has the highest `version`\./,
      "read `<pstack>/skills/poteto-mode/SKILL.md` (where `<pstack>` is the `antigravity-pstack` plugin root)."
    );
  }
  return result;
}

function copyDir(src, dst, transformFile) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, dstPath, transformFile);
    } else if (entry.isFile()) {
      if (transformFile) {
        const content = fs.readFileSync(srcPath, "utf8");
        const transformed = transformFile(srcPath, entry.name, content);
        fs.writeFileSync(dstPath, transformed, "utf8");
      } else {
        fs.copyFileSync(srcPath, dstPath);
      }
    }
  }
}

const sourceMeta = JSON.parse(
  fs.readFileSync(path.join(srcRoot, "plugin.json"), "utf8")
);

fs.rmSync(outRoot, { recursive: true, force: true });
fs.mkdirSync(outRoot, { recursive: true });

// 1. Antigravity plugin.json (ships disabled by default until user enables it)
const pluginManifest = {
  name: "pstack",
  version: sourceMeta.version,
  description: sourceMeta.description,
  author: sourceMeta.author,
  homepage: sourceMeta.homepage,
  repository: sourceMeta.repository,
  disabled: true,
};
fs.writeFileSync(
  path.join(outRoot, "plugin.json"),
  JSON.stringify(pluginManifest, null, 2) + "\n",
  "utf8"
);

// 2. Skills (preserve sibling structure so ../<skill>/SKILL.md links stay valid)
copyDir(
  path.join(srcRoot, "skills"),
  path.join(outRoot, "skills"),
  (_srcPath, name, content) =>
    name === "SKILL.md" ? cleanSkillFrontmatter(content) : content
);

// 3. Agents (reference subagent definitions with Cursor slugs removed)
copyDir(
  path.join(srcRoot, "agents"),
  path.join(outRoot, "agents"),
  (_srcPath, name, content) => adaptAgentFile(name, content)
);

// 4. Harness guide & License
fs.mkdirSync(path.join(outRoot, "docs", "harness"), { recursive: true });
fs.copyFileSync(
  path.join(srcRoot, "docs", "harness", "antigravity.md"),
  path.join(outRoot, "docs", "harness", "antigravity.md")
);
fs.copyFileSync(path.join(srcRoot, "LICENSE"), path.join(outRoot, "LICENSE"));

// 5. Plugin rules/AGENTS.md (only active once the user enables this plugin)
fs.mkdirSync(path.join(outRoot, "rules"), { recursive: true });
const rulesAgentsMd = `# pstack (Antigravity Adapter)

When executing any skill from this plugin, first consult \`docs/harness/antigravity.md\` inside this plugin folder to map Cursor tool names, subagent fields, and paths to Antigravity equivalents.

- Do not pass Cursor model slugs (e.g. \`claude-opus-5-5-xhigh-fast\`) to \`invoke_subagent\`; use \`Model: "inherit"\` unless the user asks otherwise.
- Map \`Task\` → \`invoke_subagent\`, \`AskQuestion\` → \`ask_question\`, todolist → \`update_steps\`, and \`resume\` → \`send_message\`.
- Skip Cursor-only features (\`automations/benny\`, Bugbot triggers, \`cursor-team-kit\`) with a one-line note and continue.
- For UI/browser verification, use the \`browser\` subagent or Chrome DevTools MCP when available.
`;
fs.writeFileSync(path.join(outRoot, "rules", "AGENTS.md"), rulesAgentsMd, "utf8");

// 6. README.md
const skillCount = fs
  .readdirSync(path.join(outRoot, "skills"), { withFileTypes: true })
  .filter((e) => e.isDirectory()).length;

const readme = `# antigravity-pstack (Draft)

Generated Antigravity plugin bundle adapted from [\`pstack\`](../../pstack/) \`v${sourceMeta.version}\` (${skillCount} skills).

> **Status:** Draft only — **not installed or enabled** in \`.agents/\` or \`~/.gemini/config/\`.
> \`plugin.json\` also sets \`"disabled": true\` so it remains off by default even if copied into a \`plugins/\` directory.

## Layout

\`\`\`text
harness/antigravity-pstack/
├── plugin.json                  # Antigravity plugin manifest (disabled: true)
├── rules/AGENTS.md              # Harness adapter rule (active only when enabled)
├── docs/harness/antigravity.md  # Cursor → Antigravity mapping table
├── agents/                      # Adapted subagent prompt definitions
├── skills/                      # ${skillCount} skills (sibling paths preserved)
└── LICENSE
\`\`\`

## Regenerate after upstream sync

\`\`\`bash
node scripts/generate-antigravity-pstack.mjs
\`\`\`

Pass \`--auto-invoke\` if you also want to strip \`disable-model-invocation: true\` from skill frontmatter.

## What was adapted

* Added \`plugin.json\` matching Antigravity's plugin format (with \`"disabled": true\`).
* Added \`rules/AGENTS.md\` and \`docs/harness/antigravity.md\` mapping Cursor tools, subagent fields, paths, and Cursor-only features to Antigravity.
* Stripped Cursor UI-only frontmatter keys (\`icon\`, \`color\`) from \`SKILL.md\` files while keeping sibling directory references (\`../<name>/SKILL.md\`) intact.
* Stripped Cursor-specific \`model:\` / \`is_background:\` fields from \`agents/*.md\` and replaced \`~/.cursor/plugins/\` lookup instructions in \`poteto-agent.md\`.
* Excluded Cursor-only \`automations/benny\`.

## How to apply later (when you are ready)

Copy or symlink this folder into your workspace or global plugins directory:

* Workspace: \`.agents/plugins/pstack/\`
* Global: \`~/.gemini/config/plugins/pstack/\`

Then remove \`"disabled": true\` in \`plugin.json\` (or enable it in Antigravity plugin settings / \`config.json\`).
`;
fs.writeFileSync(path.join(outRoot, "README.md"), readme, "utf8");

console.log(
  `Generated ${path.relative(repoRoot, outRoot)} (${skillCount} skills) from pstack v${sourceMeta.version}`
);
