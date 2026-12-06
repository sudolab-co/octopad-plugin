# Octopad plugin

The Octopad plugin connects your AI to Octopad and loads its skills and Octoplan.

## Install

Claude app (chat and Cowork, on the web or the desktop app): open [**Customize > Plugins**](https://claude.ai/customize/plugins), select **Add > Add marketplace**, enter `sudolab-co/octopad-plugin`, then add **Octopad**. Open it, go to its **Connectors** tab and connect Octopad. For updates, turn on **Sync automatically** for the marketplace.

The plugin then also reaches Claude Code signed in to the same account, at its next session, or after `/reload-plugins` in an open one. Claude Code signs in to Octopad separately: run `/mcp` and connect the entry provided by the Octopad plugin. If `/mcp` also lists an Octopad connector from your claude.ai account, Claude Code can drop the plugin's entry in favor of that connector: the plugin's hooks that ask Octopad and its mod then cannot reach Octopad. Disable that connector there.

Claude Code alone, installed from the command line (this install stays on that machine and does not reach the Claude app):

```bash
claude plugin marketplace add sudolab-co/octopad-plugin
claude plugin install octopad@octopad-plugin
```

Then turn on updates, which Claude Code leaves off for this marketplace: run `/plugin`, open **Marketplaces**, select `octopad-plugin` and enable auto-update. Without it, the plugin stays on the version you installed; `claude plugin marketplace update octopad-plugin`, then `claude plugin update octopad@octopad-plugin`, refreshes it by hand.

Codex CLI or the ChatGPT desktop app:

```bash
codex plugin marketplace add sudolab-co/octopad-plugin
codex plugin add octopad@octopad-plugin
```

To refresh it later: `codex plugin marketplace upgrade octopad-plugin`.

Cursor: open **Customize > Plugins**, search for **Octopad** in the Cursor Marketplace and install it. Cursor opens the Octopad sign-in the first time the connection is used. On a Teams or Enterprise plan, an admin can instead import `https://github.com/sudolab-co/octopad-plugin` as a team marketplace under **Dashboard > Plugins & MCPs**. Octoplan has no Cursor runtime profile yet, so in Cursor it checks what the host can do before it offers to deliver work through agents.

Start a new conversation and ask to use Octopad. Sign in to Octopad in the browser when asked.

## What runs on your machine

In Claude Code, and in Cowork where plugin hooks run, a short shell script (`plugins/octopad/claude-session/claude-session.sh`) runs at each session start and when the Octopad connection opens. It keeps a SHA-256 digest of the session id, one small file per Claude Code process, in a private temp folder (`$TMPDIR/octopad-claude-<uid>/`), and sends that digest to Octopad so a resumed conversation is recognized. The session id itself never leaves your machine. claude.ai chat, Codex and Cursor run neither. On Windows, Claude Code runs that script through Git Bash at session start and runs `claude-session.cmd` when the connection opens; both hand the work to `claude-session.ps1`, run by Windows PowerShell, which keeps the files in `%TEMP%\octopad-claude-<your SID>\`, a folder only you can open. The Desktop pane hook (`plugins/octopad/desktop-pane/desktop-pane.sh`) runs after the Claude desktop app's Browser pane loads a page or lists its tabs, after each Octopad tool call and at each of your messages. It sends nothing: once your AI loads the Octopad Desktop out of sight, it keeps one small file per session, named by the session id and holding only when it last reminded the AI to show the Desktop, how long to wait before the next reminder and how many reminders it gave, in a temporary folder only you can open (`$TMPDIR/octopad-desktop-pane-<uid>/`). It removes that file once the Desktop is on screen or after 5 reminders; a session whose Desktop never showed leaves it until your system clears its temporary files. Until you first load the Desktop, the hook only reads its input and stops. The plugin's command hooks, at session start and for the Desktop pane, ask Claude Code for bash. Without Git Bash, Claude Code (checked on 2.1.312) does not run them: each reports a hook error the first time it fires in a session, Octopad does not recognize a resumed conversation, and the Desktop pane reminder does not run. To run them, install Git for Windows. Do not set these hooks to PowerShell, as the error message suggests: PowerShell would look for `/bin/sh` at the root of the project folder's drive, where another user of the machine could place a program.

In Claude Code and Codex, a second hook asks Octopad, at each message you send, for a short reminder of the working rules that apply at that moment, and adds it to the AI's context. It sends Octopad nothing from your message, and Octopad answers an empty text until the conversation has started an Octopad session. Codex runs it only once you trust it (`/hooks`, or Settings > Hooks in the desktop app).

In Claude Code, more hooks ask Octopad the same way at other moments: when the AI ends a turn, before a context compaction and after one, when a sub-agent starts and when it ends, before the AI launches a sub-agent, before it runs `gh pr create`, and after it opens a skill. Each sends what its moment needs: the sub-agent's brief before a launch, the sub-agent's id when it starts or ends, the `gh pr create` command with any pull request body written in it, the name of the skill opened, whether a Stop hook is already running, and, when the hook fires inside a sub-agent, that sub-agent's id. Octopad uses them only to answer, to keep track of which sub-agents still run so their work goes on the right task, and to record the name of an opened skill when it is an Octopad skill. It answers an empty text until the conversation has started an Octopad session. Codex runs one of them, after a context compaction, once you trust it as above; it sends only which moment it is. Cursor runs none of these hooks.

In Claude Code, the plugin also runs a mod, `plugins/octopad/hooks/register.ts`, so your Octopad Desktop can show what your AI does on your machine: the files it reads and edits, the commands it runs and whether its checks pass, the pages it searches and reads, and the sub-agents it starts. The mod notes each of the AI's tool calls in memory and writes no file. It sends nothing of your work until Octopad says yes, and Octopad says yes only while your Octopad Desktop is open for that conversation, in an organization with early access to this feature. Until then, all the mod sends is that question, asked at most once every 30 seconds while the AI works. A yes holds for 30 seconds, so one more report can leave after the Desktop closes or after `/clear` starts a new conversation; Octopad drops such a report unread. Only your own Desktop shows what the mod sends as it happens. Claude Code runs mods only in recent versions (checked from 2.1.270), and not yet in every session; a session that does not run the mod still runs the plugin's other hooks, and its Desktop shows only the AI's Octopad calls. Octopad takes a report only when Claude Code marks it as the plugin's own call, never one the AI makes: checked on 2.1.332, and the mark is present in 2.1.328 and later, the oldest version checked. On an older version that does not mark it, the Desktop shows only the AI's Octopad calls too. Claude Code 2.1.234 and older (checked) report that they could not load the plugin's `hooks/hooks.json`, then run the rest of the plugin.

What it sends depends on the choice under "What your AI's activity sends" in the Desktop's Settings, which appears once the mod has reported in that organization:

- **Detailed mode**, the default: each tool call's input and the start and end of what it returned, each text cut to a few thousand characters. Before anything leaves, the mod masks what it recognizes as a secret (passwords, tokens, keys, a password in an address) and writes the session's working folder as `.` and your home folder as `~`. Masking is best effort: it works from patterns, so a secret in a form it does not recognize can still leave. Octopad checks again with the same patterns and drops any field that still matches. The AI's Octopad calls are never sent with their content: Octopad already knows them.
- **Simple mode**: only which agent made each Octopad call, and when each sub-agent starts and ends. Nothing of what the AI reads, writes, runs or is told leaves your machine.

Content may still leave for up to two minutes after you close the Desktop, when the Desktop could not report that it closed. Octopad keeps what the mod sends in memory for your live feed, a few hundred calls per conversation at most, and forgets it after two idle hours or a restart. On Detailed, the summary of the AI's work that Octopad keeps with each task it worked on also holds what the mod sent: the paths of the files it changed (relative to the working folder) with their line counts, the kinds of checks it ran and whether they failed, the pull request, commit or release it published, counts of what it read, and the number of messages it sent on each channel (such as Slack or email), never the text itself. Everyone who can read the task can read that summary. To keep the content on your machine, choose Simple mode. Codex and Cursor do not run the mod.

## Maintaining the skills

Each skill's only source is its folder under `plugins/octopad/skills/`; the Claude, Codex and Cursor distributions install the same files. Each has its own manifest (`.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/`) and MCP configuration (`.mcp.json`, `.mcp.codex.json`, `mcp.json`); a release moves all three manifests and `octopad-session`'s `Version:` together. Change a shared rule once, and keep tool names and model routes in Octoplan's runtime profiles (`octoplan/references/claude-runtime.md`, `octoplan/references/codex-runtime.md`, `octoplan/references/cursor-runtime.md`). When shared behavior changes, validate and review each installed path. Octoplan's lane agents ship twice, in `agents/` for Claude Code and `cursor-agents/` for Cursor, with the same names and descriptions; a test keeps the two sets in step. Never edit an installed cache or keep a second copy by hand.

The repository's tests run with Node and no dependencies: `node --test 'tests/*.test.mjs'`. They live outside `plugins/octopad`, so they do not ship. The mod's own tests, `plugins/octopad/hooks/register.test.ts`, ship beside it and run with `claude plugin test plugins/octopad`.
