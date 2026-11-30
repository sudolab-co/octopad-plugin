# Octopad plugin

The Octopad plugin connects your AI to Octopad and loads its skills and Octoplan.

## Install

Claude app (chat and Cowork, on the web or the desktop app): open [**Customize > Plugins**](https://claude.ai/customize/plugins), select **Add > Add marketplace**, enter `sudolab-co/octopad-plugin`, then add **Octopad**. Open it, go to its **Connectors** tab and connect Octopad. For updates, turn on **Sync automatically** for the marketplace.

The plugin then also reaches Claude Code signed in to the same account, at its next session, or after `/reload-plugins` in an open one. Claude Code signs in to Octopad separately: run `/mcp` and connect the entry provided by the Octopad plugin. If `/mcp` also lists an Octopad connector from your claude.ai account, both reach the same Octopad; you can disable that connector there.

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

In Claude Code, and in Cowork where plugin hooks run, a short shell script (`plugins/octopad/claude-session/claude-session.sh`) runs at each session start and when the Octopad connection opens. It keeps a SHA-256 digest of the session id, one small file per Claude Code process, in a private temp folder (`$TMPDIR/octopad-claude-<uid>/`), and sends that digest to Octopad so a resumed conversation is recognized. The session id itself never leaves your machine. claude.ai chat, Codex and Cursor run neither. On Windows, Claude Code runs that script through Git Bash at session start and runs `claude-session.cmd` when the connection opens; both hand the work to `claude-session.ps1`, run by Windows PowerShell, which keeps the files in `%TEMP%\octopad-claude-<your SID>\`, a folder only you can open. The plugin's two command hooks, at session start and after the Browser pane loads a page, ask Claude Code for bash. Without Git Bash, Claude Code (checked on 2.1.312) does not run them: each reports a hook error the first time it fires in a session, Octopad does not recognize a resumed conversation, and the Desktop pane reminder does not run. To run them, install Git for Windows. Do not set these hooks to PowerShell, as the error message suggests: PowerShell would look for `/bin/sh` at the root of the project folder's drive, where another user of the machine could place a program.

In Claude Code and Codex, a second hook asks Octopad, at each message you send, for a short reminder of the working rules that apply at that moment, and adds it to the AI's context. It sends Octopad nothing from your message, and Octopad answers an empty text until the conversation has started an Octopad session. Codex runs it only once you trust it (`/hooks`, or Settings > Hooks in the desktop app).

In Claude Code, more hooks ask Octopad the same way at other moments: when the AI ends a turn, before a context compaction and after one, when a sub-agent starts, before the AI launches a sub-agent, before it runs `gh pr create`, and after it opens a skill. Each sends what its moment needs: the sub-agent's brief before a launch, the `gh pr create` command with any pull request body written in it, the name of the skill opened, whether a Stop hook is already running, and, when the hook fires inside a sub-agent, that sub-agent's id. Octopad uses them only to answer, and records the name of an opened skill only when it is an Octopad skill. It answers an empty text until the conversation has started an Octopad session. Codex and Cursor run none of these hooks.

## Maintaining the skills

Each skill's only source is its folder under `plugins/octopad/skills/`; the Claude, Codex and Cursor distributions install the same files. Each has its own manifest (`.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/`) and MCP configuration (`.mcp.json`, `.mcp.codex.json`, `mcp.json`); a release moves all three manifests and `octopad-session`'s `Version:` together. Change a shared rule once, and keep tool names and model routes in Octoplan's runtime profiles (`octoplan/references/claude-runtime.md`, `octoplan/references/codex-runtime.md`, `octoplan/references/cursor-runtime.md`). When shared behavior changes, validate and review each installed path. Octoplan's lane agents ship twice, in `agents/` for Claude Code and `cursor-agents/` for Cursor, with the same names and descriptions; a test keeps the two sets in step. Never edit an installed cache or keep a second copy by hand.

The tests run with Node and no dependencies: `node --test 'tests/*.test.mjs'`. They live outside `plugins/octopad`, so they do not ship.
