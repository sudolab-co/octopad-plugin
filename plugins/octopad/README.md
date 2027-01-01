# Octopad

Turn your AI into a real work partner. Octopad holds your structured work and project knowledge in one shared workspace, under one method that guides how your AIs plan, execute, capture, and close work. Before a task, your AI requests a bounded briefing from Octopad (the task, its dependencies, prior decisions, and related pages), so every session builds on the last without repeating context.

## Key features

- **One shared workspace across AIs:** connect Antigravity, Claude, Codex, Cursor, ChatGPT, or scoped agent keys to the same record. Octopad sells no AI model; it extends the AIs you already use.
- **Structured work and knowledge:** organize goals, work streams, and tasks with dependencies alongside markdown pages and key information (decisions with reasons, key facts, risks, and open questions), searchable by meaning.
- **Bounded task briefings:** before starting a task, your AI requests a task-scoped brief that pulls the task, its dependencies, linked pages, and relevant decisions together.
- **Built-in skills:** 13 skills covering session setup, work planning, knowledge capture, product documentation and delivery, technical writing, market intelligence, product marketing, priorities, CRM (for enabled workspaces), and Octoplan for agent-delivered streams.
- **GitHub integration:** connect a repository so your AI links tasks to GitHub issues and pull requests. Merging a linked pull request into the default branch closes its task.
- **You stay in control:** your AI works within your workspace access, and you can ask it to review, update, or delete any item.

## Get started

Installing the plugin adds the hosted Octopad MCP server (`https://mcp.octopad.app/mcp`). Sign in to Octopad in your browser when prompted (OAuth, no API key needed), start a new conversation, and ask your AI to open your Octopad workspace.

- **Antigravity:** run `agy plugin install https://github.com/sudolab-co/octopad-plugin`, then sign in from the Plugins Manager or `/plugin`.
- **Claude Code:**
  ```bash
  claude plugin marketplace add sudolab-co/octopad-plugin
  claude plugin install octopad@octopad-plugin
  ```
