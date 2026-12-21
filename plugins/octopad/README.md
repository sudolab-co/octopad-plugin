# Octopad

Turn your AI into a real work partner that organizes your work and the knowledge behind it. Octopad's built-in method makes it proactively record goals, tasks, decisions, risks, specs and more. It keeps them accurate as work moves. Each task automatically gets the context it needs, so you don't have to repeat yourself.

## Key features

- **One central source of truth:** your team, its AIs and its agents all plug into the same record.
- **Fits your workflow:** your AI creates the statuses and tags that match how you work.
- **GitHub integration:** connect a repository, and your AI creates issues and comments from your tasks. A merged pull request closes its task.
- **Skills for the whole job:** planning, product documentation, market and marketing notes, the CRM, and Octoplan, which has agents deliver a stream you planned.
- **You stay in control:** ask your AI to update or delete any item.

## Install

```
claude plugin marketplace add sudolab-co/octopad-plugin
claude plugin install octopad@octopad-plugin
```

The plugin adds the hosted Octopad server (`https://mcp.octopad.app/mcp`). Your client opens the Octopad sign-in the first time the connection is used; no API key is needed. Then start a new conversation and ask to use Octopad. Install steps for the Claude app, Codex, Cursor and Antigravity are in the [repository README](https://github.com/sudolab-co/octopad-plugin#readme).

## What your AI can do in Octopad

Octopad's tools act within your own access:

- Search, create, update and delete your tasks, pages, files, goals and notes, and assign work to teammates, who are notified.
- Erase for good: delete a page folder, purge the history of your notes, redact a comment, merge tags or statuses.
- Send outside Octopad: issues and comments on a GitHub repository you connected, and short feedback to the Octopad team once you approve its text.
- Share a page or a goal with your whole organization, after you confirm.
- Where the CRM is on: send the emails you approved to your contacts, and launch runs that can spend your credits.
- Sign this AI out of Octopad.

Octopad stores what your AI records there. No tool and no hook sends your messages.

## What runs on your machine

In Claude Code, the plugin runs two shell scripts, a few hooks and a mod. All of them talk to one server, `mcp.octopad.app`. None downloads or installs anything.

- **Session script** (`claude-session/claude-session.sh`, or `claude-session.cmd` and `claude-session.ps1` on Windows): runs at each session start and when the Octopad connection opens. It keeps a SHA-256 digest of the session id in a private temporary folder and sends that digest, so Octopad recognizes a resumed conversation. The session id itself stays on your machine.
- **Desktop pane script** (`desktop-pane/desktop-pane.sh`): runs after the Claude desktop app's Browser pane changes, after each Octopad tool call and at each of your messages. It sends nothing. It keeps one small file per session in a private temporary folder, to remind your AI to show the Octopad Desktop.
- **Event hooks:** at each message you send, before and after a context compaction, when a sub-agent starts or ends, and after your AI opens a skill, the plugin calls Octopad's `turn_reminder` tool. Each call sends which moment it is and, where it applies, the sub-agent's id or the skill's name.
- **Pull request check** (`hooks/register.ts`): the mod reads each shell command on your machine. It sends Octopad a `gh pr create` command, with its options and the pull request body written in it, as your AI wrote them and with no secret masked, and nothing else of the line, so Octopad can check that the pull request names its task.
- **Activity feed** (`hooks/register.ts`): the mod lets your Octopad Desktop show what your AI does: the files it reads and edits, the commands it runs, the pages it reads and the sub-agents it starts. It sends nothing of your work unless your Octopad Desktop is open for that conversation. In Detailed mode, the default, it sends each tool call's input and the start and end of its result, after masking what it recognizes as a secret; masking works from patterns, so a secret in an unknown form can still leave. In Simple mode it sends only which agent made each Octopad call and when each sub-agent starts and ends. You choose the mode in the Desktop's Settings.

Octopad keeps the activity feed in memory and forgets it after two idle hours or a restart. A report can still leave for up to two minutes after you close the Desktop. In Detailed mode, the summary kept with each task also holds the paths of the files your AI changed with their line counts, the checks it ran and whether they failed, the pull request, commit or release it published, and counts of what it read and of the messages it sent, never their text. Everyone who can read the task can read that summary.

Codex and Antigravity run fewer hooks, and Cursor runs none. The [repository README](https://github.com/sudolab-co/octopad-plugin#what-runs-on-your-machine) describes each hook in full, client by client.

## Privacy

[Privacy policy](https://www.octopad.ai/privacy)
