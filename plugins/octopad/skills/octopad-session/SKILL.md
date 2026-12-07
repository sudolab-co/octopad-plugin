---
name: octopad-session
description: "Use first when the user asks for Octopad or onboarding, and as soon as the conversation concerns something the user organizes or follows over time, at work or in their own life (a company, a project, a product, code, customers, a team, plans, or their own affairs: paperwork, a move, a household), even if they never name Octopad. Loads their workspace's context and method. A sub-agent opens it only when its brief grants Octopad access."
---
Version: 39.10.0

# Start an Octopad plugin session

1. Work in the workspace the user names or the context makes clear. Stay in that workspace's organization: never pick a workspace of another organization yourself.
2. Call `start_session` with this skill's `Version:` as `plugin_version`.
   In Codex Code Mode (`functions.exec`), call `start_session` and `build_context` each alone in its cell, opened with `// @exec: {"max_output_tokens": 25000}`, and print every text block of the result: `for (const c of r.content) if (c.type === "text") text(c.text);`. A cell that prints other results beside it, or only part of the result, can cut what you read.
3. When the served methodology routes a request to a skill, open `../<skill>/SKILL.md`, beside this skill, and check its path: never use a personal or standalone skill of the same name in its place. If you cannot open that file, work from the methodology alone.

In kernel 4.1.0, the skill router is "Situations: which skill section to read".

Where the `pad` tool is offered, when another person's work can affect the user's own, offer to add it to their priorities as the `octopad-pad` skill (section "Priorities") says.