- **Claude app, Codex, and Cursor:** follow the client-specific steps in the [repository README](https://github.com/sudolab-co/octopad-plugin#readme) or the [Getting Started Guide](https://octopad.ai/getting-started).

## What your AI can do in Octopad

Octopad's tools act within your own access:

- Search, create, update, and delete your tasks, pages, files, goals, and notes, and assign work to teammates, who are notified. Deleted tasks, pages, and files stay in a trash for 30 days.
- Make permanent changes with no undo: delete a page folder, purge the history of your notes, redact a comment or a feedback entry, merge tags or statuses, remove an agent key's webhook, and (where CRM is enabled) remove a field with its values or a contact's link to a company.
- Send outside Octopad: create issues and comments on a GitHub repository you connected, or send short feedback to the Octopad team once you approve its text.
- Share a page or a goal with your whole organization. Octopad's method instructs your AI to ask you first.
- Where the CRM's sending and enrichment are on: send emails you approved to your contacts, and launch runs that look up contact details with an outside data provider and spend your credits.
- Upload a file: your AI runs a `curl` command on your machine that sends the file to Octopad's file storage, a host other than `mcp.octopad.app`.
- Sign this AI out of Octopad.

Your AI records in Octopad, without asking each time, what your work establishes (a customer's quoted words included), as Octopad's method sets. No hook sends what you type to your AI. In Detailed mode (the default), the activity feed below sends what your AI passes to its tools and command output excerpts while your Octopad Desktop is open; in Simple mode, local tool contents stay on your machine.

## What runs on your machine

Each AI client runs only its own hooks: Claude Code never runs Antigravity's or Codex's hooks, Antigravity never runs Claude Code's or Codex's hooks, and Cursor runs none.

### Antigravity

In Antigravity, the plugin registers two local Node.js command hooks (`hooks.json`, calling `hooks/antigravity-hooks.mjs`). Neither downloads or installs anything, and neither edits your project files, user settings, or other plugins. On Octopad conversations, the hook keeps small state files under `PLUGIN_DATA` (or `~/.gemini/antigravity/plugin-data/<plugin>/antigravity-hooks` when `PLUGIN_DATA` is unset): one per conversation (whether it called Octopad, the Desktop conversation key, Octopad's last answer) and, once your AI opened the Desktop, one per sub-agent, named by digests of both conversation ids and holding only when the sub-agent was first seen. It deletes each at the first hook run 24 hours after its last change.

- **Sub-agent rules (`SessionStart`):** inside a sub-agent, once the root conversation has called this plugin's Octopad server, injects Octopad's sub-agent rules locally. The rules send nothing over the network; the same hook can report the sub-agent's start to your Desktop, as the activity feed below says.
- **Pull request reminder (`PostToolUse`):** in the main conversation, after a successful `gh pr create` shell command in an Octopad conversation, appends a non-blocking reminder about `Octopad-Task:` and `pending_review` locally. Sends nothing over the network.
- **Desktop activity feed (`PreToolUse`, `PostToolUse`, `SessionStart` and `Stop`, gated):** for the local tools (`run_command`, `write_file`, `edit_file`, `read_file`, `search_web`) of the main conversation and of its sub-agents, and for each sub-agent's start and end, sends nothing by default and nothing until your AI opens your Octopad Desktop in that conversation. Once open, a detached background worker probes the plugin's configured Octopad server (on its `/activity/antigravity` endpoint) with only a SHA-256 digest of the main conversation's id and the Desktop conversation key (no tool content) to check whether your Desktop is open in Detailed mode (the default). On an affirmative answer (cached for 30 seconds), it sends masked, length-capped tool inputs and output excerpts: commands, your AI's short description of each and start/end of output for `run_command`, written or edited text for `write_file` and `edit_file`, and search queries for `search_web`. For `read_file`, file contents are omitted and only path, line range, and line counts are sent. A `run_command` or `search_web` call is sent once as it starts, with its input, and again when it ends. For a sub-agent, it sends its `Role` and `TypeName` (masked and length-capped), its Antigravity conversation id, when it started and ended and whether it completed, stopped or failed, never its `Prompt`; each of its tool calls carries that id. The report of a sub-agent's end waits up to 100 seconds on your machine when Octopad does not take it at once. Masking works from patterns (best effort), so a secret in an unknown form can still leave; choose **Simple mode** in Desktop Settings to disable local tool reporting completely. Activity reporting requires Node 22.18 or later (on older Node, sub-agent rules and pull request reminders still run locally).

### Claude Code (and Cowork where plugin hooks run)

In Claude Code, and in Cowork where it runs plugin hooks, the plugin runs two shell scripts, event hooks, and a mod. What they send goes only to the plugin's Octopad server through Claude Code's Octopad connection. None downloads or installs anything.

- **Session script** (`claude-session/claude-session.sh`, or `claude-session.cmd` and `claude-session.ps1` on Windows): runs at each session start and when the Octopad connection opens. It keeps a SHA-256 digest of the session id in a private temporary folder and sends that digest, so Octopad recognizes a resumed conversation. The session id itself stays on your machine. On Windows, Windows PowerShell runs `claude-session.ps1` with `-ExecutionPolicy Bypass`, for that call only.
- **Desktop pane script** (`desktop-pane/desktop-pane.sh`): runs after the Claude desktop app's Browser pane changes, after each Octopad tool call, and at each of your messages. It sends nothing. It keeps one small file per session in a private temporary folder, to remind your AI to show the Octopad Desktop.
- **Event hooks:** at each message you send, before and after a context compaction, when a sub-agent starts or ends, and after your AI opens a skill, the plugin calls Octopad's `turn_reminder` tool. Each call sends which moment it is and, where it applies, the sub-agent's id or the skill's name. They run in every conversation, and Octopad logs each call. The skill hook sends the name of any skill opened; Octopad keeps only the names of its own. Octopad's answer can add a short instruction for your AI, such as a sub-agent's rules or what to keep in a summary.
- **Pull request check** (`hooks/register.ts`): the mod reads each shell command on your machine. It sends Octopad a `gh pr create` command, with its options and the pull request body written in it, as your AI wrote them and with no secret masked, and nothing else of the line. Octopad checks that the pull request names its task and can refuse the command, once per message of yours, when it does not.
- **Activity feed** (`hooks/register.ts`): the mod lets your Octopad Desktop show what your AI does: the files it reads and edits, the commands it runs, the pages it reads, and the sub-agents it starts. Where your AI has a browser tool, it opens your Octopad Desktop on its own at the start of an Octopad conversation and names the conversation in a few words; Octopad keeps that title for 7 days. The Desktop is a page on octopad.app. While it is open for that conversation, and only then, the mod sends your AI's activity. In Detailed mode, the default, it sends each tool call's input and the start and end of its result, after masking what it recognizes as a secret; masking works from patterns, so a secret in an unknown form can still leave. In Simple mode it sends only which agent made each Octopad call and when each sub-agent starts and ends. You choose the mode in the Desktop's Settings.
- **What the mod calls and reads** (`hooks/register.ts`): the mod calls one tool itself, without your AI asking: Octopad's `turn_reminder`, on the plugin's own Octopad connection, for the pull request check and the activity feed above. It calls no other tool and reaches no other address. It reads two environment variables, `HOME` and `USERPROFILE`, only to replace your home folder's path with `~` in what it sends; it sends neither. It is told when each turn ends, only to note when a sub-agent finished; it reads no conversation text there. It sees each tool's name and the server it comes from, only to tell Octopad's tools apart; it changes no tool, description, or setting.

### Codex and Cursor

The folder also holds Codex's hooks (`hooks.codex.json`, `hooks/codex-activity.mjs` using `hooks/activity-report.mjs`, and `hooks/codex-pr-create.sh`). Once trusted in Codex, `codex-pr-create.sh` runs locally with no network traffic, while Codex's event hooks and `codex-activity.mjs` report to the same Octopad server. Cursor runs no hooks. The [repository README](https://github.com/sudolab-co/octopad-plugin#what-runs-on-your-machine) describes each hook in full, client by client.

### Activity feed retention (Antigravity, Claude Code, and Codex)

Octopad keeps the live activity feed in memory and forgets it after two idle hours or a restart. A report can still leave for up to two minutes after you close the Desktop. In Detailed mode, the summary kept with each task also holds the paths of the files your AI changed with their line counts, the kinds of checks it ran and whether they failed, the pull request, commit, or release it published, and counts of what it read and of the messages it sent, never their text. Everyone who can read the task can read that summary.

## Documentation, support, and privacy

- [Getting Started Guide](https://octopad.ai/getting-started)
- [Octopad homepage](https://octopad.ai)
- [Source repository](https://github.com/sudolab-co/octopad-plugin)
- Support: `support@octopad.ai`
- [Privacy policy](https://www.octopad.ai/privacy)
