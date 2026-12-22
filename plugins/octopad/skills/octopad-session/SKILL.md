---
name: octopad-session
description: "Use first when the user asks for Octopad or onboarding, and as soon as the conversation concerns something the user organizes or follows over time, at work or in their own life (a company, a project, a product, code, customers, a team, plans, or their own affairs: paperwork, a move, a household), even if they never name Octopad. Loads their workspace's context and method. Also use when you are about to hand work to another session. A sub-agent opens it only when its brief grants Octopad access."
---
Version: 51.2.1

# Start an Octopad plugin session

1. Work in the workspace the user names or the context makes clear. Stay in that workspace's organization: never pick a workspace of another organization yourself.
2. Call `start_session` with this skill's `Version:` as `plugin_version` when no workspace orientation is in your context. A summary of this conversation holds none.
   Also pass `output_budget_tokens: 25000` in Codex, so Octopad sizes the orientation to what Codex takes.
   In Codex Code Mode (`functions.exec`), call `start_session` and `build_context` each alone in its cell, opened with `// @exec: {"max_output_tokens": 25000}`, and print every text block of the result: `for (const c of r.content) if (c.type === "text") text(c.text);`. A cell that prints other results beside it, or only part of the result, can cut what you read.
3. When the served methodology routes a request to a skill, load that plugin skill with your skill-loading tool by its plugin name, so it comes back after a compaction; check that it comes from this plugin beside this skill, never a personal or standalone skill of the same name. In a runtime without a skill-loading tool, read `../<skill>/SKILL.md` beside this skill instead. If you cannot load it, work from the methodology alone.

The skill router is "Situations: which skill section to read".

# Handing work to another session

When you hand work to another session that a person can answer, such as with a handoff prompt the user pastes there or a session you start or propose:

- When no task holds the work yet, agree it with the user and create its task before the handoff, as the kernel's "1. Find or create the task" says.
- Before you give the handoff, set a `status_line` on each task you hand over that says which session takes it over, and set it `todo` if it is `in_progress`: that session sets it `in_progress` when it starts the work.
- Open the handoff by asking that session to send the user the Octopad start brief before its first call. Copy the brief's form into the handoff from Octopad's connection instructions, since that session may receive them only after its first reply. If you do not have that form, ask for these parts, one short sentence per line: what it understood (why the work is needed), what it will do, how in 5 steps at most, what the user will have at the end, and Good to know (what it leaves out, decided itself or needs from the user; drop when empty). Say that it then starts, unless Octopad asks it to confirm.
- Then name the task by its title, id and workspace, or the stream by its name and workspace, and where that session works, such as the folder or branch. Say in one sentence why the work is needed, since the brief opens with it. Restate nothing else the task holds: anything that session needs and the task lacks goes on the task first.
- When the tool that starts the session asks for a goal, files or what done looks like, fill it with this handoff, never with the task's content.
- A prompt the user asks you for, to start that session themselves, takes the form they ask for, by default a few plain sentences. It still names the task and says why the work is needed, but does not ask for the start brief.
- An Octoplan supervisor gets the launch pointer and an Octoplan executor gets the brief the `octoplan` skill gives instead; an executor's task stays `in_progress`.
- A sub-agent, which no person can answer, follows the kernel's "Delegating to a sub-agent" instead.
