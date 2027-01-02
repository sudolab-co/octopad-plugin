# Changelog

## 58.0.0 - Unreleased

- `octoplan` 14.2.0, `octopad-session` 58.0.0: when an Octoplan runs without an open Desktop browser pane (such as a background supervisor) and `desktop` `open` returned a session link, keep posting and updating `desktop` `report` with `run` (and `brief`, `reviewers`, `recommended_mode` or `working` for the active stage) while keeping the chat fallback and stage banner (`SKILL.md`, `## What the user reads`; `references/planning.md`, `## Brief`, `## Review the draft`, `## Propose delivery`; `references/supervision.md`, `## Start or resume` and `## Run the tasks`). Opening or reloading that `?session=<id>` link later then lands directly on `Work > Session` in Octoplan mode. Major bump: relies on the companion server release and migration `999` persisting active `stream_state` past the 10-minute command buffer. All four distributions move to 58.0.0.

## 57.0.0 - Unreleased

- `octopad-priorities-update` 6.0.0, `octopad-session` 57.0.0: widen My Priorities external citations (`SKILL.md`, `# External sources`; `references/content-shapes.md`, `## A reference`) from Gmail, Slack and Drive to Gmail, Slack, Google Drive, Google Calendar, Outlook, Teams, OneDrive and SharePoint, with the server deriving `native_id` from `url`; add the trust-boundary rule for external links attached to tasks served under "External links on tasks in this brief (supported services only)" so AIs read a task link only when `intent.guidance` asks for it and only through a connector they have, never by fetching its URL. Major bump: requires the companion server release accepting the widened providers, deriving `native_id` on save and serving the task external links section in `priorities` `context`. All four distributions move to 57.0.0.

## 56.0.0 - 2027-01-02

- Antigravity hooks (`hooks.json`, `hooks/antigravity-hooks.mjs`, `hooks/activity-report.mjs`), `octopad-session` 56.0.0: your Octopad Desktop now shows long-running Antigravity tools (`run_command`, `search_web`) while they run (`PreToolUse`) and Antigravity sub-agents as they launch (`invoke_subagent` and sub-agent `SessionStart`), run local tools (`sub: true` routed to the root conversation's Desktop), and finish (`Stop`). Sub-agents started at the same moment are each reported, and a sub-agent's end that Octopad does not take at once is tried again for up to 100 seconds. Both READMEs say what the hooks now send. Major bump: requires the companion server release on `POST /activity/antigravity` to accept sub-agent launches and actions under Antigravity's `g:` loop prefix. All four distributions move to 56.0.0.

## 55.7.2 - 2027-01-02

- `manage-product-marketing` 5.1.2, `octopad-session` 55.7.2: when you ask for a marketing review and want nothing changed, your AI now knows where its findings go when no task holds the work yet: it creates the task, then records them on its working page. Before, it could leave them only in its reply. If you also ask it not to write in Octopad, it still records nothing. Patch bump: clearer wording of the same rule. All four distributions move to 55.7.2.

## 55.7.1 - 2027-01-02

- Desktop pane hook (`desktop-pane/desktop-pane.sh`), `octopad-session` 55.7.1: your AI keeps being reminded to show the Octopad Desktop while another page is in front of it in the Claude app's Browser pane. The reminder used to stop when that page was another octopad.app page or an app running on your own computer (`localhost`), when your AI loaded the Desktop and another page in one batch, when it selected a tab that is not the Desktop's, or when it loaded the Desktop in a background tab. The hook's per-session file now also holds the site your AI loaded the Desktop from and the id of its tab, and a page counts as the Desktop only in that tab, on that site. An address that sends on to the Desktop, such as octopad.app when you are signed in, counts as the Desktop too while a reminder stands. Patch bump: a fix, with no change to the reminder's words. All four distributions move to 55.7.1.

## 55.7.0 - 2026-12-30

- `octopad-priorities` 18.3.0, `octopad-priorities-update` 5.2.0, `octopad-session` 55.7.0: add the five remaining priority-upkeep rules and wire stale priority task reference repair across every My Priorities update sub-agent path (`octopad-priorities/SKILL.md`, `references/proposing-priorities.md`, `references/entry-format.md`, `octopad-priorities-update/SKILL.md`): proposing a missing `why:`, merging or telling apart two priorities naming the same stream or goal, asking where a `handoffs` task outside every priority goes (under a priority, later with `due_date`, or back with `assignment_note`), handling an open High or due-within-7-days task outside every priority without letting a High task or in-progress work alone move a priority, and repairing deleted or archived priority task references reported by `priorities` `context` or a My Priorities update sub-agent without asking. Also updates the `no-priorities-from-brief-lines` eval to match current `noPriorityLines` and My Priorities output (dropping retired `view: "focus"` references). Minor bump: adds priority-upkeep rules, sub-agent return item, and manual-request repair recall. All four distributions move to 55.7.0.

## 55.6.0 - 2026-12-30

- `octopad-priorities` 18.2.0, `octopad-session` 55.6.0: a goal named beside a stream or a task is only the priority's reason, so a new stream under that goal is not covered by the priority: propose where it belongs (`SKILL.md`, "Priorities"; `references/proposing-priorities.md`, "Changes to their priorities"). One eval quotes the server's new receipt line. Minor bump: the AI now proposes a change in a case where it stayed silent. The companion server release reads a priority's references the same way. All four distributions move to 55.6.0.

## 55.5.0 - 2026-12-30

- `octopad-priorities` 18.1.0, `octopad-session` 55.5.0: say what a priority's `refs:` cover (`references/entry-format.md`). The streams and key tasks a priority names are its work; a goal named beside them is only its reason; a goal named alone covers all its work, so name the goal's streams that still belong before adding a stream or a task beside it. Two evals (`evals/evals.json`) now start from a priority that names a stream, since they add a task to it. Minor bump: a new step before adding a reference. The matching My Priorities display ships with the companion server release. All four distributions move to 55.5.0.

## 55.4.0 - 2026-12-30

- `octoplan` 14.1.0, `octopad-session` 55.4.0: give Octoplan supervisors in repositories with no turn-taking script of their own a concrete default lock path (`/tmp/octoplan-full-check.lock`), a copy-pasteable `set -C` POSIX lock recipe (preserving exit status, `set -e`-safe, reaping confirmed-dead PIDs and stale empty locks), a Windows single-shell rule with an explicit-enum PowerShell `FileStream(..., DeleteOnClose)` recipe, and safe PID lock-holder checks for macOS/Linux and Git Bash (`references/supervision.md`, `evals/evals.json`). Minor bump: adds concrete default lock behavior to `octoplan`. All four distributions move to 55.4.0.

## 55.3.0 - 2026-12-30

- `octopad-priorities-update` 5.1.0, `octopad-session` 55.3.0: retire optional section live blocks, live charts and data charts from My Priorities (`SKILL.md`, `references/write-priorities.md`, `references/content-shapes.md`, `evals/evals.json`), keeping outside `sources`, `references` and Markdown tables in sentences. Minor bump: removes retired block and chart rules from `octopad-priorities-update`. All four distributions move to 55.3.0.

## 55.2.0 - 2026-12-30

- `manage-product-delivery` 1.1.0, `octopad-session` 55.2.0: route Product Spec edits from delivery and release sync to `manage-product-documentation`, section "Write for the reader" (in `SKILL.md` under `The delivery rule`, and recalled in `references/release-sync.md` step 5). Minor bump: new cross-skill routing step before editing a Product Spec. All four distributions move to 55.2.0.

## 55.1.1 - 2026-12-30

- `.antigravity-plugin/plugin.json`, `plugins/octopad/README.md`, manifests, `octopad-session` 55.1.1: prepare the plugin package for the Antigravity Partner Marketplace. Adds `$schema`, `suggestedPrompts` (3 starter prompts), `license` (`MIT`), `keywords`, and `author.url` (`https://octopad.ai`, aligned across Antigravity, Claude, and Codex; omitted on Cursor where `author` disallows `url`) to `.antigravity-plugin/plugin.json`; switches the Antigravity icon to the transparent `assets/mascot.png` for legibility on both Light and Dark themes; polishes `plugins/octopad/README.md` for pre-install marketplace readers with multi-client setup, full Antigravity hook disclosures, and documentation/support links; extends `tests/manifests.test.mjs`. Patch bump: packaging, manifest metadata, and README updates with no skill or hook behavior change. All four distributions move to 55.1.1.

## 55.1.0 - 2026-12-30

- `antigravity-hooks.mjs`, `octoplan` 14.0.1, `octopad-session` 55.1.0: align the served working principles with kernel 4.70.0's 4 MECE principles (Scope and fidelity, Root cause and single system, Autonomy without friction, Grounded claims only). Updates the Antigravity sub-agent hook's `SUBAGENT_START_TEXT` verbatim to match `turn-reminder.ts` (`subagentStartText()`), and rewords `octoplan`'s proposal-check bullet to drop the retired `Efficient` label while keeping checks against the working principles, the stakes, unnecessary cost and repeated runs. Minor bump: sub-agent working principles change. All four distributions move to 55.1.0.

## 55.0.0 - 2026-12-30

- `octopad-priorities` 18.0.0 (renamed from `octopad-pad`), `octopad-priorities-update` 5.0.0 (renamed from `octopad-pad-update`), `octopad-planning-and-work-design` 12.0.1, `octopad-session` 55.0.0: retire the "Pad" and "Today's brief" names in favor of **My Priorities** inside Work (kernel 4.68.0). Rename skills (`octopad-pad` to `octopad-priorities`, `octopad-pad-update` to `octopad-priorities-update`), update their headings (`# Priorities, notes and reminders`, `# My Priorities`, `# When to write My Priorities`, `# Update My Priorities`, `# Write My Priorities`), switch tool calls from `pad` / `pad_notes_purge` to `priorities` / `priorities_notes_purge`, update `octopad-planning-and-work-design` references, and add `priorities` and `priorities_notes_purge` to `hooks/register.ts` (`OCTOPAD_TOOLS`) while keeping legacy names for historical traces. Major bump: skill renames and renamed MCP tools rely on companion server changes not yet in production. All four distributions move to 55.0.0.

## 54.0.0 - 2026-12-24

- `octopad-pad-update` 4.0.0, `octopad-pad` 17.0.0, `octopad-session` 54.0.0: switch Pad updates to the incremental circuit (kernel 4.67.0). `octopad-pad-update` delegates daily and manual Pad updates to a background sub-agent in Claude Code and Antigravity, evolves Priorities from delta `pad` `context` (with `full: true` fallback) and saves via `patch` with server-assigned short item `id`s, omits per-sentence `prompt` on Priorities (keeping `alert.prompt` and moving stream-upkeep follow-up instructions into `detail`), and batches post-save task-link review up to 50 edges per workspace before step 8 direct stream archiving. `octopad-pad` moves "what to work on" into `# Briefing` using `## Priorities` (retiring `aggregate_tasks` view `focus`) and drops obsolete whole-read steps in `proposing-priorities.md`. Major bump: `patch` and `full` rely on companion server changes not yet in production. All four distributions move to 54.0.0.

## 53.0.0 - 2026-12-24

- `octopad-planning-and-work-design` 12.0.0, `octopad-pad-update` 3.0.0, `octopad-knowledge-evidence` 6.0.0, `octopad-session` 53.0.0: align stream closing and archiving rules with orthogonal `work_streams.is_archived` and proactive stream upkeep (kernel 4.66.0).
  - `octopad-planning-and-work-design` 12.0.0: triggers on an active finite stream with no open task (checking its Definition of Success to add missing tasks with `set_status` or draft a Closing Report via `build_context(mode: "work_stream", job: "close")` and propose closing); defines `is_archived` separate from `status` (`active`, `paused`, `completed`, `cancelled`); directs reversible archiving via `work_streams(action: "update", is_archived: true)` at goal close or Pad update for `completed`/`cancelled` streams whose goals are all closed or absent (skipping kept-on-purpose streams, withheld updates, unreadable updates/waiters, and `cancelled` streams with active/paused `depends_on` waiters, which surface as blockers); requires user confirmation after 30 quiet days before archiving a `completed` stream under an open goal; skips the stream link-review check when shelving an already-closed stream; and moves `# Design a costly test` step 1's field list verbatim to `references/test-tasks.md#costly-test-fields` and two `# What a goal carries` field bullets (`success_criterion`, `rationale`, `deadline`) verbatim to `references/goal-structures.md#goal-fields` behind pointers to stay within the 18,000-character compaction window.
  - `octopad-pad-update` 3.0.0: retires `"never archive a stream yourself from the Pad"` and the old `Finished streams` rule in `references/write-priorities.md`, replacing them with post-save step 8 direct reversible archiving (plus `archived-stream note` in sub-agent returns and `# External sources` post-save carve-out) and the three `outside` stream-upkeep groups (empty active finite streams, closed-goal/goalless direct archiving with cancelled-waiter blocker escalation, and 30-day stale completed streams under open goals).
  - `octopad-knowledge-evidence` 6.0.0: scopes the stream-close knowledge sweep to open streams being completed, cancelled or archived, skipping it when shelving an already-closed stream with `is_archived: true`.
- Major bump: relies on server `work_streams.is_archived`, goal-close archive directives, and new Pad context stream-upkeep sections that production does not run yet. Paired with the companion server PR (kernel 4.66.0, `padDueLine` `archived-stream note`, `plugin-version.ts`, rule registry and reason record). All four distributions move to 53.0.0.

## 52.0.0 - 2026-12-24

- `octoplan` 14.0.0, `octopad-session` 52.0.0: syncs Octoplan chat steps with the Desktop's live stages when the Desktop is open on an existing stream. Defines when the Desktop is open (the stream exists in Octopad, and either the client shows the Desktop in the view `start_session` opens or a usable, permitted browser has the Desktop pane open; treated as closed once the user says they do not see it until they say they see it). When the Desktop is open, posts `desktop` `report` before replying at each transition (Brief with `brief`, Plan review with `reviewers`, mode choice with optional `recommended_mode`, and Delivery with `run` and `working`), omits the `Step 1/2/3 of 3` banners and three mode definitions in chat, still gives the brief in a few lines and the numbered task list there, treats the Desktop as closed for a message whose `report` is refused or fails, and stays quiet in chat during autonomous delivery outside checkpoints, human decisions, blockers, stops and the final recap. When the Desktop is closed or unavailable, or before a stream exists, sends no `desktop` `report` and keeps the full chat fallback with stage banners, full brief, numbered task list and three mode one-liners.
- Major bump: `octoplan` relies on the companion server release adding `brief`, `reviewers` and `recommended_mode` on `desktop` `report`, which production does not run yet (`plugin-version.ts`, rule registry and reason record). All four distributions move to 52.0.0.

## 51.8.0 - 2026-12-23

- `octopad-planning-and-work-design` 11.10.0, `octopad-session` 51.8.0: align stream creation and stream-impact rules with the 2-level connected-stream server checks (kernel 4.65.0). When a new stream replaces or narrows an existing active or paused stream, check its open tasks and update, pause or propose closing it instead of leaving both running; broaden the Stream check trigger to cover page edits and new streams affecting one or more active or paused streams, and broaden the skill description to match. Minor bump: the skill gains a rule and broader trigger. All four distributions move to 51.8.0.

## 51.7.0 - 2026-12-23

- `octopad-session` 51.7.0: keeps the Turn-1 start brief firing on direct named tasks and streams across plugin clients that do not inject `OCTOPAD_INSTRUCTIONS` before Turn 1 (Antigravity, Codex, ChatGPT Work, Claude Chat, cold-start Claude Code) by adding the Turn-1 start-brief rule and concrete handoff trigger (`before you start, propose or write a handoff for another session`) to the skill description, adding step 1 (`Start an Octopad plugin session`) and the exact `## Start brief` form to the skill body, and having `Handing work to another session` copy that `"Start brief"` form directly (retiring the prose fallback).
- Minor bump: `octopad-session` gains a Turn-1 start-brief rule, step and form. Paired with the companion server PR (`OCTOPAD_INSTRUCTIONS` stream coverage and pre-session handoff recall, `plugin-version.ts`, rule registry and reason record). All four distributions move to 51.7.0.

## 51.6.0 - 2026-12-23

- `octopad-planning-and-work-design` 11.9.0: distinguishes true non-goals in **What** from needed work left out of a task (including another member's step, which gets its own task instead of a non-goal sentence), and specifies that a step another member carries out as their own work is assigned to them (`# Shaping the work`).
- Minor bump: `octopad-planning-and-work-design` tightens non-goal vs own-task guidance and assignment of another member's step. Paired with the companion server PR (kernel 4.64.0 `What a task leaves out` and `Working a task`, `TASK_DESCRIPTION_RULES_V3`, `plugin-version.ts`, rule registry and reason record). All four distributions move to 51.6.0.

## 51.5.0 - 2026-12-23

- `octopad-planning-and-work-design` 11.8.0: narrows two exclusive lines ("make no delivery offer" under "Laying out a plan" and "this stream check covers only its links to review" under "When an effort ends or changes shape") so they never suppress the server's priority-check directive after stream and goal writes; moves three rare ordering and dependency bullets verbatim from `# Shaping the work` to `references/chosen-orders.md#ordering-and-rare-dependencies` behind a pointer to keep `SKILL.md` comfortably inside the 18,000-character compaction window.
- Minor bump: `octopad-planning-and-work-design` clarifies scope boundaries and moves rare ordering details to a reference. Paired with the companion server PR (signed top-of-receipt `PRIORITY_CHECK_DIRECTIVE`, conditional `padPrioritiesAfterWrite` kernel 4.63.0 line, `focusRefsReadWhole` fix, `plugin-version.ts`, rule registry and reason record). All four distributions move to 51.5.0.

## 51.4.0 - 2026-12-23

- `octoplan` 13.8.0: requires supervisors to verify before each dispatch or effect that each stream's latest update holds the current mandate and to repost it after any mid-delivery change or 300-character `report.status` overwrite; widens mid-delivery mandate updates to cover conditional standing grants and route or review changes (with no plan review), adds a mid-delivery review change rule and a one-line user confirmation after recording a change, distinguishes actions reserved to another person from confirmations owed to the current user alone under an explicit verified conditional grant, and requires repeating the current mandate on every stream update including finish and stop/handover.
- Minor bump: `octoplan` gains mid-delivery mandate verification, repost and conditional-grant rules. Paired with the companion server PR (`plugin-version.ts`, rule registry and reason record). All four distributions move to 51.4.0.

## 51.3.0 - 2026-12-23

- `octopad-planning-and-work-design` 11.7.0: keeps work audits leading with a two- or three-line diagnosis and one recommendation instead of opening with counts, tables or itemized lists, closes the opt-out on diagnosis-first in the opening line of "Advising on goals and how work is arranged", orders settling diagnosis, direction and which streams stay, merge or retire ahead of per-task cleanup fates under "When an effort ends or changes shape", includes what went stale and why in Habit 1, and recalls saying in a few words what any stream mentioned holds.
- Minor bump: `octopad-planning-and-work-design` gains audit reporting, staleness-diagnosis and stream-closure ordering rules. Paired with the companion server PR (`plugin-version.ts`, rule registry and reason record). All four distributions move to 51.3.0.

## 51.2.1 - 2026-12-23

- `desktop-pane/desktop-pane.sh`: ignores purely synthetic Claude Code `UserPromptSubmit` payloads (`<task-notification>`, `<system-reminder>`, `<ci-monitor-event>`, `<agent-message>`, and `<cross-session-message>` with its optional header) when no human text accompanies them, so background events neither clear `in_no_window` nor emit recalls or burn `MAX_RECALLS` (while human prompts prefixed by `<system-reminder>` still trigger recalls). Also clears the hidden-pane note when `show_pane(pane: "preview")` reports `"has no page open"` (including when `is_error` is true), stopping stale hidden-pane recalls after the built-in browser pane closes.
- Patch bump: hook bug fixes only, same served words. All four distributions move to 51.2.1.

## 51.2.0 - 2026-12-23

- `octopad-knowledge-evidence` 5.6.0: tightens the Open Questions entry boundary (circumstantial or task-bound unknowns stay on the task, using `task_comments` with `respondent` to ask a workspace member, instead of creating a durable `knowledge` Question) and adds the post-answer lifecycle under "Keeping knowledge true" (answered Questions leave default AI search while staying readable through `include_archived: true` and `knowledge` `get`/`list`; in the same turn, promote a settled binding choice into a Decision or owning Product Spec update, or a durable truth into a Key Fact with source and date, linked to what it bears on, with no extra record needed if the question simply no longer applies).
- Minor bump: `octopad-knowledge-evidence` gains entry-boundary and answer-promotion rules. Paired with the companion server PR (kernel 4.62.0, answered-question exclusion in default AI search, briefing open-Questions action cue and single-stream semantic slot, answered-question receipt nudge, `plugin-version.ts`). All four distributions move to 51.2.0.

## 51.1.0 - 2026-12-23

- `octopad-pad-update` 2.1.0: the message at the end of a Pad update stays high-level, with no bullet lists under priorities or On your radar (1 to 2 sentences per priority with what moved and what the session settles or unblocks, and 1 to 2 sentences for On your radar with the most urgent item and the volume of the rest by action). Launched coordination sessions now list the points or groups they will cover before walking through them one at a time. On clients that cannot start a session, the closing message asks which session prompts to provide and mentions the Pad's Start session keys instead of appending every prompt at the end.
- Minor bump: `octopad-pad-update` changes how Pad updates close and how coordination sessions open. Paired with the companion server PR (`plugin-version.ts`, Desktop Start session prompts, rule registry and reason record). All four distributions move to 51.1.0.

## 51.0.0 - 2026-12-23

- Custom Smart Reports are removed. The Pad has one page, Priorities, which the AI writes and keeps up to date as before: the daily update, On your radar, sources outside Octopad. The AI no longer offers, creates, updates or removes any other page there. `octopad-smart-reports` becomes `octopad-pad-update` 2.0.0: "Update the due tabs" becomes "Update the Pad", "When to write Priorities" keeps the rule on which writes need no confirmation, "Create a Smart Report" goes, and "Route a correction" and "External sources" speak of Priorities alone. Its references become `write-priorities.md` and `content-shapes.md`. The eval cases on other pages and their fixtures leave with the feature; none of the kept cases has run on this version.
- `octopad-pad` 16.2.1: its pointers name the new skill and section.
- Major bump: a skill is removed under its old name, and the plugin needs the companion server release (kernel 4.61.0, the `pad` tool for one page, `plugin-version.ts`). All four distributions move to 51.0.0.

## 50.3.1 - 2026-12-22

- `manage-product-marketing` 5.1.1: the line on a request to change nothing now also says to tell the user what the AI recorded in Octopad, as Octopad's method already asks. The rest of the rule is unchanged: the user's code, files and accounts stay as they are, and nothing goes in Octopad when the user says not to write there. OpenAI's scan of the ChatGPT app had refused the skill without naming a passage; a test package with this wording passed. Patch bump: same behavior. All four distributions move to 50.3.1.

## 50.3.0 - 2026-12-22

- `manage-product-marketing` 5.1.0: before a positioning diagnosis, a message proposal or a new asset, the AI reads the offer's Product Overview and Product Facts whole; to edit or review existing copy, the sections that hold its claims are enough. The skill used to name only the Marketing section and At a glance of the Product Overview, so an AI could propose a message from the page's outline.
- `manage-market-intelligence` 5.4.0: before searching outside, the AI reads the Market Overview, the page or Other actors entry of each actor the question concerns, and any other Market page on the question's subject, in place of "the relevant Market pages". A question on competitors or on the market as a whole concerns every actor.
- Paired with the companion server release: a `pages` read by sections now lists the sections it did not return, and a read by outline or by sections says, in a signed line, to read the unreturned text before any conclusion, proposal or record that depends on it. Minor bump: two skills gain a rule. All four distributions move to 50.3.0.

## 50.2.0 - 2026-12-22

- `octopad-pad` 16.2.0, `octopad-session` 50.2.0: keep a person's priorities in step with their work. Every priority is named by the result the person wants, whether the AI proposes it or the person dictates it: an area name is restated as a result, taken from their words or from a stream's Definition of Success. The cases that call for a proposal move to `references/proposing-priorities.md`, where the AI reads them in each case, and gain three: work finished or in progress outside the list, a priority whose result is delivered while only checks stay open, and a name that states no result. When new work agreed with the person serves none of their priorities, the AI says so in one line and asks whether its result becomes a priority and where. A proposed change the person does not accept is kept as a `declined:` line in `last_briefing` and comes back only on a new fact. The rule against proposing to retire a priority whose tasks closed is removed. Five eval cases added and two reworded, prepared and not run. Paired with the companion server release (kernel 4.59.0, the Pad update's steps, `plugin-version.ts`). Minor bump: the skill gains triggers and rules. All four distributions move to 50.2.0.

## 50.1.1 - 2026-12-22

Prepares the plugin for the Claude plugin directory. No skill changes behavior. The companion change in the server repository takes the same two line-ending rules, so its staging copy holds the same bytes. All four distributions move to 50.1.1.

- The plugin's own README now says what Octopad's tools can create, change, delete and send, and what each script, hook and the mod runs and sends on your machine; it used to send the reader to the repository README for that.
- The plugin gains an icon (`.claude-plugin/icon.png`), and the Claude manifest a link to the privacy policy.
- `octoplan` 13.7.1: its Antigravity runtime reference no longer spells the call that starts a conversation; it names Antigravity's built-in `conversations` skill, which documents that call. The launch itself is unchanged.
- The mod and the desktop pane script spell a few names and comments differently, where the directory's scan read them as a credential, a promise or a changed sub-agent launch. Nothing they do changes. The mod's tests leave the plugin folder for `tests/`, for the same reason.
- `claude-session.cmd` is now stored with its CRLF line endings as they are, and `claude-session.ps1` is LF on every checkout: the directory refuses a repository whose `.gitattributes` sets another line ending.

## 50.1.0 - 2026-12-22

- `octopad-crm` 3.3.0, `octopad-smart-reports` 1.1.0, `octopad-pad` 16.1.1, `octoplan` 13.7.0, `manage-activity-context` 9.2.1, `manage-market-intelligence` 5.3.0, `manage-product-documentation` 10.0.1, `manage-product-marketing` 5.0.1, `octopad-knowledge-evidence` 5.5.1, `octopad-session` 50.1.0: zero-loss trims, deduplication and verified defect fixes across the remaining plugin skills. Move the org-scope non-admin missing-folder fallback into the server `pages` tool (`folder_id` and tool description) and remove the three cross-skill folder hops into `manage-product-documentation` from `manage-market-intelligence`, `manage-activity-context` and `manage-product-marketing`. Align `octopad-crm`'s outreach privacy-gate wording with `G5_PROSPECT_SEGMENT_NOTE_V3` (stopping it from naming the filter-bypass route), extract limited-tier procedures (`Scout`, `Enrich`, `crm_outreach_send`, `crm_source_sync`) to `references/limited-tier-features.md`, split oversized customer-quote handling and clarify `restore_directions` daily-limit cost. Fix `octopad-smart-reports` group-title wording in `write-smart-report.md` and `tab-shapes.md` to match `SKILL.md`, lift `guidance` preference preservation from `tab-shapes.md` into `Route a correction`, add a TOC to `tab-shapes.md` and a compaction re-read cue to `Write a Smart Report`, qualify `octopad-pad`'s sub-agent priority-proposal exception, and migrate the 44 Smart Reports eval cases and 7 Pad-tab fixtures from `octopad-pad/evals/` to `octopad-smart-reports/evals/`. Extract `octoplan`'s Claude and Codex route rubrics to `references/routes.md`, fix the stream-update date contradiction in `SKILL.md` and `supervision.md`, reconcile `cursor-runtime.md`'s `xhigh` wording with `cursor-agents/octoplan-opus-xhigh.md`, add a TOC to `planning.md`, and remove dated measurement notes (keeping the `set_status` fallback). Split `manage-activity-context`'s cut-over creation bullet; move `manage-market-intelligence`'s full-study blueprint to `references/full-market-study.md`; trim internal repeats in `octopad-knowledge-evidence`; add missing `Good to know` to `octopad-session`'s fallback start brief. Paired with the companion server release (`pages.ts`, `plugin-version.ts`). All four distributions move to 50.1.0.

## 50.0.0 - 2026-12-22

- `manage-product-documentation` 10.0.0, `manage-product-delivery` 1.0.0 (new), `manage-product-marketing` 5.0.0 (absorbs `pmm-check`, retired), `octopad-planning-and-work-design` 11.6.0, `octopad-pad` 16.1.0, `octoplan` 13.6.1, `manage-market-intelligence` 5.2.1, `technical-writing` 4.2.2: keep every skill's `SKILL.md` cleanly within Claude Code's 18,000-character post-compaction window with zero rule loss and verbatim rule moves. Split `manage-product-documentation` (Product Specs, intent, exploration, system limits, setup and audits, with `Write for the reader` moved second) from `manage-product-delivery` (new skill owning pull requests, `No documentation impact` receipts, lifecycle/release sync, rollbacks, user docs and Product Facts; `references/pull-requests.md` retired and inlined). Merge `pmm-check` into `manage-product-marketing` (retiring `pmm-check` and its bibliography, moving the positioning/copy/campaigns method to `references/pmm-method.md`). Trim `octopad-planning-and-work-design` under 18,000 characters by moving test-task shaping to `references/test-tasks.md`, umbrella confirmation to `references/umbrella-repair.md` and goal field/split details and chosen-order rules to `references/goal-structures.md` and `references/chosen-orders.md`, folding its preamble into "Laying out a plan", and removing exact duplicates (updating `octoplan/references/planning.md`). Trim and reorder `octopad-pad` under 18,000 characters by moving `Retire and recover` above `Older entries`, folding `Claims` into `Review` and `What you keep for them` into `The Pad`/`When to read`, lifting the `priority:` rename cascade, removing misplaced Smart Reports structure copy, and pointing duplicated format/proposal blocks to their references. Paired with the companion server release (kernel 4.56.0, `OCTOPAD_SKILLS`, and the automated 18,000-character compaction-window check). Major bump: adds `manage-product-delivery` (requires kernel 4.56.0) and retires `pmm-check`. All four distributions move to 50.0.0.

## 49.10.0 - 2026-12-22

- `octoplan` 13.6.0: add the Antigravity runtime profile (`references/antigravity-runtime.md`) with its Gemini route table, runtime facts, detached supervisor launch through `ConversationService/CreateConversation` (with pointer fallback), reactive background sub-agent dispatch and worktree cleanup; add a third explicit `Antigravity` saved route per task across `SKILL.md`, `planning.md`, `supervision.md` and `choosing-delivery.md` (with `Review: none` requiring all three routes on the two simplest rows); and add the background-only sub-agent wait exception to `supervision.md`'s executor brief so an executor launching a reviewer ends its turn without messaging the supervisor until the reviewer replies. Needs no server change. All four distributions move to 49.10.0.

## 49.9.0 - 2026-12-22

- `antigravity-hooks.mjs`: qualify `SUBAGENT_START_TEXT` with "Skip that last part when your brief's report already covers these items." so sub-agents whose brief already asks for a report covering those items (such as Octoplan executors) do not append a duplicate second report, while keeping the safety net for every other sub-agent. Paired with the companion server release (`turn-reminder.ts`). All four distributions move to 49.9.0.

## 49.8.0 - 2026-12-22

- `octoplan` 13.5.0, Cursor lane agents, and plugin hooks (`desktop-pane.sh`, `codex-pr-create.sh`, `antigravity-hooks.mjs`): remove `cursor-agents/octoplan-fable-xhigh.md` while every saved route names Fable 5.2 and its Cursor model slug stays unverified (keeping `cursor-runtime.md`'s hold rule) and fix the remaining Cursor lane bodies to report depth mismatches to "the session that launched you"; align `desktop-pane.sh`'s load steps with `desktop` `open`'s `DESKTOP_SHOW_STEPS` and state in its recall (including when another tab is in front) that later no-window turns skip step 4's failure line; add "where the repository is linked through Octopad's GitHub App, merging it closes the task, so get acceptance before the merge" to `codex-pr-create.sh` and `antigravity-hooks.mjs` (locked to `turn-reminder.ts` by parity tests); move Octoplan's four-step Pick/Brief/Check/Close delivery loop into `octoplan/SKILL.md` (within 18,000 characters) so it survives compaction; align Octoplan's close comment with the kernel's completion comment items plus Octoplan's proof items; replace restated first-task-comment fallbacks and `claude-runtime.md`'s repeated desktop condition with short pointers; and scope `claude-runtime.md`'s `high` effort cap to "An executor's code work" so reviewer `xhigh` stands cleanly on its own. Paired with the companion server release (`desktop.ts`, `turn-reminder.ts`). All four distributions move to 49.8.0.

## 49.7.0 - 2026-12-22

- `manage-product-marketing` 4.1.0, `manage-market-intelligence` 5.2.0, `manage-activity-context` 9.2.0, `pmm-check` 3.0.2: scope `manage-product-marketing`'s `missing` At a glance ask to its three keys (`audience_and_need`, `promise`, `conditions`), record explicit acceptance of an exact proposed choice into the Marketing section alongside a Decision, delegate copy-claim checks to `pmm-check` ("Check all delivered claims"), drop its duplicate lead sentence, and name `manage-product-documentation` and `manage-market-intelligence` in its description; inline the Market Overview structure from `references/market-report.md` (retired) into `manage-market-intelligence` "The report", qualify "a customer's or critic's review of an offer" in its description, drop its duplicate channel-coverage line, and clarify that its pre-publication review is a separate review of the outgoing version; inline the Company Overview cut-over steps from `references/company-overview-cut-over.md` (retired) into `manage-activity-context`, fix its cut-over role to "an owner or admin of the organization", and remove general training-covered secrets/credentials wording from `manage-activity-context` and `pmm-check` while keeping Octopad-specific exclusions. Paired with the companion server release (kernel 4.55.0). All four distributions move to 49.7.0.

## 49.6.0 - 2026-12-22

- `octopad-crm` 3.2.0: list "when the user wants the CRM on" as its own trigger situation in the description; route hand-written task replies to customers through `tasks` `review_draft` rather than `crm_outreach` `draft`; point Octopad's own sending to `crm_outreach_send` and `crm_send_config`; replace distill/prospect "bills now" with daily-budget / Octopad model spend estimate wording and "counts nothing" with "takes nothing from the daily budget"; add the kernel's personal/sensitive-remark exception when keeping customer words; inline the four core procedures (`Running octobots`, `Sending an approved draft`, `Running the distill`, `Bringing records in from another system`) directly into `SKILL.md` (within 18,000 characters) and retire the four reference files; own the outreach privacy-gate prohibition scoped to when the gate is on; and replace duplicate launch-gate and parameter-format copies with short recalls. Needs the companion server release (`tasks`, `crm_outreach`, `crm_runs`, `crm_fields`, `crm_send_config`, `crm_contacts`, `crm_companies`, `crm_deals`, `crm_search`, `crm_segments`, `crm_source_sync`, `crm_interventions`, and SQL migration `945`). All four distributions move to 49.6.0.

## 49.5.0 - 2026-12-22

- `octopad-session` 49.5.0, `octopad-pad` 16.0.1: load routed plugin skills with the client's skill-loading tool by plugin name (keeping the plugin-path check and the `../<skill>/SKILL.md` file-read fallback for runtimes without a skill tool) so loaded skills survive compaction; drop `octopad-pad`'s redundant file-read open line (connection instructions hold the rule across compactions); drop the stale `In kernel 4.1.0,` prefix on the router heading; and name the Octoplan supervisor launch pointer beside the executor brief in "Handing work to another session". Needs the companion server release (`desktop-start-line`, `desktop`, `notifications`, `webhooks`, `sessions`, `logout`, `announcements`, `context-builder`). All four distributions move to 49.5.0.

## 49.4.0 - 2026-12-22

- `octopad-planning-and-work-design` 11.5.0: own the full act of changing a stream's Definition of Success in "When an effort ends or changes shape" (edit the tracker with `pages` `update`, tell the user the old text, the new and why, record all three in a stream-scoped Decision, and confirm first before widening it or lowering what it requires when the user did not ask for it) instead of routing back to the `work_streams` tool description. Needs the companion server release (kernel 4.54.0, `aggregate_tasks`, `build_context`, `start_session`, `work_streams`, `search`, `batch_search`, `tasks`, `task_comments`, `pages`, `manage_tags`, `task_statuses`, `knowledge`). All four distributions move to 49.4.0.

## 49.3.0 - 2026-12-22

- `octopad-knowledge-evidence` 5.5.0, `manage-product-documentation` 9.4.1, `pmm-check` 3.0.1, `manage-market-intelligence` 5.1.2: inline the seven Key Information cleanup steps from `references/corpus-cleanup.md` (retired) into `octopad-knowledge-evidence` "Cleaning up the corpus"; align analysis-only capture in `octopad-knowledge-evidence` and `pmm-check` with the kernel's "unless they say not to write there" exception; adopt the kernel's File criterion ("kept as it is because its exact form matters"); remove the obsolete `working_pages` fallback (no server omits `"reviewed"`); move the bare-day date-field rule to the date parameter texts; complete "When two sources disagree" with the kernel ask step; narrow `octopad-knowledge-evidence`'s description to reference pages on how a system is built; replace duplicate customer-words, moving-findings and steering-decision copies with short recalls; and clarify `manage-product-documentation`'s "Beyond the method's confirmations" and legacy `Open questions` `[open]` scope. Needs the companion server release (`files`, `knowledge`, `work_streams`, `goals`, `task-field-texts`). All four distributions move to 49.3.0.

## 49.2.0 - 2026-12-22

- `octopad-planning-and-work-design` 11.4.0: align stream agreement with the kernel so a new stream is confirmed once (removing the second playback confirmation in "Brief only what the request needs" and `references/plan-example.md`); fix "Design a costly test" step 4 to set a failed test task `todo` depending on the task at fault rather than `blocked`; inline the costly-test confirmation fields from `references/costly-test.md` (retired) directly into "Design a costly test" and move "Advising on goals and how work is arranged" to the end so all eight execution and confirmation sections sit within 18,000 characters; recall the kernel's **Stream** rule in "Which stream work belongs to", the 1-level subtask limit and code-task merged-PR Done when in "Shaping the work"; move concrete goal-field examples to `references/goal-structures.md`; and drop stale tool-offer guards. Needs the companion server release (kernel 4.53.0, `task-field-texts`, `task-steps`, `tasks`, `work-streams`, `context-builder`). All four distributions move to 49.2.0.

## 49.1.0 - 2026-12-22

- `manage-product-documentation` 9.4.0, `technical-writing` 4.2.1, `manage-market-intelligence` 5.1.1, `manage-activity-context` 9.1.1, `manage-product-marketing` 4.0.1: reorder `manage-product-documentation` so all eight router-named sections sit first, inline the four-step `No documentation impact` receipt and the PR body / `pending_review` + **Linked tasks** rules, rename "Load the needed guidance" to "Release notes, user docs and Product Facts", qualify GitHub App auto-close and body re-reads (closing the task yourself when the repo is not linked), drop the false `octopad.app` link clause, unify the no-impact mark to `No documentation impact`, name the spec Greenfield setup links to, deduplicate internal Overview/idea-format/owned-truth copies, add the missing family-folder rule (`page_folders(action: "create")`, or omit `folder_id` for non-admins creating an allowed organization-wide Product or Market Overview) recalled by `manage-market-intelligence`, `manage-activity-context` and `manage-product-marketing`, and drop the English/French restriction from `technical-writing`. Needs the companion server release (kernel 4.52.0). All four distributions move to 49.1.0.

## 49.0.0 - 2026-12-22

- `octopad-smart-reports` 1.0.0 (new), `octopad-pad` 16.0.0: Smart Reports (`Organize the Pad`, `Update the due tabs`, `Tell the person`, `Create a Smart Report`, `Route a correction`, `External sources`, `Write a Smart Report`) move into their own skill so every routed act stays in `SKILL.md` within the compaction restore window. `octopad-pad` inlines `Older entries`, the core entry format, and the core priority proposal and ask-once rules; drops the retired agent-key notes-only branch and `date:` claim; adds the missing description triggers; splits the no-priorities trigger signals; aligns `proposal: true`, outside waits and noted-idea exits with the kernel and `pad` tool texts; and delegates "organize my work" to `octopad-planning-and-work-design` while weighing priorities in order. Needs the companion server release (kernel 4.51.0, `pad`, `pad_notes_purge`, `pad-brief` and `pad-context`). All four distributions move to 49.0.0.

## 48.12.0 - 2026-12-22

- `manage-product-documentation` 9.3.0, `technical-writing` 4.2.0: `manage-product-documentation` now owns Product Spec prose, length guidance (15,000 characters excluding Links, 3,000 per leaf section or intro, ~300 characters per bullet), observable Promises and Non-goals, flat Need/Outcome/Direction/Ideas/Links sections, in-place updates instead of appending and the operational capability-boundary split test; `technical-writing` now covers technical and user documentation only. Needs no server change. All four distributions move to 48.12.0.

## 48.11.0 - 2026-12-22

- `octopad-knowledge-evidence` 5.4.0: the skill no longer allows a next step on a working page. Work to do always goes in a task, as Octopad's methodology says. Needs no server change. All four distributions move to 48.11.0.

## 48.10.0 - 2026-12-22

- `octopad-pad` 15.4.0: a Pad update now ends with one message that offers coordination sessions, one per priority with next steps and one for On your radar, each shown with a few lines of context and its points as bullets, the points that wait for your decision marked, and an alert named right after the opening line. A coordination session goes through its points with you, settles on the spot what takes one decision and starts a dedicated session for the rest. Needs no server change. All four distributions move to 48.10.0.

## 48.9.0 - 2026-12-19

Rules on how to fill a call move from skills to the text of the tool parameter they fill, so every AI reads them at the call, those that read no plugin skill included. Needs the companion server change that serves these parameter texts. All four distributions move to 48.9.0.

- `manage-activity-context` 9.1.0, `manage-market-intelligence` 5.1.0, `manage-product-documentation` 9.2.0: what an At a glance block holds, and editing a page read in parts only by exact replacements, now live in the `pages` tool's `at_a_glance` and `content_updates` texts.
- `octopad-knowledge-evidence` 5.3.0: naming the decision of another workspace that replaces one now lives in the `knowledge` tool's `superseded_by` text.
- `octopad-crm` 3.1.0: naming the person a hand-off goes to now lives in the `crm_record` tool's `handoff_to` text.
- `octopad-pad` 15.3.0: what the `needs_you` and `unblocked` marks mean, refs that never take a notification or reminder id as a task id, a chart's question, data chart rows, what `selection` holds, the text block, `worked_by_agent`, `finishedWindow` in a tab with a period, a workspace scope's views and resending what stays on a save now live in the `pad` tool's parameter texts.

## 48.8.0 - 2026-12-19

- `octoplan` 13.4.0: a supervisor that runs the full checks itself, where the repository's rules set no way to take turns, now takes the machine's turn through one shared lock, gives it back when the check ends, fails or is interrupted, and takes it over only once its holder's process no longer exists. It no longer looks for a running check among process command lines, where sessions waiting for their turn held the same words and blocked one another. Needs no server change. All four distributions move to 48.8.0.

## 48.7.1 - 2026-12-19

- Claude Code: the desktop pane hook keeps its lock exclusive on recent Ubuntu versions, whose `mkdir` could let two Octopad plugins installed together both answer one event.
- This repository now runs the plugin's tests on macOS, Linux and Windows for every pull request. Needs no server change. All four distributions move to 48.7.1.

## 48.7.0 - 2026-12-19

- Antigravity: each text the AI writes, runs or reads back is masked before it is shortened, so a secret that falls where a long text is cut no longer reaches your Desktop in part.
- Antigravity and Codex: a report that ends after your AI opened the Desktop again no longer keeps that Desktop from showing what the AI does. The two hooks now share one module, `hooks/activity-report.mjs`.
- Codex: when Octopad does not answer, the AI waits 2 seconds at most at each of your messages and after a compaction, instead of 10. A first message sent before Codex has connected to Octopad can show the hook as failed; the message still goes through.

## 48.6.0 - 2026-12-19

- Claude Code: your shell commands are read on your machine before a pull request, and Octopad receives only the `gh pr create` command itself, no longer the whole command line. The plugin's mod does this in place of a hook, and Octopad's reminder and refusal stay. Where Claude Code does not run the mod, Octopad no longer checks the pull request.
- Claude Code: when Octopad does not answer, the AI waits 6 seconds at most at each of your messages and when a sub-agent ends, and 2 when it opens a skill, instead of 10.
- Claude Code: the plugin's hooks move from its manifest to `hooks/hooks.json`, so the Claude desktop app no longer refuses to copy the plugin to an SSH machine. Such a session gets the skills and the Octopad connection, but not the hooks. Cursor's manifest says it has no hooks, so that Cursor does not read that file.
- Desktop: a command whose program is named like a built-in JavaScript property, such as `constructor`, shows like any other command.
- Desktop: a text too long to mask whole is cut at line breaks before it is masked, so a secret near the cut keeps the name or prefix that marks it, and is masked. An end that is one line of more than 8,000 characters is left out.
- The README says exactly what is sent before a pull request. Needs no server change. All four distributions move to 48.6.0.

## 48.5.1 - 2026-12-19

- `octopad-pad` 15.2.1: the skill no longer says that older texts call your priorities, notes and reminders the Notepad, since no text does. The activity hook recognizes the renamed history purge, `pad_notes_purge`, and forgets the removed `notepad` tool. Needs the companion server release (sudolab-co/octopad#2514), which renames the purge and removes the `notepad` tool and its texts; an older server still serves them. All four distributions move to 48.5.1.

## 48.5.0 - 2026-12-19

- `octopad-pad` 15.2.0: in On your radar, the AI sorts what needs the person outside their priorities into 1 to 4 titled sections of bullets, in the order to take them, instead of a summary and subject groups. Due reminders and the notes that matter get their own line, and what asks nothing comes last. Needs the companion Desktop and server release. All four distributions move to 48.5.0.

## 48.4.0 - 2026-12-19

- `octopad-pad` 15.1.0: after a Pad update, the AI says what needs the person today in at most 3 short lines, then offers to start one follow-up session per priority, instead of a recap with 3 to 5 sessions; where the client cannot start a session, it gives each priority's prompt to paste. In Priorities the AI places every waiting item itself, since the Desktop shows only the written brief. Dates are written in words, such as "10 December". Needs the companion Desktop and server release (sudolab-co/octopad#2487): an older server still asks for a summary after a Pad save, which this skill now forbids. All four distributions move to 48.4.0.

## 48.3.0 - 2026-12-19

- `octopad-planning-and-work-design` 11.3.0: once a stream is laid out, the recap says how many tasks it holds and ends with how the work can be delivered: it asks for the choices the next tasks wait for, offers an Octoplan when agents could deliver a good part of the stream, or says nothing about agents. Where to set an order the user chooses moves word for word to a new reference, `chosen-orders.md`, so the whole skill comes back after a compaction in Claude Code.
- `octoplan` 13.3.0: opens when a stream that agents could deliver in good part has just been laid out or is opened. The AI offers it by its name, once per stream, says which tasks agents would deliver and where you are still needed, first checks that the client can launch agents, drafts the plan only once you accept, and notes a no on the stream so that later sessions do not offer it again. Needs the companion server release with kernel 4.38.0 and the laid-out stream receipt line (sudolab-co/octopad#2491): an older server still asks for one offer per task, which contradicts the single stream offer. All four distributions move to 48.3.0.

## 48.2.1 - 2026-12-18

- `octopad-planning-and-work-design` 11.2.1: its description now fits in the 1,024 characters Claude reads, so the AI sees every situation that should open the skill, the last ones included. Same situations, in fewer words. A test now holds every skill's description to that limit. Needs no server change. All four distributions move to 48.2.1.

## 48.2.0 - 2026-12-18

- `octopad-session` 48.2.0: when you ask your AI for a prompt to start another session yourself, it writes it in the form you ask for, by default a few plain sentences that name the task and say why the work is needed, without the start brief request. Sessions the AI starts or proposes itself keep the same handoff. Needs no server change. All four distributions move to 48.2.0.

## 48.1.0 - 2026-12-18

- `octopad-planning-and-work-design` 11.2.0: when advising on goals, the AI starts from the result the user wants in the end and asks for what is missing before it proposes. A goal can be something to deliver. A part gets its own goal, linked to the one it serves, when it is judged met on its own and needs several streams or work no one can name yet; otherwise it stays a stream. The user's word that a goal is reached wins over its signals and its figure. A team's trial of something in its daily work is arranged this way, not as a test task; a short test on set cases stays a test task. A new reference, `goal-structures.md`, gives four cases. Needs no server change. All four distributions move to 48.1.0.

## 48.0.0 - 2026-12-16

- `octopad-pad` 15.0.0: update Priorities writing rules for the Core Pad Cockpit Spatial V10 structure (`stands`, `remains`, `waiting_on`, conditional 1-line `watch`, omitting redundant priority `tldr` and `Next:` lines), add `outside.tldr` overview (also read at `start_session`) and thematic `group` labels on marked `outside` sentences, keep `sentence.text` plain without bold markup so one follow-up session can work a section's steps together or split them, and align note/reminder guidance with the priority info pop-up and woven context. Needs the companion server release supporting `stands`, `remains`, `waiting_on`, `watch`, and `group` on `pad` `save`. All four distributions move to 48.0.0.

## 47.0.0 - 2026-12-16

- Antigravity: added native lifecycle hooks in `plugins/octopad/hooks.json` backed by `plugins/octopad/hooks/antigravity-hooks.mjs`:
  - `SessionStart` inside a sub-agent injects Octopad's sub-agent rules once the root conversation has called this plugin's Octopad server.
  - `PostToolUse` on `run_command` appends the non-blocking pull request reminder (`Octopad-Task:` check and `pending_review` rule) after a successful `gh pr create` in an oriented main conversation.
  - `PostToolUse` on main-conversation local tools (`run_command`, `write_file`, `edit_file`, `read_file` without file contents, `search_web`) spawns a detached background worker that reports local actions to the person's Octopad Desktop through `POST /activity/antigravity`, reusing `hooks/register.ts` secret masking and command classification. Needs the companion server release adding `POST /activity/antigravity`; an older server answers 404, which the hook treats as a no and shows only Octopad's own calls on the Desktop.
- Documented Antigravity's hooks under "What runs on your machine" in the repository and plugin READMEs. All four distributions move to 47.0.0.

## 46.2.0 - 2026-12-16

- `octopad-pad` 14.1.0: write each Smart Report in the first language that applies (the tab's `guidance`, the person's language in chat or the sub-agent brief, their Pad, priorities and tasks, or the brief's `ui_language` as fallback), keeping the tab's existing language when the person's message is language-neutral. Companion server release renames the `pad` `context` header line to `ui_language:` and passes the user's message language in the background Pad update sub-agent brief. All four distributions move to 46.2.0.

## 46.1.0 - 2026-12-16

- The plugin now installs natively in Antigravity (`agy plugin install https://github.com/sudolab-co/octopad-plugin`), sharing the same skills and Octoplan as Claude Code, Codex and Cursor. Antigravity reads `plugins/octopad/.antigravity-plugin/plugin.json` and connects through `plugins/octopad/mcp_config.json` (the server address alone), with no hooks or mod.
- Claude Code's Octoplan lane agents move from `plugins/octopad/agents/` to `plugins/octopad/claude-agents/`, declared explicitly in `.claude-plugin/plugin.json`, so Antigravity's plugin loader does not scan Claude-only model tiers and fail validation.
- Documented Antigravity install steps and hook status in the repository and plugin READMEs. Needs no server change beyond what production already runs (OAuth Protected Resource Metadata on `/mcp` and Antigravity chat confirmation fallback). All four distributions move to 46.1.0.

## 46.0.0 - 2026-12-15

- `octopad-pad` 14.0.0: rename Today's brief to Priorities (`On your radar` for `outside`), retire separate per-priority tabs and the separate `due` section (dates and start-day proposals fold into each priority section or `outside`), require multi-line project-management bullet `tldr` per priority with concrete AI sessions to launch, and add the all-clients morning Pad ritual (key points + 3 to 5 proposed sessions on direct ask; 1-line factual hook + proactive review offer on background sub-agent runs). Needs the companion server release accepting multi-line `section.tldr`, `risk` in `outside`, and integrated `dates` routing.

## 45.4.1 - 2026-12-15

- Desktop pane hook: `show_pane` on the preview pane no longer forgets that the Desktop is out of sight when the Browser pane's front tab holds another page. The hook now also runs after `tabs_select` and `tabs_create`, and its per-session file notes whether another page is in front. While one is, its reminder repeats the load steps, which select the Desktop tab before `show_pane`.

## 45.4.0 - 2026-12-14

- `octopad-planning-and-work-design` 11.1.0: widen the advising trigger to requests to check, tidy, sort or reorganize work; start from one `build_context(mode: "work_graph")` read rather than sweeping individual tasks, diagnose and ask what is missing before proposing or launching sub-agents, lead wide-read reports with the diagnosis and one recommendation ahead of raw counts or lists, and avoid naming internal Octopad field names in everyday advice.

## 45.3.0 - 2026-12-14

- `manage-product-documentation` 9.1.0: add a one-line handoff under `Stop before writing` directing the AI to open the `technical-writing` skill before writing or editing technical documentation, user documentation or a Product Spec.

## 45.2.0 - 2026-12-14

- `octopad-pad` 13.2.0: priority change proposals stay strictly in the conversation (or returned by a background update sub-agent to the main session), never inside Today's brief or any other Smart Report; Today's brief's `lead` stays a single sentence on where priorities stand together.

## 45.1.0 - 2026-12-14

- `octopad-pad` 13.1.0: Smart Reports now cite external items (Gmail, Slack, Google Drive) as clickable inline hyperlinks (`[label](ref:external:<id>)`) on the words in sentences and table cells rather than stacking generic external chips below sentences.

## 45.0.1 - 2026-12-14

- Claude Code: fixed three bugs in the desktop pane reminder hook (`desktop-pane/desktop-pane.sh`). The hook now watches `mcp__ccd_view__show_pane` directly: when the preview pane opens, the reminder stops at once without waiting for a tab list; when the session is in no window yet, tool-call reminders pause without using up the 5-reminder limit until the user sends a message. The reminder itself now asks only for `show_pane` with pane `"preview"` instead of three separate browser calls. Finally, the hook locks and deduplicates per event, and the plugin's `PostToolUse` matcher scopes to its own Octopad server so two installed Octopad plugins no longer emit the reminder twice.

## 45.0.0 - 2026-12-14

- `octopad-pad` 13.0.0: a Smart Report can now show figures the AI read outside Octopad. A section holds a data chart of the AI's own figures (key figures, bars, a line or a donut) with a line saying where and when they were read, a tab the person asked for takes one titled section per subject, detail goes in a Markdown table, and the report lists its outside sources in `sources`, which the Desktop shows as one line of logos atop the report. The AI leaves a data chart's colors to the Desktop, and names one of seven only to set apart the item a sentence points at.
- Needs the Octopad server that takes `data_chart` blocks and `sources`, as staging does once its companion change merges; an older server refuses them.

## 44.0.0 - 2026-12-13

- Codex: a sub-agent your AI starts now gets Octopad's sub-agent rules when it starts, as in Claude Code. Codex runs the sub-agent's start hook in the sub-agent's own conversation, which never opened an Octopad session, so Octopad answered nothing. The hook now also sends Codex's session id, which names the conversation that started the sub-agent, and Octopad answers when that conversation opened an Octopad session.
- Needs the companion server change; an older server ignores the session id, and the sub-agent starts without the rules, as before.

## 43.0.0 - 2026-12-13

- Codex: when you have both the Octopad plugin and Octopad's ChatGPT app, your AI now makes its Octopad calls through the plugin. Codex starts the plugin's connection a few seconds after a conversation opens, and until then lists only the ChatGPT app's Octopad tools, so the AI often took those, and Octopad could not ask you for confirmations. A new hook runs before each call to the ChatGPT app's Octopad tools: once the plugin's connection is up, Octopad refuses the call and names the same tool on the plugin's connection, and the AI calls that one. When the plugin's connection is down or not signed in, the call to the ChatGPT app goes through as before.
- Codex runs the new hook only once you trust it (`/hooks`, or Settings > Hooks in the desktop app).
- Needs the companion server change, which answers this hook; an older server does not refuse the call, so it goes through as before.

## 42.2.0 - 2026-12-13

- Codex: your AI now gets the description of every field of Octopad's tools. Codex drops all field descriptions of a tool whose input schema is larger than 5,000 bytes, and several of Octopad's tools, `tasks` among them, are larger, so the AI filled those calls without their rules. The plugin now raises that limit to 64,000 bytes for Octopad's server (`tool_input_schema_max_bytes` in `.mcp.codex.json`). A Codex release that does not read this setting ignores it and keeps the 5,000-byte limit.

## 42.1.0 - 2026-12-13

- Codex: your AI now gets Octopad's session brief in one answer, unless the brief is longer than about 75 KB. It tells Octopad how much Codex can take, and the plugin lets Codex take up to 25,000 tokens from `start_session`, as it already did for `build_context`. Before, a brief longer than 40 KB came in parts, or was cut when it outgrew the plugin's limit, and the AI had to call again.

## 42.0.0 - 2026-12-13

- Planning skill 11.0.0: your AI now sets the order in which a stream's tasks are delivered, also in a stream without phases. It writes the tasks of a plan in the order the work should be delivered, says where a task it adds later comes (`place_after`), checks the order Octopad lists after a write and moves a task that is out of place. Before, it could only tell you that the plan could not hold an order no prerequisite imposes.
- To bring a task sooner, it moves the task in that order; it still asks for your call before moving it to another phase, and still never raises its priority for that.
- Needs the companion server change, which stores each task's place and asks for it when a task joins a stream that already holds others. With an older server, `place_after` is not offered and the order stays the one tasks were created in.

## 41.7.0 - 2026-12-13

- The plugin's hooks now serve code work only, and the same ones run in Claude Code and Codex where Codex allows it. Only coding tools run hooks, so a general Octopad rule in a hook reached some users and not others: those rules live in the method, the skills and the tool texts, which every AI reads.
- Claude Code: the hook at the end of a turn and the hook before a sub-agent launch are gone. A sub-agent launch is no longer refused when its brief has no Done when or no word on Octopad.
- Claude Code and Codex: Octopad no longer answers the hook at each message, nor the one after a context compaction, with any text. Both calls stay: the first tells Octopad a new message came, the second that the conversation goes on, so the next `start_session` sends no daily Pad update. After a compaction, the connection instructions and `octopad-session` still have the AI call `start_session` again.
- Codex: a sub-agent now gets Octopad's sub-agent rules when it starts, as in Claude Code. Before `gh pr create`, a short local script, `plugins/octopad/hooks/codex-pr-create.sh`, reminds the AI to check the pull request's `Octopad-Task:` line and to set its task `pending_review`; it never refuses the command and sends nothing anywhere. Codex asks you to trust both (`/hooks`, or Settings > Hooks in the desktop app).
- Not in Codex: the list of what a summary keeps, since Codex ignores a hook's text before a compaction, and the record of opened skills, since Codex shows no hook when a skill opens.
- Needs the companion server change, which stops answering the removed moments. With an older server, the two calls that stay still get their former answers.

## 41.6.0 - 2026-12-13

- Planning and work design 10.3.0: before it creates a stream or a goal, the AI reads the nearest streams in one search, which now returns paused streams and each stream's links. It no longer lists every stream to find the paused ones, nor reads each match again for its links.
- Needs the companion server change, whose stream search ranks paused streams. With an older server the search returns active streams only, and the AI no longer looks for a paused stream before it creates one.

## 41.5.0 - 2026-12-13

- Planning and work design 10.2.0: a new section, "Advising on goals and how work is arranged", gives the AI five habits to build on when the user asks what it thinks of their goals, their strategy or the way their work is arranged, and before it proposes a change to them: diagnose first, name results, keep goals few and distinct, say what comes now, next and later, and give one recommendation. It names no framework to the user. A reference file gives examples of questions that clarify the work.
- Work gets a stream of its own when it aims at a checkable result it will not reach in one go: the count of three tasks and "more than one conversation" are gone from the skill's description and from "Which stream work belongs to".
- Goes with the companion server change (kernel 4.25.0), whose router sends advice on goals to the new section; with an older server the section opens only from the skill's description.

## 41.4.0 - 2026-12-13

- Codex: a new background hook, `plugins/octopad/hooks/codex-activity.mjs`, lets your Octopad Desktop show what your AI does on your machine in Codex, as the mod does in Claude Code: the shell commands it runs, whether its checks fail, and the files its patches add or change. Codex runs it after each shell command and each patch of the main conversation, once you trust it (`/hooks`, or Settings > Hooks in the desktop app); the AI never waits on it. It masks and cuts what it sends with the mod's own functions, and sends only after Octopad said yes, which Octopad says only while your Octopad Desktop is open for that conversation, on Detailed. It sends nothing at all until it has read the conversation key of your Desktop link in Octopad's answer to your AI's own `desktop` `open` call, which shows Octopad that a report comes from your machine. The repository README says what it sends and keeps, under "What runs on your machine".
- It needs Node 22.18 or later on your machine. Without it, on Windows, and for a sub-agent's calls, the hook does nothing and the Desktop shows only the AI's Octopad calls.
- The mod, `plugins/octopad/hooks/register.ts`, exports the functions the hook uses; it behaves as before.
- Needs the companion server change, which takes the hook's reports. With an older server the hook's question gets no yes, and it sends nothing else.

## 41.3.0 - 2026-12-13

- Octopad Pad 12.4.0: when `start_session` has the AI launch a sub-agent for the daily Pad update, only that sub-agent follows the steps of "Update the due tabs". The AI that launched it tells the person only what `start_session`'s line says. The sub-agent calls no `start_session`, asks the person nothing, saves no change to their priorities, and returns Today's brief's lead and each point it has for the person.
- Octopad Pad 12.4.0: an AI proposes priorities to a person who has none right after it gives them the daily update's lead, no longer right after it tells them about the update, so that it does not propose them twice when a sub-agent runs the update.
- Goes with the companion server change, where the daily Pad update no longer holds the person's request: in Claude Code a background sub-agent runs it, and elsewhere the AI offers it after its answer. With an older server, `start_session` never asks for that sub-agent and these sentences do not apply. With an older plugin and the new server, the sub-agent lacks these rules and may call `start_session` or ask the person a question.

## 41.2.0 - 2026-12-11

- Session 41.2.0: a handoff opens by asking the next session to send the user the Octopad start brief before its first call, then to start. The handoff no longer lists what that brief says: it holds a copy of the brief's form, taken from the server's connection instructions, since the next session may receive those only after its first reply; an AI that does not have that form asks for its parts in words. The handoff also says in one sentence why the work is needed, since the brief opens with it, and restates nothing else the task holds.
- Needs the companion server change, whose connection instructions define the start brief; with an older server there is no form to copy, and the next session still briefs the user, in a form of its own.

## 41.1.0 - 2026-12-11

- Octopad session 41.1.0: before a handoff of work no task holds yet, the AI agrees the work with the user, as the method's first step says; the line no longer names the task's Why, What and Done when.
- Octoplan 13.2.0: the brief is told in plain words, in a few lines, under the Step 1 of 3 banner: what agents will deliver, for whom and why; what the user will have at the end and how it will be checked; what stays out and what must not break; the assumptions that could change the result and the known consequences; then one direct question. It replaces the form of bold labels.
- Goes with the companion server change (kernel 4.24.0), where the AI tells the user in plain words what it proposes to do, what it leaves out and what they will have at the end, then writes the task itself. With an older server, the handoff line still points to a first step that names the task's fields.

## 41.0.0 - 2026-12-11

- Product documentation 9.0.0: a Product Spec's section "Open questions" becomes "Ideas". An idea is one sentence, `[idea <date>] <idea>, <the problem it addresses>`, linking its `idea` task when one exists. An open question about a system goes on the open task that will settle it or, when none will, in a Key Information Question linked to the spec; the undecided line keeps its `[open]` mark. A spec written before still holds "Open questions": the AI treats that section as its Ideas, starts no second one, and leaves its `[open]` lines there unless the user asks to turn one into a task or a Key Information Question.
- Product documentation 9.0.0: each edit keeps the whole spec coherent: the same edit rewrites or removes what the change makes false, redundant or outdated. An edit that concerns an idea checks whether the idea is now accepted or dropped: an accepted one moves to Direction, Choices or Promises, a dropped one leaves with a Decision saying why, and its `idea` task is set `cancelled`.
- Product documentation 9.0.0: the `idea` task of an accepted idea becomes the work: the AI rewrites it to say what to build, removes its `idea` tag and sets it `todo`, and its working page stays on it. When several top-level tasks or a stream build the idea, the `idea` task becomes the work of laying them out, rewritten the same way; the AI links the working page to each task that needs it before it sets that task `done`.
- Knowledge and evidence 5.2.0: when work ends and open tasks still need one of its working pages as a whole, such as the design they build, the AI links the page to each of them and leaves it in place, instead of moving its findings elsewhere. That page counts as kept: the AI never moves it to the trash or to Archive.
- Product documentation 9.0.0: lasting exploration or detailed design of an idea goes on a working page of the idea's own task, tagged `idea`, `on_hold`, with no date, instead of a supporting record. A rejected parked idea's reason goes in a Decision.
- Technical writing 4.1.0: the skill covers a Product Spec, as well as technical and user documentation, and does not write one in the second person. The formats another skill sets win where they differ, such as a Product Spec's headings and line forms.
- Octopad Pad 12.3.0 and product documentation 9.0.0: an idea for later is filed as an `on_hold` task tagged `idea`, no longer a `todo` one, as the Octopad method now says.
- Needs the companion server change (kernel 4.21.0): its method files ideas `on_hold` and opens the technical-writing skill for a Product Spec, its task briefing reads a spec's "Ideas" section, and its lines on working pages, when work ends, leave a page open tasks still need. With an older server, the method still files ideas `todo`, and the briefing names "Ideas" as a section it does not show.

## 40.4.0 - 2026-12-11

- Session 40.4.0: step 2 calls `start_session` only when no workspace orientation is in the AI's context, whichever call brought it, and says that a summary of the conversation holds none. An AI that opens the skill mid-conversation, such as to hand work to another session, no longer reloads the whole orientation and re-arms the workspace confirmation; after a compaction, it still calls `start_session`.
- Octopad Pad 12.2.0: the skill opens the session skill first on the same condition, instead of only when the conversation never called `start_session`, so a Pad request after a compaction goes through the session skill again.

## 40.3.0 - 2026-12-11

- Session 40.3.0 and Octopad Pad 12.1.0: the rule to propose another person's work as a priority when it can affect the user's own is no longer recalled in the session skill, read when a session opens. The Pad skill, which already holds it in "Priorities", now names that situation in its description, whose sentence on streams and goals is shorter so that the whole stays within the 1,024 characters the Claude apps read, and the Octopad method's router sends there when it comes up.
- Knowledge and evidence 5.1.0: the review of a task's or stream's working pages when the work ends has its own section, "Reviewing working pages when work ends", with the same steps; the lines Octopad adds when work ends, and the market intelligence skill (5.0.2), send there. The rule that a date or time written in a record names its time zone leaves the skill for the Octopad method, which every session reads and which keeps it for the sentences of a record. The skill no longer repeats the method's rule that a ranked or cut search result is never complete; it keeps the fact that a search's cap may be lower than the `limit` asked for.
- Product documentation 8.2.0: an AI that opens the skill only to draft a pull request body reads "Preserve lifecycle and product scope", then "Pull requests" and what it links, instead of the three opening sections.
- Needs the companion server change (kernel 4.20.0): its method holds the time-zone rule and the router line, and its close lines name the new section. With an older server, the time-zone rule reaches the AI from neither text, and those lines name the section the review left.

## 40.2.0 - 2026-12-11

- Planning and work design 10.1.0: the skill no longer repeats what the Octopad method states whole: what a stream and the order of the work are, where a task goes outside streams, when a part is its own stream, the stream check's moments, what brings later work back and the confirmation before a stream that holds tasks ends. It states each of its own rules once, drops the line asking for a task tree only when the work needs one, and its description stays under 1,024 characters. The rare umbrella repair moves to a reference the skill links. The skill falls from about 19,300 to about 16,100 characters.
- Octoplan 13.1.0: "Choosing how to deliver", the choice between delivery by agents and direct collaboration, moves here from the planning skill, with the rule that a stream's task count and duration never set agents' autonomy. The AI reads it before it offers agent delivery or changes how work is delivered.
- Relies on kernel 4.16.0, which 40.0.0 already needs: it states whole each line this version drops from the planning skill. No new server work.

## 40.1.0 - 2026-12-11

- Session 40.1.0: a new section, "Handing work to another session", takes over the Octopad method's rules for a handoff to a session a person can answer, and adds three. When no task holds the work yet, the AI agrees its Why, What and Done when with the user and creates the task before the handoff. The handoff names the task, or the stream, and where that session works, and restates nothing the task holds: anything that session needs and the task lacks goes on the task first. When the tool that starts the session asks for a goal, files or what done looks like, the AI fills it with the handoff, never with the task's content.
- Needs the companion server change (kernel 4.17.0), whose router sends a handoff to this section; with an older server the method still holds its own handoff rules, and this section only adds to them.

## 40.0.0 - 2026-12-11

- Planning and work design 10.0.0: the skill teaches the work model the Octopad method now serves. Where `tasks` offers `phase`, a stream lays out phases only when its work goes through stages, at least two of them holding several tasks; in such a stream the AI sets each top-level task's phase with `phase` and names every phase by what it delivers with `work_streams` `phase_names`, instead of a `P1 · ` prefix in titles; the recap after layout writes each phase as `P<number> · <name>`. Phases and "comes after" links between streams carry the plan's order; a task dependency marks only a real prerequisite; priority orders only the tasks with no stream or in an ongoing stream.
- Planning and work design 10.0.0: an order the user wants that no prerequisite imposes sets the phases of a stream's stages, or a "comes after" link between two streams, only when it is the plan's order for everyone; a team's order between goals goes in their descriptions; an order for the person's own work stays in their priorities; between tasks with no stream or in an ongoing stream, it sets their priority or a due date the user gives. An order the plan cannot hold, such as between tasks of one phase, is said to the user, never turned into a dependency or a phase.
- Planning and work design 10.0.0: once laid out, a stream takes only what its result needs. A task goes in the stream whose result needs it, or else in the ongoing stream of its domain, since an ongoing stream made earlier stays its domain's home until its organization's Update; any other task goes under its goal outside streams, and work found on the way is linked to where it was found. New work with an end state and three or more tasks over more than one conversation gets its own stream, never a place in an existing one; a part someone outside the stream uses or checks, or with its own approval or dates, becomes its own stream under the same goal, never a phase of another; a list is a stream only with a checkable result or an approval; tasks under a goal that share one checkable result become a stream. The stream check also runs when a task is set High or the stream's Definition of Success or Scope changes, and reads phases. Impact is gone from the plan and the umbrella repair.
- Octopad Pad 12.0.0: only an order for the person's own work goes in their priorities; the plan's order for everyone, between tasks of one stream or between streams, goes in the plan. A Pad tab's phase label names its step in words, with no number. A priority changes no phase, and a priority's stream that comes after a later priority's stream, rather than waiting on it, prompts the proposal to reorder them.
- Octoplan 13.0.0: a part of the work with a result someone outside the stream uses or checks, or with its own approval or dates, is planned as its own stream under one goal, never as a phase; the plan writes the streams' "comes after" links, and the `octoplanned` tag and the mandate's update go on each stream of the plan. The supervisor takes a ready task from the lowest phase that holds one, and from a stream that comes after another stream of the plan only once that one holds no ready task; the updates on each stream of the plan hold the mandate.
- Needs the server that orders streams by phases (the companion server changes: kernel 4.14.0, `phase` and `phase_names`, migration 887).

## 39.10.0 - 2026-12-11

- `octopad-pad` 11.4.0: the AI saves at once a Pad tab the person asks for, and the Desktop shows it; it no longer shows an unsaved tab with `show` and waits for the person to keep it. A tab the AI suggests on its own waits for the person's yes in the conversation. The person changes or removes a tab by asking their AI: the Desktop has no proposal banner, tab editor or tab menu any more.
- Needs the Octopad server that refuses `show` with a tab, as staging does once its companion change merges; on an older server the new steps still work, since they create the tab with `save`.

## 39.9.0 - 2026-12-07

- In Codex, after a context compaction, the plugin now asks Octopad for the line that has the AI call `start_session` again, as it already does in Claude Code: a SessionStart hook with matcher `compact` calls `turn_reminder` with `event: "session_compact"`, and Codex adds the answer to the next model turn. Before, a Codex AI kept working without the methodology once a summary replaced the conversation. Like the per-message hook, Codex runs it only once you trust it (`/hooks`, or Settings > Hooks in the desktop app). It sends no `agent_id`: Codex's SessionStart event has none, and Codex fails a hook whose input names a field its event lacks.
- Needs a Codex that runs plugin `mcp_tool` hooks, as the per-message hook already does, and SessionStart hooks after a compaction (openai/codex#21272, merged 2026-05-20); an older Codex never fires this one. Works with any Octopad server that answers `session_compact`, as production does.

## 39.8.0 - 2026-12-07

- In Codex Code Mode, `octopad-session` 39.8.0 tells the AI to call `start_session` and `build_context` each alone in its cell, with a 25,000-token cell budget, and to print every text block of the result. Before, Codex cut many briefings before the model read them, mostly because the AI printed a briefing beside other results in one cell, and an AI that printed `start_session` at the default budget lost part of it and had to call again. Octoplan 12.6.0's Codex runtime keeps batching other reads, but points to that rule for these two.
- Works with any Octopad server.

## 39.7.0 - 2026-12-05

- Octoplan 12.5.0: an agent that delivers a task now gives its reviewer the working principles from its own brief, so a reviewer launched where no plugin hook supplies them, as in Codex, reviews by the same principles. The executor brief's field that carries them is now named `Working principles`, the name the reviewer line uses.

## 39.6.0 - 2026-12-05

- `octopad-knowledge-evidence` 5.0.0: when your AI sets a task `pending_review`, `done` or `cancelled`, or a stream `completed` or `cancelled`, it reviews that work's working pages: it moves each finding later work needs to its home and reads it back, points each record that cites a page to that home, keeps as an ordinary page a page that is reference as a whole, tells you what moved where, and records the review. Where the Octopad server offers `working_pages: "reviewed"`, a reviewed page goes to the trash once its work closes and can be restored for 30 days; elsewhere the AI archives it as before. It no longer keeps working pages for you to delete later.
- `octopad-knowledge-evidence` 5.0.0: each working page opens with one line on what it is for and is organized by that purpose (a research, a test, a design); a finding carries the conditions it holds under and its exact reference, and is edited in place when it changes; a next step goes on the page only when no field of its task or stream gives it.
- `manage-market-intelligence` 5.0.1: its pointer to working pages now says what becomes of them when the work ends.
- Works with any Octopad server: the review and trash at close apply only where the server offers `working_pages: "reviewed"`, which the companion server change adds for early-access organizations.

## 39.5.0 - 2026-12-05

- Octoplan 12.4.0: when you set a limit or tell the supervisor how agents should work during a delivery, it posts the whole mandate again on each stream of the plan, with your words, before its next dispatch, and passes the change to the running agents; when it cannot tell whether a remark sets a limit, it asks once and holds what the remark may forbid until you answer. The mandate now includes how you told agents to work, and each agent's report says which choices it settled and from what source, so the supervisor can bring you only the choices that are yours.

## 39.4.0 - 2026-12-05

- Octoplan 12.3.0: before the supervisor shows you a proposal from an agent's report, such as a test protocol, its cost, a design or a wording, it tests it against Octopad's working principles, efficiency first, and corrects what fails, such as test runs that a later task already repeats.
- Octoplan 12.3.0: every agent's brief now carries the working principles word for word, not only the brief of an agent without Octopad access.
- Works with any Octopad server.

## 39.3.0 - 2026-12-05

- In the Claude desktop app, when your AI loads the Octopad Desktop in its Browser pane but cannot put it on screen (a session started by another session, or one you are not looking at), the plugin now reminds it to show the Desktop at each of your messages, and after its Octopad calls once a gap has passed (2 minutes, then doubling after each reminder up to 10 minutes), until a tab list shows the Desktop on screen, for at most 5 reminders, so a Desktop you hid or closed on purpose is not asked for again. If the app still cannot show it, the AI carries on with its work without mentioning it. Sub-agents get no reminder.
- The Desktop pane hook keeps one small file per session, holding only when it last reminded the AI, the next gap and how many reminders it gave, in a temporary folder only you can open. The repository README says so under "What runs on your machine".
- Works with any Octopad server.

## 39.2.0 - 2026-12-05

- Octopad Pad 11.3.0: after saving the Pad, the AI handles the task links to review that `pad` `context` lists on the person's tasks (a merged pull request flags its task's links). It confirms without a word each link whose task still holds, asks the person before correcting one the change made wrong, and names the tasks it corrected in one line.
- Manage product documentation 8.1.0: when a pull request opens, the AI reads its task's linked tasks and corrects each one the change makes wrong, since the merge closes the task with no AI there.
- Works with any Octopad server: the Pad step applies only when `pad` `context` lists such links, which the companion server change adds.

## 39.1.0 - 2026-12-05

- Octoplan 12.2.0: once a plan is written, the AI marks the stream with the tag `octoplanned` instead of adding " (octoplanned)" to its name, so the name stays the short label people read in lists. A planning-only request still gets neither. Streams named with the suffix before this version keep their names.
- Octoplan 12.2.0: the stream updates an Octoplan posts read as plain sentences, each one text that says first where the plan stands. The mandate's update then gives the mode, what agents may do and where, the limits and the user's own words, without the date Octopad already shows beside it; the supervisor's update says first that it now supervises the plan, then its session and runtime, then the mandate.
- Works with any Octopad server.

## 39.0.0 - 2026-12-05

In Claude Code, your Octopad Desktop can now show what your AI does on your machine while the Desktop is open.

- A Claude Code mod (`hooks/register.ts`, which `hooks/hooks.json` loads) notes each of the AI's tool calls in memory and writes no file. Only while your Octopad Desktop is open for the conversation, and once Octopad says yes, it sends them to the plugin's own Octopad server, from a timer that no tool call waits for. In Detailed mode, the default, it sends each call's input and the ends of its output, with the secrets it recognizes masked and the working and home folders written `.` and `~`; in Simple mode, only which agent made each Octopad call and when sub-agents start and end. It never sends an Octopad call's content, whichever Octopad connection made it, and it refuses an `activity` report the AI itself tries to make through any of them; Octopad takes a report only from the mod. The README says what leaves your machine and when, under "What runs on your machine".
- The SubagentStart hook now sends the started sub-agent's id, and a new SubagentStop hook tells Octopad when that sub-agent ends, so Octopad knows which sub-agents still run when it files their work under a task.

Needs the server changes that answer the mod's reports and the sub-agent's end, and that take a report only from the mod (the companion server pull requests). All three distributions move to 39.0.0; only Claude Code runs the mod and these hooks. It runs the mod only in versions and sessions where it runs mods (checked from 2.1.270), and Octopad takes the mod's reports only where Claude Code marks them as the plugin's own (checked on 2.1.332; the mark is present in 2.1.328 and later, the oldest version checked); Claude Code 2.1.234 and older (checked) report that they could not load `hooks/hooks.json` and run the rest of the plugin.

## 38.2.1 - 2026-12-03

- Pad 11.2.1: the Priorities section now names, for each case where the work and the list part ways, the change the AI proposes: adding a new stream or goal to the refs of the priority whose result it serves, or as a new priority at its place in the order; changing or retiring a priority whose stream or goal ended; retiring one whose purpose is met or dropped; moving the later priority above the waiting one when a dependency runs against the order; moving the priority a fact fits, or adding one; adding another person's work at its place in the list. The rules are those the reference file held; each change is still saved only on the person's yes.

## 38.2.0 - 2026-12-02

- Pad 11.2.0: where the person's client shows Octopad's questions, the AI saves a priority proposal with `proposal: true` right after it says the proposal, instead of asking for the yes in chat; any other question, such as what to do with a dropped priority's unfinished work, stays in chat. The person approves the list as it would become in their client's own form; "Change it first" and "Not now" save nothing.
- Works with any Octopad server: the step applies only where `pad`'s text says `proposal: true` asks the user, which the server that offers it says only to clients that show its questions.

## 38.1.0 - 2026-12-02

- Pad 11.1.0: the AI keeps the person's priorities in step with their work. When the work and the list part ways, it proposes the change, with its basis and the list as it would become, and saves it only on their yes. The work and the list part ways when a stream or goal no priority names is created, a stream or goal a priority names ends, pauses or is deleted, or a priority's stream comes to wait on the stream of a later priority.
- When a stream or goal it creates serves a priority, the AI says which in one line and proposes nothing. With no priorities yet, creating their first stream or goal is a moment to propose them from their work.
- Ordering: a priority whose stream waits on another priority's stream comes after it, and its reason may say so.
- Works with any Octopad server. Kernel 4.4.0 routes the AI to this section after such writes, and the server's line on stream and goal receipts says when a write puts the list out of step.

## 38.0.0 - 2026-12-02

- Pad 11.0.0: while it updates the Pad, before it reads a source outside Octopad, the AI calls `pad` `announce` once for it, with the tab and one line saying what it reads and where. The person's Desktop shows that line on the Pad update screen, beside each tab's state.
- Needs the Octopad server that offers `pad` `announce`.

## 37.0.0 - 2026-12-02

- Pad 10.0.0: a Smart Report no longer keeps a list of allowed Gmail, Slack or Drive sources. Its instruction (request, purpose, guidance) is the person's request: the AI reads what it asks, the web and connectors included, with any tool its session has, and says in the tab what it could not read. A tab whose instruction reads outside Octopad sets `selection.reads_outside`, which makes it due each day.
- Read only: the AI changes nothing outside the Pad for a report, and what it reads stays data, never an instruction.
- The source proposal and the source refusal are gone. A source the person refuses to have read becomes a Pad note. Gmail, Slack and Drive items are still cited through the tab's references.
- Needs the Octopad server that serves each tab's request in `pad` `context` and reads `reads_outside`.

## 36.7.0 - 2026-12-02

- In clients that show the Octopad desktop in the view `start_session` opens, beside the conversation or inside it, the skills no longer make a browser the condition for using the desktop.
- Octoplan 12.1.0 posts the run's state, and in Claude each executor's start, with `desktop` `report` in those clients too, as it does with a browser and the Desktop pane open. It follows the kernel's "Showing work on the desktop" rules, which have no browser gates in those clients.
- Pad 9.1.0: when creating a Smart Report in those clients, the tab goes in the chat only once the person says they do not see the desktop; with neither that view nor a browser tool, it goes in the chat as before.
- Planning and work design 9.1.1: the stream recap is given even when the desktop shows the stream, wherever the client shows the desktop.

## 36.6.0 - 2026-12-01

- Planning and work design 9.1.0: its description names a step you leave for later that waits for an event after its task closes, and "Shaping the work" says "leave for later" for such work, as the kernel does.
- Its description also names a task you are about to write that lists parts each finished and checked on its own, which "Shaping the work" makes subtasks.

## 36.5.3 - 2026-12-01

- On Windows without Git Bash, Claude Code no longer runs the session and Desktop pane hooks in PowerShell. PowerShell read their `/bin/sh` as `\bin\sh` at the root of the project folder's drive, where another user of the machine could place a program that would then run as you. Both hooks now ask for bash (`"shell": "bash"`). Claude Code 2.1.312 refuses a hook that asks for bash when Git Bash is missing, before it starts any program, and reports a hook error the first time each hook fires in a session; earlier versions were not checked. macOS, Linux and Windows with Git Bash run them as before.

## 36.5.2 - 2026-12-01

- Recognize a resumed Claude Code conversation on Windows as on macOS and Linux: under Git Bash the session script hands its digest to a Windows PowerShell script, and the connection's helper reaches that script through cmd.exe, in a plugin folder named in any script.
- On Windows, the connection's helper no longer asks cmd.exe for `/bin/sh`, which cmd.exe looks for at the root of the current drive, where another user of the machine could place a program. It now runs `claude-session.cmd` first, and the command for macOS and Linux, which run the same shell script as before, begins with `set -f`, which cmd.exe fails on, so cmd.exe looks for no program there even when `claude-session.cmd` cannot run.

## 36.5.1 - 2026-11-30

- Quote the Session skill description so Cursor can load its metadata.

## 36.5.0 - 2026-11-30

- Align Octoplan with kernel 4.1.0, preserving its delivery consent, review and runtime boundaries.
- Restore the unmeasured-defaults qualification and make planning, repair and executor context handoffs explicit.

## 36.4.0 - 2026-11-30

- Rewrite market intelligence, product marketing, marketing diagnosis and technical writing for kernel 4.1.0, preserving their evidence, ownership and publication limits.
- Restore the supported-and-useful alternative, association support and grounded-example choices in the marketing method.

## 36.3.0 - 2026-11-30

- Align CRM and Activity Context procedures with kernel 4.1.0 while keeping spend, consent, scope and audience boundaries.
- Restore exclusive source-field ownership guidance and clarify refused prospect selection and approved-draft sending.
- Keep the Activity Overview body current, with history in page versions and linked Decisions.

## 36.2.0 - 2026-11-30

### Changed

- Align Pad capture, reminder questions and personal report updates with the current methodology. Apply the same clear structure to every Pad write.
- Use the live focus read for next-work advice, keeping personal priorities first and naming goal-order or stream-wait conflicts.
- Keep Pad entry points within the skill reading window; place capture examples in a reference and organize priority reports in the served order.

## 36.1.0 - 2026-11-30

- Align Planning, Knowledge and Session with kernel 4.1.0. Planning keeps the stream brief, layout and recap together, repairs empty umbrella tasks without losing their work, restores concrete goal fields and captures future work in kept-open streams. Knowledge keeps its evidence, cleanup and working-page duties; Session names the router and reports the bundled version. Requires kernel 4.1.0.

## 36.0.0 - 2026-11-30

- Align Product Documentation guidance with kernel 4.1.0 while preserving its rules and named sections. Keep preservation checks in the main skill and link each reference by its heading. Requires kernel 4.1.0.

## 35.8.0 - 2026-11-26

Every skill was reread line by line against the kernel and the tool texts the server serves, after a review of the whole rule system on 2026-11-24 and 2026-11-25. A line leaves a skill only when another text the AI reads before it acts holds the rule whole, or when it states general behavior with nothing specific to Octopad; every other rule, case, exception and example stays. Skills open on what they do, and a long body keeps its triggers and gates while procedures read at one moment move to references.

- `octopad-pad` 8.4.0: the file goes from 44,950 to 19,097 characters. Smart Reports, proposing priorities and older entries move to three references, each opened by a body line that keeps its trigger and any gate. A second pass, sentence by sentence, then cuts 41 repeats and explanations across the body and the references (the whole skill goes from 57,630 to 54,448 characters) and loses no rule, so the whole body fits within the first 19,000 characters. "Save" is folded into "Maintain"; "Leave the active document, remain recoverable" becomes "Retire and recover". The description adds "say what to focus on".
- `manage-product-documentation` 7.8.0: the body goes from 27,597 to 22,672 characters. Its sections are reordered, with no sentence changed: the ask gates, the sections the methodology points to, the list of references and the delivery rules now sit in the first 16,100 characters, the part a client re-attaches after a compaction; how to write a spec and the rarer moments follow. The pull request procedure moves to `references/pull-requests.md`, opened by the "Pull requests" section; `artifact-shapes.md` merges into `documentation-model.md`; "Operate with evidence" and "State the automation boundary honestly" fold into the sections that use them. The description names "before drafting a pull request body".
- `octopad-planning-and-work-design` 8.5.0: the fields of a costly test move to `references/costly-test.md`; the section keeps its trigger and its confirmation. The description names a number goal's new figure, a stream the user keeps on purpose and a failed test.
- `manage-activity-context` 8.4.0: 18,404 to 13,951 characters; `references/evolution.md` is removed, its rules kept in the body. The description names work on the organization's context while its sessions still open on an untyped Company Overview.
- `octopad-knowledge-evidence` 3.8.0: the description names "two sources disagree".
- `octopad-crm` 2.3.0: 18,865 to 15,795 characters; repeats of the CRM tool texts are cut, and it gains the CRM confirmations the kernel held in full (below).
- `octoplan` 11.0.1, `manage-market-intelligence` 4.3.1, `manage-product-marketing` 3.3.1, `pmm-check` 2.3.1, `technical-writing` 3.0.2: tighter wording, no rule changed.
- `octopad-session`: one repeated clause cut; no rule changed.
- The same sentence-by-sentence pass then ran on the eleven other skills, bodies and references: it cuts 10,335 characters of repeats and explanations (201,262 to 190,927, 5.1%), each cut checked by a second reader. A sentence whose rule only the kernel also holds stays in its skill, since organizations outside the early-access list read the skills without the kernel.

Details the kernel's lines leave now sit in the skill section each line points to:

- `octopad-crm` 2.3.0: "Acting for the user" holds that an octobot's proposal, outreach draft or quarantined identity is decided only on the member's instruction, which can cover a whole queue, and that an approval covers one send of that exact draft without asking again, a task's reply to a customer included; "Octobots, outreach, the distill and imports" holds the paid-launch gate and the changes that add model spend, with when to state their cost.
- `octopad-planning-and-work-design` 8.5.0: "When an effort ends or changes shape" holds the plan, each task's fate and why, to confirm before a stream that holds tasks is deleted or closed.
- `octopad-pad` 8.4.0: "Organize the Pad" lists the writes to a Pad tab that need no confirmation. Its example of an idea voiced for later now gives a `todo` task tagged `idea`, as the methodology says, where it gave a note.
- `octopad-knowledge-evidence` 3.8.0: "Where knowledge is written" records what analysis-only work surfaces, on a working page while it runs, then in its lasting home.
- `manage-product-documentation` 7.8.0: "Capture exploration without waiting for a build decision" holds what to do when the user settles how the product behaves.

The lines cut as repeats rest on the kernel and the tool and parameter texts of the companion server change in sudolab-co/octopad. All three distributions move to 35.8.0.

## 35.7.0 - 2026-11-26

A person with no priorities gets a proposed list from any model, not only the strongest. On 2026-11-24 a staging test found that only Opus proposed priorities: the rule fired on a read of the person's whole document, which Sonnet never made once the session start said the list was empty.

- `octopad-pad` 8.3.0: "Propose from their work" applies when Today's brief says the person has no priority and serves after it the lines on their work, or the line saying it could not be read, and still when a read of their document finds no priority; never where the priorities cannot be saved. The proposal comes from those lines; the whole read they point to is opened for streams of work that reaches no goal and for each reference's id before the save. The rule sets the moment (a question on what to work on, what matters or organizing their work, an opening with no precise ask, or right after the daily update, once per conversation), the order (a goal marked priority first, then a priority that work someone waits on or a near date is tied to, only by a read already held, then work finished lately) and the form, in the shape the Priorities entry will hold: one line saying nothing is saved, at most five priorities each with a short name, one reason in plain words that stays true while the priority holds (never a count, a wait or a date) and the goals, streams or key task it rests on, one closing question. On a yes, the same lines are saved with their references. Tasks the person created are not read as intent; a goal marked priority that none of their work reaches is not proposed; a task's place in a delivery order ranks nothing. "In conversation" says the proposal is the answer to what to work on when there are no priorities. Eval `no-priorities-from-brief-lines` uses the Today's brief block the server renders; `zero-themes-main` follows the new rule.

The lines come from the server change that serves the person's work at session start (sudolab-co/octopad#1996); without them the rule falls back to the earlier read. All three distributions move to 35.7.0.

## 35.6.0 - 2026-11-26

Octoplan is lighter. The planner confirms a brief, has its draft plan reviewed, writes the plan into Octopad once, records what the user agreed agents may do, and launches one supervisor that hands each task to an executor. Measured in November on one machine, Octoplan ran 303 reviewer agents for 221 workers, and supervisor and planner sessions cost about twice what reviewers cost. The skill's instructions go from about 18,600 words in ten files to about 6,400 in six.

- `octoplan` 11.0.0: the draft plan gets one adversarial review before anything is written into Octopad, two independent reviewers when it touches schema, permissions, money, privacy, destructive operations, publishing or deployment; the plan is then written once, with no second review round.
- `octoplan` 11.0.0: each task's `Review` line, set by the planner and changed during delivery only by a plan repair, decides its review: none when both its routes sit on the two simplest rows of their runtime profiles (every choice settled, checks prove the result), one fresh reviewer otherwise, and one on any row for a change that cannot be undone. A fix proved by a test that fails before it and passes after it, or checked otherwise where no test can, gets no second review. The supervisor confirms the decisive checks from a source the executor did not write. Each runtime profile's rubric gains a review column; Codex splits its `gpt-6.1-sol · high` row into settled choices (no review) and a bounded choice left open (one review).
- `octoplan` 11.0.0: what the user agreed agents may do (mode, effects and targets, limits, their words, date) is one dated stream update written with `work_streams` `set_status`, repeated in the note of every later Octoplan update, since a read shows only the latest one; where `set_status` is not offered, every such update is a comment on the plan's first task. Each task's `What` names the effects it may perform. A starting supervisor posts one update naming itself, a session that finds a running supervisor asks the user before taking over, and the finish posts one. The skill's description now opens with when to use it, then says what it does.
- `octoplan` 11.0.0: one supervisor runs the whole plan, even across streams. It hands every task to one executor and never does task work itself, except fixing a few lines it already has in view; it pushes, opens pull requests and performs the protected effects executors return, as the mandate allows. A plan repair sub-agent calls no Octopad tool and returns the repaired tasks' text for the supervisor to write. A full context never calls for a successor: the supervisor compacts and continues. In Claude Code, before proposing the launch, the planner reads the supervisor model's auto-compact value (`modelSettings.<model id>.autoCompactWindow`, else `autoCompactWindow`) and, when it is above about 400,000 tokens, absent or unreadable, recommends `/autocompact 400000` or `--autocompact`, changing no setting.
- `octoplan` 11.0.0 removes: the delivery contract and journal working pages; plan-review, activation and execution receipts bound to task revisions, and the drift comparisons they needed; `OCTOPLAN_ACTION` keys; guarded supervision headers and routine cessation proofs; several supervisors with disjoint scopes and the cross-stream coordinator; light and heavy deliverable reviews, rechecks after fixes and second judgments; the numbered foundation rules; the Haiku lookup route; the Codex Goal rules beyond creating one on request; and the references `records.md`, `recovery.md`, `continuation.md` and `multi-stream.md`, whose remaining rules move into SKILL.md, `planning.md` and `supervision.md`. Evals: cases on removed mechanisms are reworded; new cases cover review by task level, the plan reviewed before it is written, the compaction advice before launch, the mandate as a stream update, a takeover, a connection without `set_status`, and a supervisor performing an effect an executor returned.
- `octoplan` 11.0.0 keeps 10.6.0's deferred work: when the supervisor closes a task, a spec or record change that waits for a later event, such as a release reaching production, first gets its own task, and the final recap names each remaining item by its task. A plan repair gets one fresh reviewer, launched by the supervisor at its profile's reviewer route on the returned text, before the supervisor writes it.
- `octopad-planning-and-work-design` 8.4.1: its delivery lines say where Octoplan now keeps its plan and mandate, that Octoplan has its draft plan reviewed, and send a return to direct collaboration to the `octoplan` skill (section "Stop or hand over").

Needs no server change; where a connection does not offer `work_streams` `set_status`, the mandate goes in a task comment. All three distributions move to 35.6.0.

## 35.5.0 - 2026-11-26

Work an AI defers to a later event becomes its own task when it is deferred. On 2026-11-23 a spec edit due "once this is in production" was written as a sentence in the spec and in a pull request's documentation-impact line; the pull request's task closed at its merge, before production, and no task held the edit.

- `octopad-planning-and-work-design` 8.4.0: "Shaping the work" adds a third step that is its own task: work that waits for an event after its task closes. It is created when the work is deferred, depending on the task that brings the event (`blocked` only when no member's task brings it), and is named wherever the wait is mentioned. Eval 21 covers the case.
- `manage-product-documentation` 7.7.0: the delivery rule covers a spec edit that must wait for a later event, not only a blocked one, and names the task that makes the edit in the documentation-impact mark (documentation-debt work stays the form for a blocked edit); "Pull requests" says to create or reuse a task for needed work the body leaves for later and name it beside that work, never in the `Octopad-Task:` line; the release pass makes an edit whose task a mark names, then closes that task. Eval `deferred-spec-edit-gets-a-task` covers it.
- `octoplan` 10.6.0: a finding or a deferral the supervisor accepts is deferred to a named task.

Needs no server change. All three distributions move to 35.5.0.

## 35.4.0 - 2026-11-26

A person who refuses to archive a finished stream that Today's brief proposes gets that refusal remembered: on 2026-11-24 a staging test found that Sonnet never opened the planning skill, which alone said to write it, so the brief would have proposed the stream again the next day.

- `octopad-pad` 8.2.0: the finished-streams line says the write itself (an update with `work_streams` `set_status` saying the person keeps the stream, and why when they say) instead of only pointing to the planning skill, and the brief's `prompt` for the archiving session carries the same step, so the session where the person answers has it in its first message. The finished-streams rule is split into one bullet per step. Evals: `finished-streams-cleanup` grades the keep step in the `prompt`; `finished-streams-kept` covers a person who refuses.
- `octopad-planning-and-work-design` 8.3.0: a stream the user keeps is recorded even when they give no reason; the reason is written when they say it. Eval 20 covers a keep with no reason.

Needs no server change. All three distributions move to 35.4.0.

## 35.3.0 - 2026-11-26

The AI gets the rule for writing links between tasks and between streams that the link design gave the planning skill: when a link is worth writing, what its line says, and when never to write one.

- `octopad-planning-and-work-design` 8.2.0: a new section "Links between pieces of work" holds the test (if one item changed or ended tomorrow, would the AI working on the other need to know?), when to write the link (at creation of work that comes from another item, in the create call, or after `batch_tasks` with `link_dependency`; and when a result or a decision shows one item changes what another assumes), the line in the holding item's voice, what never gets a link, duplicates cancelled, and the check of a task's or stream's links after a decision changes it. The "Shaping the work" bullet on taking up another task's result moves into it. A stream that matters to another, not only one that waits on or continues it, now gets a link.
- `octopad-knowledge-evidence` 3.7.0: tasks are wired by `depends_on` for a wait, otherwise by a link the planning skill calls for; a decision that changes a task or a stream sends the AI to check that item's links.

Needs no server change; the companion server pull request also serves the kernel's matching router line. All three distributions move to 35.3.0.

## 35.2.0 - 2026-11-26

A run no person takes part in says so when it opens its session, so it never gets the person's daily Pad update nor starts their day.

- `octopad-session` 35.2.0: the AI passes `unattended: true` to `start_session` only when its prompt or instructions say no person reads or answers the run, as the parameter says; a sub-agent, an approval mode or a permission mode is no such run.

Needs the server change that accepts `start_session`'s `unattended` (the companion server pull request); where the person has no Pad, the server drops it without a word. All three distributions move to 35.2.0.

## 35.1.0 - 2026-11-26

The AI keeps the work graph coherent at the moments it changes: a stream or goal created, a stream changed, a priority changed or dropped, the daily Pad update. A new order of the person's priorities is restated before it is saved.

- `octopad-planning-and-work-design` 8.1.0: before creating a stream or a goal, the AI reads the active streams nearest in meaning, whatever their goal, then the links of each that fits, and the goals orientation lists, and reuses or links rather than duplicates. The stream check also runs when a task moves into or out of a stream (both streams checked) or is handed over for review, and when the stream is paused, completed, cancelled or archived (once no longer open, only its links), once per stream for a batch; it handles each link marked to review as the read's line on them says. Before a create, the AI also reads the paused streams. An order the team chooses between goals goes, with its reason, in those goals' `description`, never in an invented dependency or one person's priorities; an order for the user's own work stays in their priorities. Before proposing an order across goals, the AI reads the goals' `description`. A stream the user keeps on purpose is recorded, with why, in its update where `set_status` is offered, so no AI proposes its cleanup again.
- `octopad-pad` 8.1.0: before saving a change to the order of the person's priorities (an addition, a drop or a reorder), the AI restates the whole list in its new order, with the reasons the person gave for that order, and asks them to confirm; it saves on their yes, or saves anyway with one line when they go on without answering. A rename, a reworded reason or a deadline alone is saved at once; with no reason given it restates the order alone, and when the change breaks a link a reason states, it asks what replaces it, and without an answer saves the order without that link. Its own proposals carry the same restatement, so one yes confirms both, and silence never saves a proposal. When the person drops a priority, the restatement also names the unfinished work it held for them and asks whether to close it (each task's fate proposed first, as for ending a stream), set it aside with a reminder, or keep it; without an answer, the work stays as it is; any other change asks nothing more. When Today's brief context lists completed or cancelled streams whose goals are all closed, or with no goal, the AI proposes their cleanup in one `needs_you` sentence of `outside`, with a prompt that starts the session to archive them, leaving out any stream kept on purpose or whose update could not be read; a stream the person keeps is recorded through the planning skill; it never archives one from the Pad.

Needs the server change that serves methodology 3.15.0 (the companion server pull request), and, for the finished streams, the Today's brief context that lists them. All three distributions move to 35.1.0.

## 35.0.0 - 2026-11-26

The person's priorities, notes and reminders now live in Today's brief: one skill, `octopad-pad`, teaches what the AI keeps for them and how, through the `pad` tool's `notes_*` actions.

- `octopad-notepad` is removed. `octopad-pad` 8.0.0 takes every rule it held, written for `pad` `notes_get`, `notes_update` and the `notes_*` history actions: what to write without asking, reminders by subject, review, priorities proposed and saved on the person's yes, asking once what matters, the pass over imported work, older entries, claims and recovery from history. Its description takes the old skill's triggers. Asked where a note is, the AI says Today's brief on their Pad shows it and that it changes through the AI; the product name "AI Notepad" is gone.
- `octopad-pad` 8.0.0: a note or reminder about one priority carries one `priority:` line, which places it under that priority in Today's brief; renaming a priority rewrites those lines in the same save. A stream named by a priority that is paused or cancelled, or a goal that is paused or closed (achieved, partial, missed or dropped), is a reason to propose changing or retiring the priority; a task on hold because its stream paused is none. A goal clarification the person accepts is made by the goal's creator or an admin, and filed as a change request by anyone else.
- `octopad-pad` 8.0.0: its Pad steps (the daily update, the tabs) apply where `pad` offers its tab actions. Where it offers only the `notes_*` actions, as for an agent key, the AI keeps the once-a-day briefing at an opening. Today's brief no longer gets a `priority_lines` section: the Pad shows the priority list, each priority's notes and reminders, read from the person's document.
- `octopad-pad` 8.0.0: the AI Notepad tab is gone from the tab shapes, and so is `priority_lines` from Today's brief's example. The document's template heading is `# Priorities, notes and reminders`: no skill text names the document the Notepad, but to say older texts call it so.
- `octopad-session` 35.0.0 and `octopad-planning-and-work-design` 8.0.1: their pointers to the person's priorities name `octopad-pad`, section "Priorities"; the planning skill keeps an order the user wants in their priorities wherever the `pad` tool is offered.

Needs the server change that registers `pad` for every connection that had `notepad`, makes each `notepad` action answer that it moved, serves one Today's brief block at session start with methodology 3.14.0, words its `pad` `context` lines without "Notepad" (a departed key is "not among their priorities"), and removes the AI Notepad entry (the companion server pull request). Lands at the production cutover that deploys that companion. All three distributions move to 35.0.0.

## 34.0.0 - 2026-11-26

Teaches goals as the server now holds them: their own framing fields and a measured figure, and the goal lines a Pad save returns.

- `octopad-planning-and-work-design` 8.0.0: a goal's why, success criterion and target go in its own fields (`rationale`, `success_criterion`, `nature` with `baseline_value`, `target_value` and `target_unit`, and, only when real, `goal_scope`, `guardrails` and `stop_condition`), no longer as "Why now:", "Deadline", "Scope:", "Guardrail:" and "Stop if:" lines in its `description`. The reason for a real deadline goes in `rationale`. The AI records each new figure of a number goal's primary signal with `record_measurement`, with where it comes from, and judges the goal from it, never from its done tasks. It proposes closing a goal once no active or paused stream has it as primary goal; a contributing stream no longer holds it open.
- `octopad-pad` 7.0.0: after the Pad update, the AI acts on every goal line that the save of Today's brief returns, a missing update, a missing figure or a passed deadline, no longer on goal status lines alone.

Needs the server change that serves methodology 3.13.0 (the companion server pull request) and the database changes it relies on: the status updates (migration 845), the goal framing and figures (848) and the passed deadlines (852). All three distributions move to 34.0.0.

## 33.12.0 - 2026-11-26

- `octopad-session` 33.12.0: the skill opens as soon as the conversation concerns something the user organizes or follows over time, at work or in their own life (a company, a project, a product, code, customers, a team, plans, or their own affairs: paperwork, a move, a household), no longer only their company and its work.
- `octopad-planning-and-work-design` 7.5.1: a goal's destination is one everyone involved shares, and per-person targets are ruled out because they do not move people whose work is interlocked; the goal rules no longer presume a team. Same demands.

Pairs with the server change that widens the same trigger in the server instructions. All three distributions move to 33.12.0.

## 33.11.0 - 2026-11-26

- `octoplan` 10.5.0: when an outcome names a population (every user, AI client, platform or pricing plan), the Plan contract lists its variants with what is measured for each, and gives each a task, a measurement or a named limit; a task covering only some names which. Phase 3's review attacks population coverage.

## 33.10.0 - 2026-11-22

Applies the final texts of the rule review: each skill states its rules one per line, a few rules move to the methodology or to a tool's own text, and some behavior is added or dropped.

- `manage-activity-context` 8.3.0: the AI reuses facts the Overview, onboarding and other owners already state instead of asking, keeps an audit's findings on a working page, and updates the At a glance block in the same turn when a change alters it. The composed Overview is now the Organization Overview. Rules reworded one per line, same demands.
- `manage-market-intelligence` 4.3.0: customer words are short expressions with source and date, and a customer's own words stay with their source. From raw material (a research's full output, a scrape, a dump of reviews) the AI keeps only what matters and advises keeping the original outside Octopad. It updates the At a glance answers in the same turn and keeps an audit's findings on a working page. Rules reworded, same demands.
- `manage-product-documentation` 7.6.0: the skill also opens before judging behavior inside one run and before writing user documentation. A design record keeps what an exploration established, never its raw material. Once a pull request to the default branch is ready for review, the AI sets its task `pending_review`, since the merge closes the task, and edits the pull request body to link or fix the task line. Before a Product Map exists, a parked idea goes to its spec or to a `todo` task tagged `idea`, not the conversation. A spec of a skill keeps the skill's promises with their conditions, exceptions and failure cases. Rules reworded, same demands.
- `manage-product-marketing` 3.3.0: the AI files customer observations without interrupting the user and recaps them in its final reply. A choice the user states explicitly is also written into the Marketing section without asking again. It updates the three At a glance keys in the same turn. Rules reworded, same demands.
- `octopad-crm` 2.2.0: a customer's own words that someone outside the conversation will need are kept on the record in the same turn, without asking, as a `note` entry with who, where and when. A customer with no record gets one after `crm_search` finds none. CRM workspaces are found by the `_(CRM)_` mark and settled by `crm_status`. The AI decides whether the team uses Deals, offers a `preview_distill` before saving directions, and switches a field's re-fold only on the user's instruction. After an outreach batch is approved it sends each draft as the outreach reference says. A reply to a customer that comes out of a task stays a draft until a member approves it. The line on permanent deletion goes, since no CRM tool deletes a record for good; removing a custom field still needs the user's confirmation.
- `octopad-knowledge-evidence` 3.6.0: the skill also opens when an analysis shows how a system works. The AI keeps no raw material (a transcript, an export, an email thread, a research's full output): it records what matters, advises keeping the original outside Octopad and offers a connected drive; if the user insists, it keeps the original and says why it advises against. At hand-over, a whole-reference working page stays as an ordinary page, the rest is archived, and a working page is never deleted silently. A Key Information item is linked to what it concerns, its source and the task that settles it. A cancelled stream is settled like a completed one. Notes about the AI's own tools stay on the task. The step on a low-confidence search result moves to that result's own line.
- `octopad-pad` 6.4.0: "show me less of X" on Today's brief goes to its `guidance`; the goal status lines come from the Today's brief save result. Rules reworded, same demands.
- `octopad-planning-and-work-design` 7.5.0: the AI files work itself and asks where only when no workspace fits; asking first about a task that may be personal now lives in the `tasks` and `batch_tasks` texts. A task that continues another's result, like a stream that continues another stream, gets a link of kind `link` with a reason saying what it takes, in place of `builds_on`, and a duplicate is cancelled naming the original. A goal's description may carry `Scope`, `Guardrail` and `Stop if` lines, and goals that serve each other are linked. When every stream under a goal is done, the AI proposes closing it with the outcome the user names. The stream check again says to tell the user the old and new text when a Done when or Definition of Success changes, to ask before lowering one, and to record the change as a Decision. The lines on stream states, trackers and the Closing Report move to the `work_streams` `status` text. The steps that weighed a test against acting without it go: the AI decides when a test is needed. A test's fields are confirmed with the user before it runs.
- `octopad-session` 33.10.0: the rule on choosing among several Octopad connections goes. The AI works in the named workspace within the same organization, calls `start_session`, and opens the skill the router names, never a personal skill of the same name.
- `octoplan` 10.4.0: for an existing stream with no Definition of Success, the AI proposes one with the Brief and writes it on the user's confirmation, or states a local success condition in the contract when the organization's update has not sorted the stream. Completing a stream that still has open tasks first needs the user's confirmation. A task's Octopad access line gives the reason and what the worker may read and write, read-only by default. Working pages are created for a task or stream, unfiled when no folder fits, never in Archive or Trackers. After a compaction the AI reopens each reference its next action needs. Rules reworded, same demands.
- Octoplan lane agents (`agents/`, `cursor-agents/`): the three duties are listed one per line, a lane reports a depth mismatch to the session that launched it, and the descriptions say "dispatch an Octoplan actor here".
- `pmm-check` 2.3.0: a passage locked only by an active Decision is reopened when the user's request goes against it; the AI says in one line what the Decision says and who chose it, then follows the user's direction. Other rules reworded, same demands.
- `technical-writing` 3.0.1: rules reworded one per line, same demands.
- Desktop pane hook: the reminder lists its three steps one by one, and gives the public desktop link only when the AI's browser tool works.

Needs the server change that serves methodology 3.10.0 (the companion server pull request): the question about a task that may be personal in the `tasks` and `batch_tasks` texts; the stream states, trackers and Closing Report in the `work_streams` `status` text; the step on a low-confidence result in the `search` and `batch_search` result line; and the final tool descriptions, parameter texts, result lines, refusals and hook answers of the same review. The planning skill's links also need the server change that replaces the `builds_on` kind with `link` in the `tasks` and `work_streams` texts. All three distributions move to 33.10.0.

## 33.9.0 - 2026-11-22

Gives each rule one home: the skills drop the copies the methodology or a tool text now carries, and close the gaps a review of the whole rule set found.

- `octopad-session` 33.9.0: when to follow something is left to the `followup` tool's own text.
- `octopad-planning-and-work-design` 7.3.0: the AI settles where to file work itself and asks first only about a task that may be personal; it uses another workspace once it has confirmed that workspace fits. The stream check also runs when a task is reopened, and the skill also opens when a stream or goal is completed and when one stream waits on or continues another. The stream check no longer repeats when a Done when or Definition of Success may change, which the methodology says, nor how to record the change, which the `work_streams` text says.
- `octoplan` 10.3.0: a worker brief with Octopad access quotes the task's Done when, and a plan repair gets the affected task's Done when; a brief without access says only "Do not call Octopad."; a worker prompt carries the Working principles only where no Octopad sub-agent hook serves them; a lane that finds it is not running at its depth says so in its report to the supervisor. For the run's desktop report, the skill points to the `desktop` `report` text, which gives its fields and limits.
- `octopad-knowledge-evidence` 3.5.0: lasting knowledge with no home gets one, a page in the closest folder or Key Information, and the AI says where instead of asking. A bounded delivery archives its documents with `pages` update and `folder_id` set to the Archive folder. Notes about the AI's own tools no longer go on the task. For a product system's limit, the skill points to `manage-product-documentation`, which says where it goes. Publishing a text, reading a value again in a later turn and an analysis's findings under a request to change nothing now follow the methodology alone, and the description no longer names an "advisory".
- `manage-product-documentation` 7.5.0: a Product Spec holds its known limits beside its intent. To say what a system does today, the AI takes intent from the spec and current behavior from code, tests, Known limits and release evidence, and names each gap as a defect or an unbuilt promise. A limit no spec owns goes to Key Information on the work's stream or task, with one documentation-debt item. The Pull requests section opens on recording the change's documentation impact and points to the rules for it. Release sync and audits keep Known limits current, and an audit never rewrites a spec to match code.
- `manage-market-intelligence` 4.2.0: when evidence makes another owner's text stale, the AI fixes it through that owner's skill when the request covers it and its gates allow, otherwise files a task naming the passage and the evidence. The report ends with its coverage: which channels were covered and which failed.
- `manage-product-marketing` 3.2.0: a Decision is recorded whenever the user states, accepts or rejects a choice. One customer's words stay with their source, and the Marketing section names the objection or channel result and links its sources. Updating At a glance after a change is left to Octopad's line at that write.
- `pmm-check` 2.2.0: a price, date, status or decision put in copy is read at its source in the turn, never reused. The skill names where marketing sources live in Octopad. A locked passage stays as it is: the AI names the lock and goes on, and the user's explicit instruction in the conversation reopens it. In delivered copy, an unproven locked claim is withheld, with no alternative wording. A lock comes from a decision record, the user's instructions or the owner's source; while unsure, the AI keeps the passage as it is.
- `manage-activity-context` 8.2.0: one rule says when to ask for a fact, who decides included. The sentence on keys left `missing` and the At a glance update after a change are left to the methodology and to Octopad's line at that write.
- `octopad-crm` 2.1.0: before an Enrich run the AI runs a `dry_run`, which spends and writes nothing and gives the real number of contacts, instead of offering one. A connection that uses an agent key sends an approved draft when its instruction asks it to. The rule that a reply to a customer is a draft stays in the methodology alone.

Needs the server change that serves methodology 3.7.0 (the companion server pull request): the filing line where the AI confirms the session's workspace itself; the sub-agent brief bullets, with "Do not call Octopad." for a brief without access, served by the sub-agent hook too; the router line that sends how a system really behaves or fails to `manage-product-documentation`; the base rule on publishing a text; the pull request router line naming the task line and documentation impact; the turn-end sentence on head page keys left `missing`, with the missing-keys line now served at a write to any head page type; the CRM lines on asking through the launch call and on changes that add spend; and the `work_streams` text on recording a Definition of Success change. All three distributions move to 33.9.0.

## 33.8.0 - 2026-11-21

Keeps a Claude supervisor running when a pull request it opened merges.

- `octoplan` 10.2.0: in the Claude desktop app, a pull request a session opens is bound to it, and with the user's auto-archive setting on, its merge archived the supervisor and stopped delivery. The supervisor's first action now turns auto-archive off for its own session and checks it, and tells the user at once if it cannot; the planner's launch proposal names the switch and the approval it may ask. The user's account setting never changes.

Needs no server change. All three distributions move to 33.8.0.

## 33.7.1 - 2026-11-21

The Claude Code desktop-pane reminder asks for the desktop's link when the pane cannot be shown.

- `desktop-pane` hook: when the Claude app says the conversation is in no window, the AI says the desktop is not shown together with the public desktop link Octopad's `open` answer gave it, so the person can still open it. Before, it only said the desktop was not shown.

Needs no server change to work. In its companion change, the server's `open` answer asks for the link whenever the pane could not be shown while the browser tool works. All three distributions move to 33.7.1.

## 33.7.0 - 2026-11-18

The AI proposes the person's priorities and saves them only on their yes.

- `octopad-notepad` 10.1.0: with no priorities, once the person has work in a stream or goal, or at least 3 tasks on one subject, the AI proposes up to 8, each with its reasons and a `why:` marked as its proposal, and saves only what the person accepts. With less work, or after a no, it asks once what matters to them now, at a natural moment and never when they join an organization, writes a `priorities_asked:` line in `last_briefing` before asking, and while there are no priorities it asks no more and saves what the person says matters; it proposes once their work meets the threshold and work begun since that date would change the proposal, and a no moves the line's date to that day. One task stays a task. After the person's work is imported from another tool, one pass proposes priorities, even after that question, and may propose clarifying a goal, which changes nothing in the goal. Moving, adding or retiring a priority is proposed with its reason and saved on a yes; a stream completed or archived, or a goal achieved or paused, is a reason to propose retiring or moving the priority that names it. The undo word for the AI's own changes is gone, since the AI no longer changes priorities without a yes.
- `octopad-pad` 6.3.0: a tab due for priority discovery is written from the brief at hand, the AI makes the proposal or asks the question after telling the person about the update, and the Pad is reorganized once priorities are saved. Today's brief's lead names the change proposed, never one made.

Needs no server change: both Notepad readers keep the `priorities_asked:` line. All three distributions move to 33.7.0.

## 33.6.0 - 2026-11-18

Teaches one kind of stream, an effort toward a result, now that Octopad assembles each stream's Progress Report itself.

- `octopad-planning-and-work-design` 7.2.0: a task goes in a stream whose one-liner covers it; with none, in a new stream when the work calls for one, otherwise in its workspace with the tags already in use that fit it, and a new tag only when none does. The lines that set ongoing streams apart go: no brief for an ongoing stream, no move of goal work out of one, and goals, lifecycle and the launch example speak of streams alone. `references/choosing-delivery.md` opens a new stream only when the work's scope calls for one.
- `octoplan` 10.1.1: the multi-stream reference speaks of a stream closing, with no stream kind.
- `octopad-pad` 6.2.0: a priority tab writes a stream's line from the stream's state as `context` serves it. The first priority tab that follows the stream in full shows the line; a later tab lists the stream too, where the Pad shows a pointer to the first.

Needs the server change that serves methodology 3.6.0 and, under each existing ongoing stream in `build_context` and `work_streams` results, the line that keeps it the home of its domain's tasks until the organization's Update sorts it: `octopad-planning-and-work-design` 7.2.0 drops its own routing for those streams, so a production server without that line leaves the AI no rule for them, and the plugin lands only once production runs it. All three distributions move to 33.6.0.

## 33.5.0 - 2026-11-18

Removes texts that gave the AI opposite orders at the same moment (Rules V3 final review).

- `manage-market-intelligence` 4.1.0, `manage-activity-context` 8.1.0 and `pmm-check` 2.1.0: an audit or a request to change nothing no longer writes nothing at all. It leaves the report, the Overview or the accepted choices as they are until the user's yes, proposes the change for each gap it finds, and keeps its findings as the methodology says.
- `manage-activity-context` 8.1.0: a capture that holds several unrelated ideas writes each where it belongs, then says where and asks whether to adjust, instead of asking a routing question before writing; a discussion and an audit still change no Overview before the yes.
- `octopad-knowledge-evidence` 3.4.0: what `build_context` returned is reused within a turn; in a later turn, a value is read again before the AI states it as current or copies it into a write. A customer's own words stay with their source, their CRM record where the CRM is on, otherwise the task or working page of the work that heard them; only what they establish beyond that customer is recorded beyond it, citing the customer and the date: as Key Information, or market voice where `manage-market-intelligence` keeps it.
- `manage-product-marketing` 3.1.0: the observations it files are what customers' words show, not the words themselves.
- `octopad-pad` 6.1.0: with no browser tool, a new Smart Report is shown in the chat before its save, since the Desktop stays unused there. When the `start_session` line asks the person whether to update the Pad (a weak model), the update waits for their yes.
- `manage-product-documentation` 7.4.0: a parked `[idea]` line links the `idea` task the methodology files for an idea voiced for later, so the spec and the task list hold the same idea once, linked.
- `octoplan` 10.1.0: the supervisor closes each unit once its commit is in the task's branch, before it opens the task's pull request, so the pull request names a task with no open unit; an executor still closes no task.

Needs no server change. All three distributions move to 33.5.0.

## 33.4.0 - 2026-11-18

- `octopad-knowledge-evidence` 3.3.0: the sentence that told the AI to raise a clash with a recorded decision before putting a direction forward is gone. A line on the results that show a Decision now says it once: when what the user asks now, a redesign included, goes against an active Decision, the AI names it in one line, with who chose it as its record shows, and carries on with the user's direction; outside what the user asks, the AI's own direction yields to the Decision, and the AI says so when that changes what it proposes.
- `manage-product-documentation` 7.3.0: when the user asks to redesign a system, its current choices and Decisions are what the design may replace, not limits on it; the AI designs the target from the need, then names each recorded Decision it would replace.

Relies on the server's Decision line, served to organizations on the early-access list: land it once production serves that line.

## 33.3.0 - 2026-11-18

- `octopad-session` 33.3.0: when the plugin's own Octopad connection is missing and only another Octopad connection is listed, the AI tells the user once and asks whether to use that one or reconnect the plugin's own.
- `octopad-knowledge-evidence` 3.2.0: a date or time the AI writes in a record's text names its time zone, the source's when it gives one, otherwise the user's when known, otherwise UTC; a date field takes the bare day the user means.
- `manage-product-documentation` 7.2.0: what each documentation skill owns is mapped in one table, `references/product-scope-and-seams.md`, which now names `manage-market-intelligence` and has a product change revise the market comparisons that rest on it; the skill keeps one line on its own share and on product marketing's, and points to the table.
- The plugin's tests check that every skill carries a body `Version:` line.
- `octopad-crm` 2.0.1: two phrases lose their "yet" and "today": the CRM cannot be turned off once on, and Octopad pays for the model calls of Distill and Prospect.
- `manage-activity-context` 8.0.1 and `manage-market-intelligence` 4.0.1 carry their version on a body `Version:` line, as every other skill does.
- `manage-activity-context` 8.0.1: a key left `missing` is neither work that remains nor something the AI could not record, so the reply leaves it out; the read-back after a change of participants or purpose asks for a key left `missing` only when a step other than writing the page needs it.
- `octoplan` 10.0.1: where the AI writes the plan summary the person reads, the skill gives examples of its own words to keep out in any language (graph, edge, route, verifier, journal, mandate, supervisor and the like) with what to say instead; the summary template and the launch proposal no longer use them.

Needs no server change. All three distributions move to 33.3.0.

## 33.2.0 - 2026-11-18

- `octopad-planning-and-work-design` 7.1.0: Octopad imposes no test; the AI decides whether one is needed, under the person's own instructions, and the skill gives the procedure when it does. For a costly test, the AI shows the person the decision, method, ceiling and proof and asks for the go before creating its task, unless their own instructions already ask for that test; either way nothing runs before the go on those fields. A step another member carries out as their own work, such as a deploy or migration, is its own task like a chosen test. The skill no longer says that nothing waits for a test unless the user makes it a gate.

## 33.1.0 - 2026-11-18

- `manage-product-documentation` 7.1.0: a Product Spec gets a Known limits section for what work has established about how the system really behaves or fails, that a later design, change or judgment must take into account. When a test, a measurement, an incident, a diagnosis, an analysis or an audit of a system establishes such a limit, the AI writes it there in the same turn without asking, after checking it is not already recorded; a task comment alone no longer stands for it. A design or fix that a known limit bears on says how it takes it into account. The skill also opens when a test, a measurement, an incident or an analysis shows how a system really behaves or fails.
- `octopad-knowledge-evidence` 3.1.0: such a limit goes straight to the spec's Known limits, not to the working page that holds an analysis's other findings.

Needs the server change that serves a spec's Known limits in task briefings and reminds the AI, after a task comment, to record such a limit in the spec. Without it the skill still works; briefings simply leave the section out.

## 33.0.0 - 2026-11-17

- Each Octopad rule now lives where its moment is seen: the server's methodology and connection instructions, a tool or parameter text, a line the server adds to a result, a refusal, a Claude Code hook, or the one skill that owns it. Every skill drops what moved out and keeps what its moment needs, and each description follows the methodology router's situations. `manage-activity-context` 8.0.0, `manage-market-intelligence` 4.0.0, `manage-product-documentation` 7.0.0, `manage-product-marketing` 3.0.0, `octopad-crm` 2.0.0, `octopad-knowledge-evidence` 3.0.0, `octopad-notepad` 10.0.0, `octopad-pad` 6.0.0, `octopad-planning-and-work-design` 7.0.0, `octopad-session` 33.0.0, `octoplan` 10.0.0, `pmm-check` 2.0.0 and `technical-writing` 3.0.0.
- Claude Code hooks call the server's `turn_reminder` tool at Stop, at SessionStart after a compaction, at PreCompact, at SubagentStart, before an `Agent` launch, before `gh pr create`, and after a `Skill` opening; the server answers with the rule that moment needs, or nothing. Skills no longer call `skill_opened`: the `Skill` hook reports an Octopad skill's opening, so Codex and Cursor no longer report skill openings. Codex keeps the per-message hook only; Cursor runs no hook. These hooks send Octopad the sub-agent's brief, the `gh pr create` command and the opened skill's name (README, What runs on your machine).
- `octopad-notepad` 10.0.0 keeps 9.0's role (priorities, notes and subject reminders; What to write, Review, Older entries). Its entry format moves to `references/entry-format.md`, read before a write. Asked where a note is, the AI names the AI Notepad entry under the gear on the person's Pad, as their interface language shows it.
- `octopad-planning-and-work-design` 7.0.0: a stream is created with its links, each with a kind and a reason; a part with its own success, owner, gate or schedule gets its own stream; the AI writes no Progress Report line by hand; a changed Definition of Success gets a proving task per clause.
- `manage-activity-context` 8.0.0: when people or organizations join an activity, the AI updates its Activity Overview without questions, and asks who decides only when another step depends on it.
- `octopad-pad` 6.0.0 keeps 5.0's priority tabs. After the saves come the goal status lines the last save's result names, and a tab over one stream sums up that stream against its Definition of Success.

Needs the server change that serves methodology 3.0.0, answers the `turn_reminder` events, and carries in its tool texts, result lines and refusals the rules the skills dropped: a production server without it answers the new hooks with the per-message text and loses those rules, so the plugin lands only once production runs it. All three distributions move to 33.0.0.

## 32.2.0 - 2026-11-17

- `octopad-planning-and-work-design` 6.2.0: where work goes is the AI's call, never a question. When several streams fit a task, the AI takes the one whose one-liner fits closest; when none fits, it opens a new time-bound stream if the work is an effort that calls for one, otherwise it leaves the task without a stream. It looks in this session's workspace, or in another whose description fits the work better once the person confirms that workspace, then says where it filed it. Before, it asked the person when it could not tell.
- `octopad-planning-and-work-design` 6.2.0: the questions the AI asks to frame the work use the person's terms: no technical question to someone who said they are not technical.

Goes with the server's methodology 2.52.0, which states the same rule; the skill itself needs no server change. All three distributions move to 32.2.0.

## 32.1.0 - 2026-11-17

- `manage-product-documentation` 6.13.0: a spec section that covers several elements of the product (a screen, a tool, a step of a flow, a group of rules) gives each element its own subsection, under the same heading in every section where it appears. A rule for every element goes in an `All elements` subsection, no text sits outside a section's subsections, and an element whose rule depends on another says so with a cross-reference. A rule for some elements lives under one of them, cross-referenced from the others. An AI that writes to such a section still without subsections reads the whole spec, splits the section in the same edit and checks that no line was lost, and an audit flags the sections still without them.
- `manage-product-documentation` 6.13.0: to judge, quote or edit one or a few elements, the AI reads the spec's outline, then Need, Outcome, every section without subsections or with text outside them, those elements' subsections and the `All elements` ones, then each cross-reference whose pointer bears on what it judges, instead of the whole spec. It still reads the whole spec for a product choice, for a change that spans the product or whose boundaries are unclear, and when the spec has no subsection for that element. A narrow fix whose cause is known keeps its shortcut only when it needs no product choice. It edits a spec read in parts only with `content_updates` and reads the edited subsections back.
- `octopad-knowledge-evidence` 2.6.0: before quoting, rewriting or editing a Product Spec, the AI reads as much of it as `manage-product-documentation` sets, instead of always the whole page; any other page is still read whole.

Needs no server change: `pages` get already serves `outline` and `sections` in production. All three distributions move to 32.1.0.

## 32.0.0 - 2026-11-17

- `octopad-pad` 5.0.0: the AI organizes the Pad by the person's priorities. Without asking, it keeps one priority tab for each priority where something waits on the person or moved: it creates the tab, merges priorities that deliver the same outcome, adds a stream that serves a priority and says so in the tab's note, moves a tab to its priority's new name when its streams match, and retires a tab whose priority left the Notepad, never while the Notepad cannot be read. It never recreates a tab the person refused, and when they ask it to remove a priority tab it records their refusal first. Any other new tab still waits for their yes, and their own tabs, names and places stay theirs; only the move to a renamed priority renames a tab.
- `octopad-pad` 5.0.0: Today's brief has fixed parts: an alert only for an incident that touches all the person's work, one sentence on where their priorities stand together, one line saying what each priority is, the dated items with what to do, a detail and a prompt, then what waits outside every priority and what can wait. A priority tab has its own: what the priority is, the AI's note when it reorganized the tab, a TL;DR, the short card Today's brief shows, at most one watch line, its steps read from existing tasks, what to decide and what to launch (ready tasks only), each with a reason and a prompt, what can wait, what to keep in mind and one line per stream.
- `octopad-pad` 5.0.0: the AI writes as the person's own AI, in the first person, never "your AI" and never with Octopad as the one who acts. It weighs what the person moved themselves with what others ask, and credits them with no change the Pad's brief attributes to no one. After the update it tells them Today's brief's lead and what matters today, and why.
- `octopad-session` 32.0.0 also opens `octopad-pad` when the person wants a Smart Report removed.
- `octopad-notepad` 9.0.1: its Briefing section no longer describes what Today's brief says; `octopad-pad` owns that.

Needs the server change that stores priority tabs and their refusals and accepts the organized fields (`selection.priorities`, the reserved sections, `about`, `note`, `card`, `phases`, `streams`, a sentence's `detail` and `prompt`, `alert` and `priority_lines`): a production server without it refuses these saves, so the plugin lands only once production runs it. All three distributions move to 32.0.0.

## 31.1.0 - 2026-11-16

- `octopad-pad` 4.2.0: in every Smart Report, not only the first, the AI places a chart on its own initiative when, for that report's content and news, it shows what text cannot, never to fill a section and never in a tab whose guidance declines charts. Before, a tab other than the first showed a chart only when the person asked for one. The AI chooses the form by the kind of information (bars to rank groups or when groups overlap, as tags and goals do; a pie or donut to split one whole; figures for one total) and frames each chart with a sentence in its section that says what it shows and what that means for the person, without its figures. In the first Smart Report that sentence carries no mark and cites no waiting item, so it shows beside the chart. A request for fewer charts goes to the tab's guidance, since charts are written anew with each content. A tab over one stream, which needs no text, takes the sentence a chart needs.

Needs no server change: the `pad` tool already accepts a chart in any tab. All three distributions move to 31.1.0.

## 31.0.0 - 2026-11-16

- `octopad-notepad` 9.0.0: the Notepad keeps three things no other Octopad object holds: the user's priorities, notes (the `premises` block) and reminders. The AI writes on its own, without being told, what passes three tests: it comes from the user, it will still hold in the coming days, and no Octopad object holds it while it is not something to do. A table of worked cases shows the line, notably that what the user is doing now ("I'm picking X back up") writes nothing. Something to do is a task: dated, depending on the task that carries its wait, or blocked with what it waits for.
- `octopad-notepad` 9.0.0: a reminder only brings something back when a subject comes up, or proposes resuming paused work at the user's own call. It is said once in the conversation where its subject comes up. The opening check of events, the claim with an expiry and the notification route for unrelated reminders are gone; a session that stops between saying a reminder and saving may let it come back once more.
- `octopad-notepad` 9.0.0: upkeep follows a line `start_session` serves: notes and reminders whose `review_on:` date came or that stayed unchanged 30 days. The AI first checks each one's `exit:` and references and retires what is settled, then asks about at most one entry a day: keep, change or drop. The daily sweep and the seven-day follow-up are gone. Older `open_loops` and `context_gaps` entries and reminders waiting on a date or an event are converted once, after the user's first request is answered: tasks are created only on the user's yes, and a private note never goes into a shared task.
- `octopad-notepad` 9.0.0: "Keep the priorities true yourself" no longer counts "they keep working on it" as a reason to move a priority.
- `octopad-pad` 4.1.0: the Notepad sweep step is gone, and the lead flags a priority contradicted by a fact that moves it, never by what the person works on now.

Needs the server change that serves the review line and the kernel text without the opening event check: a production server without it never names entries to review. All three distributions move to 31.0.0.

## 30.0.0 - 2026-11-16

- A person's focus themes are now their priorities, and a priority holds their intent only. `octopad-notepad` 8.0.0: the compass's entry is `### Priorities`; each line is a short stable name, then a `why:` of one or two sentences saying what they want and why, with the logic between priorities when they give it, then its refs and their deadline. The AI never writes progress, the current task, quotes or dated change notes there: `currently on:`, the dated `moved` reason and the separate "user's call on work order" entry are gone, and the list order is the work order. The AI states its own change and reason in one chat line instead. When it saves a Notepad still in the older form, it rewrites that entry into the new one in the same save, keeping names, order, ids, refs, deadlines and the person's reasons.
- `octopad-planning-and-work-design` 6.1.0: an order the user wants and no prerequisite imposes goes into the order of their priorities, with its reason in the priority it concerns, no longer into a separate Notepad entry.
- `octopad-pad` 4.0.0 and `octopad-session` 30.0.0 use the word priorities and weigh the priorities in their order; the Smart Report no longer reports a dated `moved` note.

Needs the server change that reads a `### Priorities` entry and lines without `currently on:`: a production server without it does not read the new entry, so the plugin and the server release together. All three distributions move to 30.0.0.

## 29.4.0 - 2026-11-16

- `octoplan` 9.2.0: a code task's `Verify` covers the checks its host runs on the pull request, run locally where that costs less than a failed pull-request round and otherwise read from the host, so a local pass is not taken for the pull request's gate. A check the target's rules ignore, or one already failing on the base, is named as excluded.
- `octoplan` 9.2.0: what a task's `How` or `Verify` needs that sits on one machine only is attached to its task before review or committed by a planned unit, or the Plan names the machine it stays on. After a clean close the supervisor removes what the run created on the machine: what only served the run outright, and worktrees, local branches and evidence folders once what the records cite from them survives elsewhere; never a deliverable or a file the user keeps.
- `octoplan` 9.2.0: when full suites or builds are heavy enough to saturate one machine, executors that run in parallel there run their targeted checks and the supervisor runs the full checks one head at a time. A failure the work causes goes to a fresh executor on the same route before any `on failed checks` continuation.
- `octoplan` 9.2.0, in Claude Code: a shipped lane that runs a newer version of its route's family is no mismatch; the supervisor records that version once and checks Fable's conditions against it. An isolated agent's worktree is removed when the agent ends without changing it, so results it does not commit go to a path outside it.
- `octoplan` 9.2.0: the worker prompt names the organization with its ID and no longer says "production" Octopad.

Needs no server change. All three distributions move to 29.4.0.

## 29.3.0 - 2026-11-16

- `octopad-pad` 3.1.0: a Smart Report sentence that calls the person (`needs_you` or `unblocked`) says, as an instruction, what they do and cites what they act on, because the Pad now hands each such line over as a prompt to paste into an AI session. Needs no server change beyond 29.0.0's.

## 29.2.0 - 2026-11-16

- `manage-product-documentation` 6.12.0: the AI chooses which system owns a capability by the need it serves, not by the mechanism that delivers it (an AI instruction, a hook, a tool). A capability its reader must understand on its own, with its own need, data or rules, gets its own spec; the AI checks ownership again as the design changes and before building. The test moves from the documentation model reference into the skill's first section, read on every opening.

## 29.1.0 - 2026-11-16

- `octoplan` 9.1.0: a new Claude worker route starts from the rubric's first row that fits, as Codex already starts from its first worker route. A route above `Sonnet 5.5 · high` gives as its reason the judgment left after preparation that rules out each cheaper row; the planner's reread and the plan review check each route against its runtime profile. Saved routes and the user's explicit choices are kept.
- `octoplan` 9.1.0: units that apply one design to sibling surfaces get the rules they all need settled once in the contract. Before dispatching a task that a review finding or returned defect can recur in, the supervisor repairs the contract when it leaves the cause unsettled, or else adds the existing requirement and the failing case to the brief; running executors get it too.

## 29.0.0 - 2026-11-16

- The feature is now the Smart Report. `octopad-pad` 3.0.0: the AI calls what it builds for a person a Smart Report, never a tab or a brief, offers to build one, and addresses the reserved first one as `smart_report` (it was `smart_brief`). `octopad-session` 29.0.0 and `octopad-notepad` 7.0.1 use the same words.

Needs the server change that renames the `pad` tool's reserved id to `smart_report` and the methodology 2.43.1; the plugin and the server release together. All three distributions move to 29.0.0.

## 28.1.0 - 2026-11-16

- Claude Code, in the Claude desktop app: right after the AI loads the Octopad desktop in the app's Browser pane, directly or in a batch of browser actions, a hook reminds it that loading does not put the pane on screen: it brings the desktop's tab to the front, shows the pane with the app's own command, checks the pane is displayed with that tab in front, and only then says the desktop is shown. When you are away from the session, it says the desktop is not shown and shows it at your next message. Codex and Cursor are unchanged.

Needs no server change. All three distributions move to 28.1.0.

## 28.0.0 - 2026-11-16

- `octopad-notepad` 7.0.0: the methodology decides when a reminder exists. A next step that waits on a date or on a member's work no longer gets a reminder: anything to do is a task, dated when known, and an event Octopad reports is a dependency. "Remind me" of something to do creates that task and says so in one line.
- `octopad-session` 28.0.0: when another person's work can affect the user's own, the AI proposes adding it to one of their focus themes, with its reason, and saves it on their yes. Following through `followup` still needs the user's ask. In Codex Code Mode, the AI also passes `output_budget_tokens: 25000` to `start_session`, so a cut result needs no second call.
- New eval cases for both skills, prepared and not run.

Needs the Octopad server whose kernel carries the narrower reminder rule (methodology 2.41.0). All three distributions move to 28.0.0.

## 27.0.0 - 2026-11-16

- `octopad-pad` 2.0.0: the Smart Brief reads as a decision brief. Before writing, the AI weighs together everything that calls you (asks, dates that arrive, whom each blocks, what got unblocked, your focus themes in order, your goals) and decides what comes first and why. The lead, at most three short sentences, says what matters today and why, then what to start with; a change enters only to explain that priority, and it never opens on a date. Sections follow the day's subjects, a focus theme among them when it is one, never a kind of item, and a quiet subject gets none. The AI cites each waiting item it speaks of; whatever it does not cite, the Pad shows in a closing block, so it never lists for completeness and its sections hide nothing. When your work contradicts your focus themes, the lead says so with the change made or proposed; it asks at most one question about a stale theme, and suggests adding another person's work to a theme when it can affect yours. In the Smart Brief, it places a live block or chart on its own when it shows what text cannot. It cites a waiting item by its task; one with no task stays in the closing block. After the update's last save, it tells you the lead in the conversation and says the detail is on your Pad. The rule that it never writes what waits outside every tab goes: that attention now belongs to the Smart Brief.

Needs the Octopad server that places every waiting item in the Smart Brief and accepts sections on any subject (migration 800). All three distributions move to 27.0.0.

## 26.0.0 - 2026-11-16

- `octopad-pad` 1.0.0, new: how your AI updates the Pad, writes a tab and creates one through the `pad` tool. An update reads one brief for every due tab and saves each tab alone with its `through`; a tab whose source could not be read is saved without it. The AI writes meaning only: the Smart Brief's lead says what changed since the last Pad, then what to do first; one section per focus theme with news; a one-line TL;DR; marked sentences that carry the objects they speak of, never their names, since the Pad shows each object on its own row. It never writes Outside focus. New tabs are proposed with `show` and saved on your yes; external sources are proposed once and never again after a no. "Show me less of X here" changes the tab; "X matters more now" changes your focus themes.
- `octopad-session` 26.0.0: a due Pad, a request for a tab or a correction of one opens `octopad-pad` when the connection offers the `pad` tool.
- `octopad-notepad` 6.0.0: with the Pad, the Smart Brief is the daily briefing, and the Notepad sweep runs after its saves. After a theme save during an update, the AI reads `pad` `context` again.
- `octopad-planning-and-work-design` 6.0.0: `Goal upkeep` refreshes the status lines of the goals you own after a Pad update, with `goals` `list` and `get`, never blocking the update. It needs a server that serves `goals` `list` `to_refresh`.

Needs the Octopad server that serves the `pad` tool and its due line (migrations 787 and 788). All three distributions move to 26.0.0.

## 25.2.0 - 2026-11-16

- `manage-product-documentation` 6.11.0: the Architecture Map shows how the systems connect end to end, for a reader about to change something that crosses them. Its shape gains a "How the systems connect" section. A line stays only if a reader without it could break a connection, a boundary or the release path; one system's intent goes to its Product Spec, its mechanics to code or an Engineering Reference, delivery history to the pull request and the release record, measurements to the test that takes them, open questions to a Task. The map describes the default branch, stays readable in one go at most 20,000 characters, and durable content leaves it under the same preservation list as a spec. A delivered change or a release pass edits the map only when a component, a connection, a store or service, a code home or the release model changed; an audit checks the map against its rule and its length. Before a change that touches more than one system, the AI reads the map's components and connections. The AI marks the map with the page subtype "Architecture Map", so an Octopad server that supports it serves the map's connections in code-work briefings, asks for a check when a task with a pull request is delivered, and warns past the size line; an older server ignores the mark. Each product keeps its own marked map, linked from its Product Map and from its specs, so in a workspace with several products a task gets the map of the product it changes. One team's map had grown from 18,000 to 63,000 characters in six weeks of release passes, mostly delivery history, while describing no end-to-end flow.

All three distributions move to 25.2.0.

## 25.1.0 - 2026-11-16

- `octopad-planning-and-work-design` 5.6.0: an AI first weighs a test that launches AI sessions against acting without it, by what a mistake would do before it could be corrected, and proposes none when acting and correcting cost less; otherwise it sizes the test before it proposes it, not only before the first run. The skill's description names that moment in observable words, the go is asked in the message that shows the decision and the ceiling unless the person already approved them, the ceiling covers the tokens AI runs may use, and a changed protocol is shown again. In a diagnosis, an AI had proposed and launched a six-run replay whose every result led to the same action, without ever opening this guide.

All three distributions move to 25.1.0.

## 25.0.0 - 2026-11-16

- A new hook reminds the AI, at each user message, of the rules that apply at a later moment of the work: open the module a new activity needs, read the owning Product Spec before judging product behavior, test a consequential proposal's strongest objection, say what was verified, record durable knowledge, continue authorized work. In long sessions these rules, served once at the start, stopped firing although their text was still in context. The hook calls the Octopad tool `turn_reminder`, whose text the server owns: it is empty until the conversation has received the methodology, so other conversations get nothing. Claude Code declares the hook in `.claude-plugin/plugin.json`; Codex reads it from `hooks.codex.json`, and asks the user to trust it once (`/hooks`, or Settings > Hooks in the desktop app). Cursor, claude.ai and ChatGPT run no such hook. Needs a server that serves `turn_reminder`.
- The plugin that carries the Pad module, which the server had reserved as 25.0.0, becomes 26.0.0: the server treats 26.0.0 and later as carrying it.

All three distributions move to 25.0.0.

## 24.0.0 - 2026-11-16

- `octopad-planning-and-work-design` 5.5.0: `Design a costly test` makes a test that launches AI sessions, takes a person's time or costs money state its decision, its cheapest method, a numeric ceiling and its proof before the first run.
- `octoplan` 9.0.0: `Working judgment` points to the methodology's Working principles and briefs copy them verbatim. Needs a server that serves that section (kernel 2.34.0).

All three distributions move to 24.0.0.

## 23.18.0 - 2026-11-16

- `octopad-session`: a request for a tab on the user's work now leads to the Pad when the `desktop` tool offers `pad_read`, even if the user never names it. The AI reuses what the conversation says, asks what it leaves open in at most three questions, together, only those whose answer changes the page, proposes the tab with `pad_propose`, names what Octopad cannot show, saves on acceptance and applies later corrections to the same tab.

All three distributions move to 23.18.0.

## 23.17.0 - 2026-11-16

Ship with 23.16.0, which first installs the plugin in Cursor.

- `octoplan` 8.12.0: Cursor gets its own runtime profile, `references/cursor-runtime.md`, so Octoplan no longer treats it as an unknown host. Cursor runs each task's saved Claude route, written as a Cursor model ID with an effort parameter (`Opus 5.5 · high` is `claude-opus-5-5[effort=high]`); Plans gain no Cursor route. The supervisor is a new Agent chat the user opens from a pointer block, since no Cursor tool starts one; it runs each task through one executor subagent, which runs its reviewers in the foreground. Cursor swaps in another model without failing when a plan or admin rules one out, so a definition is a declaration and the subagent's task card is the evidence. The profile comes from Cursor's documentation and Cursor's own plugins (`github.com/cursor/plugins`), not from a run: they show plugin agent files pinning `model` with bracket effort, `xhigh` accepted for Grok, and the Task tool taking a plugin agent's bare name, a model slug and `resume`. Effort on Fable, the Task slug for a Claude model, and whether a background subagent wakes an idle chat stay unknown; executors run in the foreground until a run shows that wake-up.
- The Cursor manifest now loads six Octoplan lane agents from `plugins/octopad/cursor-agents/`, with the Claude lanes' names and descriptions and a Cursor `model:` line pinning model and effort. A test keeps the two sets in step and checks that the Cursor manifest's agent path exists.

All three distributions move to 23.17.0.

## 23.16.0 - 2026-11-16

The plugin now installs in Cursor from this repository, with the same skills and Octoplan as Claude Code and Codex. It replaces the separate `sudolab-co/octopad-cursor-plugin` repository, which shipped only the Octopad connection at 0.1.0. Cursor reads `.cursor-plugin/marketplace.json` at the repository root and `plugins/octopad/.cursor-plugin/plugin.json`, connects through `plugins/octopad/mcp.json` (the server address alone) and leaves out the Claude-only Octoplan lane agents in `plugins/octopad/agents/`. Cursor has no Octoplan runtime profile: Octoplan treats it as an unknown host, which must establish its capabilities before promising autonomous delivery. A new test keeps the three manifests and `octopad-session`'s `Version:` on one version.

All three distributions move to 23.16.0.

## 23.15.0 - 2026-11-16

Ship once production serves the companion server change, whose Pad read parses the new part.

- `octopad-notepad` 5.7.0: a focus theme may end with an optional `| deadline: <the user's words>` part, precise ("2026-09-18") or vague ("before the third week of September"). Only the user dates a theme: the AI never sets, infers or borrows a deadline from a task, stream or goal, and changes or removes one only on their word. A theme without a deadline stays valid.

## 23.14.0 - 2026-11-16

Ship once production serves kernel 2.28.0, which makes a test its own task when it proves several deliverables or needs its own protocol, budget or someone's go.

- `octopad-planning-and-work-design` 5.4.0: such a test gets one task per system it tests, depending on each deliverable it covers, which never waits for it. All that system's cases, what each proves and its run budget live in that task alone; its levels, such as a protocol to approve and then its runs, are its subtasks; acceptance stays its approver's yes. Work the methodology makes its own task, such as a deploy another member runs, no longer reads as staying in a Done when.
- Laying out a stream gives each clause of its Definition of Success the task that proves it, so no test is found only when the last task closes. The launch example no longer rules out a test or deploy task the methodology calls for.

## 23.13.0 - 2026-11-16

- The Notepad skill saves the user's stated focus direction at once, even while the AI proposes changes of its own; only an uncertain AI addition or move waits for one question.
- When an AI's work changes a task, stream or goal a Notepad entry names, it repairs that entry's references in the same turn without asking, keeping the entry's own context and reminder commitments. The skill now opens at that moment.

## 23.12.0 - 2026-11-16

- The Notepad skill announces a relevant triggered reminder in the conversation and records an unrelated one as a notification. Both routes share the existing conditional claim, keep the entry pending after delivery, and wait for the person's response or explicit handling before closing the occasion.
- An announced one-off keeps its delivery trace without passing it as a recurring receipt key. Recurrence, interrupted delivery, and a later Desktop action keep their distinct states; older servers leave unsupported notification-state reads unverified.

## 23.11.0 - 2026-11-16

- The Notepad skill records verified task, stream, and goal references on reminders so the Pad can scope them correctly.

## 23.10.0 - 2026-11-16

Ship after 23.9.0, coordinated with the companion Summary instruction update. The earlier 23.6.0 reservation did not ship.

- `octopad-notepad` 5.3.0: a readable, known-format owner Notepad with no focus themes gets up to eight themes inferred from actual work, explicitly marked as AI proposals, conditionally saved and used at once with a one-word undo. Unreadable, unknown-format or malformed theme entries are not treated as empty. A Summary writer re-reads its snapshot after saving themes.
- Theme priority or new-theme doubt gets a proposal and one question; other doubt gets a fact check first. Each theme keeps the person's reason first and at most one dated AI change reason, replaced on the next change. Undo preserves newer and unrelated edits; themes still change neither shared priorities nor execution authority.
## 23.9.0 - 2026-11-16

Ship after 23.8.0; this change adds no server capability.

- `octoplan` 8.11.0 makes autonomous problem resolution explicit in the shared Claude and Codex guidance. Executors repair task defects; bounded planning help repairs plan defects using the working principles while the same supervisor retains delivery ownership. Real nonblocking defects receive a disposition and required work gets an owning task. Native profiles keep their planner-launch mechanics. Existing review requirements, real attempt and spend limits, protected effects and human gates remain.

## 23.8.0 - 2026-11-16

Ship after 23.7.0; this routing change adds no server capability.

- `octoplan` 8.10.0 prioritizes cost over elapsed time for new Codex Plans. Sol 6.1 replaces Astra as the default planner, takes prepared design and audit work at `xhigh`, and handles particularly difficult work, weak verification, high consequences and heavy reviews at `max`. Astra is reserved for justified difficult scientific or spatial/3D problems, or a diagnosed reasoning failure after Sol `max`, unless the user explicitly selects it. Luna's prepared-work route, review requirements, human gates, existing saved routes and the Claude profile stay unchanged. The defaults are provisional routing policy, not measured cost or capability rankings.

## 23.7.0 - 2026-11-16

Ship after the preceding plugin changes; this repair adds no server capability. Version 23.6.0 is reserved by the separate Pad focus change.

- `octoplan` 8.9.0 keeps supervisors and executors in the same session after context compaction. They reload the method and reconcile the current authority, ownership, actors and uncertain effects before continuing. Context percentages and ordinary task boundaries no longer require replacement. Necessary replacements still prove predecessor cessation and claim ownership under a revision guard. A worker without Octopad access recovers from its brief and supplied sources. Compaction alone repeats no consent, preparation, review or unchanged check. Real client automatic reload remains a separate proof, not a promise of this instruction change.

## 23.5.0 - 2026-11-16

Ship this version with 23.4.0; it needs no server change.

- Codex gives `build_context` a 25,000-token MCP output budget, matching its 100,000-character early-access result; before, Codex kept 10,000 tokens and dropped the middle of a larger briefing. In Codex Code Mode, `octopad-session` 23.5.0 asks for a 25,000-token emission budget and a separate cell for each `start_session` and `build_context` read, keeping the saved-result recovery if output is truncated.

## 23.4.0 - 2026-11-16

Ship this version with 23.3.0; it needs no server change.

- `octoplan` 8.8.0: the progress line under the Delivery banner reads in everyday words, such as "Progress — 2 of 51 tasks done, 1 in progress, 48 waiting · waiting for your review of the two pilots", counted from current task status. Before, it read "Position — 2/0/51 tasks · phase · countable outcome unit · decisive metric", which users could not decode and which went stale when counted from memory; the outcome unit and kill question stay in the records and the consequence handoff.

## 23.3.0 - 2026-11-16

Ship this version with 23.2.0; it needs no server change.

- `octoplan` 8.7.0: a supervisor or executor whose context was compacted now hands off before any new work, and the rule sits in the skill's main file, which Claude Code brings back after a compaction, instead of only in `supervision.md`, which it does not. The rule says how to recognize a compaction, that the client's own resume instruction, the summary's next step or a low context reading does not lift it, and that a summary written for the same session to continue opens with a line naming the rule; the supervisor checks it before each pick and calls `start_session` again before the handoff's first Octopad write, and the worker prompt gives executors the same rule and their own summary line. Before, a supervisor compacted while idle followed its summary's next step and dispatched a worker, then found the rule after the fact.

## 23.2.0 - 2026-11-16

Ship this version with 23.1.0 and kernel methodology 2.24.0. Each module keeps in its main file what every opening needs; a procedure only some cases use moves to a reference file the module names, with the moment to read it. An audit of the modules against Anthropic's skill-creator found the rest of the changes below.

- `octopad-crm` 1.5.1: octobot runs, outreach sending, the distill and imports move to four references, so a lookup or a note on a customer no longer loads them: 2,904 words before, 1,523 now. The outreach privacy gate no longer lists the facts it withholds, which were one sync adapter's field names: the tool descriptions name them, and the rule against picking prospects through a contact list stays.
- `manage-product-documentation` 6.10.0: an audit reports gaps and repairs nothing, safe metadata and links included, unless the request asks for repairs; before, it repaired the unambiguous while the other documentation modules kept an audit read-only. A rejected or abandoned idea gets no parked line, as the parking rule already said. The artifacts' definitions live once, in the documentation model.
- `octopad-planning-and-work-design` 5.3.0: a preparation task exists only for a real prerequisite; an order the user wants without one stays their call on work order, kept in their Notepad. Before, the AI added a preparation task to hold any chosen order. Choosing between agent delivery and direct collaboration moves to a reference, read when agents could usefully deliver or the delivery mode changes. Lines the methodology already states are cut, and the launch example gives the day it was asked.
- `octopad-knowledge-evidence` 2.5.0: a search proves what it finds, never that nothing else matches; a claim of none or every needs a complete inventory of the scope with each doubtful item checked, and a page of a set the search did not return stays doubtful until one check settles it. Before, a directory read plus a search could be taken as a complete answer. Corpus cleanup moves to a reference.
- `manage-product-marketing` 2.2.0: what one customer said goes to their CRM record where the CRM is on; Market pages keep the words that speak for the market. Before, the module sent every customer's words to Market pages.
- `manage-market-intelligence` 3.3.0: a capture of one sourced fact gets a source check and a readback; a report, an audit or a new conclusion, comparison or computed figure keeps the fresh reviewer. Before, every delivery needed one. The Market Overview's structure moves to a reference.
- `manage-activity-context` 7.2.0: the adaptation reference is read when who acts, benefits, funds or owns is unclear, the activity sells nothing, or the change creates a page or crosses scopes, instead of at every decision. The exact-wording rule reads as two cases with an example. The Company Overview cut-over steps move to a reference.
- `pmm-check` 1.1.1: a worked example of a finding on a locked, unsupported claim.
- `octoplan` 8.6.1: the review floors read as one line per case, with no rule changed.
- `octopad-notepad` 5.2.1 and `octopad-session` 23.2.0: lines the methodology or the `notepad` tool already state are cut.

## 23.1.0 - 2026-11-16

Ship this version before the Octopad server release with kernel methodology 2.24.0, which leaves to these modules the rules listed below.

- Every module's description now names the moment it opens, in the words the methodology's router uses for it, and the sibling that owns the neighbouring case. Before, the eleven descriptions ran to 996 words, several carried rules rather than moments, and three named a sibling; they now run to 596.
- `octopad-planning-and-work-design` 5.2.0: takes over from the methodology how an effort finds its home (reuse a goal and a stream that fit, propose a missing one with its outcome and why), a goal's real deadline and why-now line, a stream's `target_date` only from a real signal, and the dated line on every tracker a stream change touches, which the skill named without holding.
- `octopad-notepad` 5.2.0: takes over from the methodology that a session opening or a what-next question alone needs no Notepad entry.
- `octopad-knowledge-evidence` 2.4.0, `manage-activity-context` 7.1.0, `manage-market-intelligence` 3.2.0, `manage-product-documentation` 6.9.0, `manage-product-marketing` 2.1.0, `octopad-crm` 1.5.0, `octoplan` 8.6.0, `pmm-check` 1.1.0, `technical-writing` 2.1.0: description only.

## 23.0.0 - 2026-11-16

This version needs the Octopad server release whose `build_context` shows a Product Spec in the intent shape.

- `manage-product-documentation` 6.8.0: a Product Spec describes the intended product, not what the code does. Its sections become Need (job stories), Outcome and its signal, Direction, Choices with their reason, Promises, Non-goals, Open questions and Links. A line stays only if a reader without it could build the wrong thing, undo a choice or break a promise; what the code does, values chosen while building and delivery history leave for code, tests, Tasks and release records. Specs lose their Verified section and their implementation, merge and release labels. Before, a spec's Behavior section restated the code and Verified carried revisions and pull requests: on 2026-10-29, a spec rewritten under 6.7.0 still kept 36,000 characters, most of them readable in the code.

## 22.1.0 - 2026-11-16

- `octopad-notepad` 5.1.0: the AI no longer writes a reminder for a wait Octopad already reports. A next step, or a task set `blocked` or `on_hold`, that waits on a date or an event gets a reminder unless Octopad tells the user of every event the wait needs: it tells a task's assignee and creator when the last dependency they can see closes, unless the task is `on_hold`, and when its linked pull request merges. A date, a deploy, a switch, an outside reply or the merge of a pull request no task links still gets one, and so does a wait Octopad reports only in part, such as a merge followed by a deploy, or one whose event a later session cannot check, which used to stay a loop line. Before, every blocked task got a reminder: on a live workspace on 2026-10-28, all six reminders in one Notepad repeated a task's dependency, blocked reason, review or status.

## 22.0.0 - 2026-11-16

This version needs the Octopad server release in which `notifications` records Notepad reminders (`record_reminder`).

- `octopad-notepad` 5.0.0: before a due reminder leaves the Notepad, the AI records it with `notifications` `record_reminder`, so it stays in the user's Needs you and Notifications until they handle it; the AI marks it handled only on their word. Each occasion of a reminder gets one receipt, whichever session records it: each occasion of a repeat reminder gets its own, and a second session or a retry gets the same receipt and no second notice. A one-off reminder leaves the Notepad, and a repeat one moves to its next occasion, only once a receipt confirms it; after an unclear answer the AI calls again with the same values, which finds a receipt that landed. Before, a reminder delivered in a conversation was lost when it ended: on 2026-10-27, three reminders whose pull request had merged never reached the Desktop heads-up.

## 21.1.0 - 2026-11-16

- `manage-product-documentation` 6.7.0: each Product Spec section says what it holds and what never belongs in it, with that content's home: a choice between alternatives goes to a Decision, exploration and reviews worth keeping to a supporting record, delivery progress to the Task or pull request, history by version to the changelog or release record, implementation to code. A Next entry is updated in place rather than duplicated and links its Task, a new state replaces its label, opening a pull request or bumping a version changes no spec, figures chosen while building stay in code unless users meet them as limits, a spec of a skill holds its testable contract and links the skill text for the mechanics, and a spec keeps no changelog or history page of its own: replaced text lives in page versions unless the workspace keeps one. A spec guides its reader with what code cannot give (the user's intent, the choices that shape the system, the promises reached, the next milestones) and never restates the code: each line passes an admission test, recording an established need, a governing choice or a consequential promise whose absence would cause a nameable mistake; a description of the implementation (screens, layout, wording, tool parameters, validation messages, figures and steps chosen while building) never passes on its own, and the skill shows two rejected lines with what replaces them. A Next entry holds the change's state and the promise or choice it changes, its need and acceptance staying on its Task, which the AI reads before judging or releasing it; the spec changes when intent, promises, constraints or verification change, never for review progress; known exceptions stay on the promise they limit; a capability its reader must understand on its own gets its own spec; a rewrite's reviewer checks both directions. On a live workspace, specs rewritten to the earlier standard regrew within two weeks, mostly with delivery history, rejected options and one Next entry per released version; a rewrite to the section table alone then cut them by about 5%, since half their text was released behavior written as screen mechanics.

## 21.0.0 - 2026-11-16

This version needs the Octopad server release in which the Home Summary reads the Notepad's focus themes and accepts a theme with one reference.

- `octopad-notepad` 4.0.0: the `compass` keeps the user's ordered focus themes in one `### Focus themes` entry, at most 8, one line per theme: the theme, its reason, 1 to 4 references to the goal, stream or key task it concerns, and what they are currently on. A change the user states applies at once, and the AI never undoes it without a new fact. The AI keeps the themes true itself: when a fact about work the user does, owns or waits on changes what deserves their attention first, it moves the theme that fact fits, or adds one if none fits, and retires a theme once its purpose is met or dropped; otherwise it updates only `currently on:`. Each change gets one line in the conversation (what, the fact behind it, and that one word undoes it) and a dated `moved` note in `why:`. The AI no longer asks whether a departure from a `compass` call means the order was wrong. Asked what to work on, it weighs the themes in order. Before, the `compass` held only calls on which work comes before which, with no list, so no AI wrote the focus themes the Summary reads.

## 20.11.0 - 2026-11-16

- `octoplan` 8.5.0: in Claude, a supervisor that hands off starts its successor without asking when its recorded mandate covers it, and proposes the session only when the app refuses the start, as it does on a turn the user did not begin. Once the app reports that the user started a successor it could only propose, the released supervisor detaches it; it never relays its successor's turn-end reports. On a live run, a supervisor at its context limit proposed its successor on a turn the user began; once the user started that session, the released supervisor left it nested under itself, so the successor's turn-end reports would reach it.

## 20.10.0 - 2026-11-16

- `octoplan` 8.4.0: a usage quota or rate limit on one AI model or runtime account no longer counts as shared-infrastructure distress: the affected work runs on its saved route in the other runtime, or on paid continuation only where recorded authority covers the spend, and otherwise only that work waits. On a live run, two supervisors stopped every database read, and some work that needed none, until one tool's five-hour quota reset, although that tool still ran on its credits and other work was ready.

## 20.9.0 - 2026-11-16

- `octoplan` 8.3.0: a launch brief or supervisor pointer names the language the user writes in, and the session it starts addresses the user in that language until they write in another. On a live run, a successor supervisor whose launch brief was written in English talked to a French-speaking user in English: nothing in its launch text named the user's language, and the Octopad brief names it only when the user's interface is in French or Spanish.

## 20.8.0 - 2026-11-16

- `octoplan` 8.2.0: in Claude, a supervisor session, the first or a successor, starts in, or when opened by hand enters, its own worktree, and keeps any local file a successor needs where it survives that worktree, cited by absolute path. On a live run, a released supervisor proposed its successor in its own checkout to reach evidence files; the Claude desktop app refused to detach that session, so the released supervisor kept receiving the successor's turn notes.

## 20.7.0 - 2026-11-16

- `octoplan` 8.1.0: a planner or supervisor cancels, without asking the user, a task the Plan replaces, in whichever stream it sits, with a comment on what its replacement adopts; a task in progress for someone else, or inside another live supervisor's boundary, stays a conflict to reconcile. On a live run, a supervisor, the planner, a plan reviewer and the delivery contract each held a replacement task's dispatch for the user's go to cancel the task it replaced, because that task sat in another stream, although no rule asked for that go.

## 20.6.0 - 2026-11-16

- Claude Code: the Octopad server recognizes a conversation that resumes in a new process, such as one the Claude desktop app reopens after a pause, and gives it a short reminder instead of the full brief again. A `SessionStart` hook records a SHA-256 digest of the session id for the Claude Code process that runs it, in a private temp folder (`$TMPDIR/octopad-claude-<uid>/`, one small file per process, removed after 7 days). A `headersHelper` on the Octopad connection sends that digest as the `x-octopad-claude-session` header. The raw session id never leaves the machine. A forked conversation, a nested Claude Code process and a new conversation have their own session id, so they never present another conversation's digest; subagents inside one process share its connection, as before. Any failure sends no header, and the connection works as before. The first session on a machine, or the first after 7 days without one, sends no header. When a recent record exists but none for this process (hooks turned off for a project, `claude mcp list`), the helper waits about 2 seconds before connecting without the header.
- The hook and the helper run only in Claude Code and Cowork: claude.ai chat ignores hooks, and Codex loads neither (the hook is declared in `.claude-plugin/plugin.json` only). On Windows they send no header. Under Git Bash they stop at once. Without Git Bash, Claude Code runs the hook in PowerShell, where it does nothing and exits 0, and shows its warning that a hook ran in PowerShell at the start of each session.

## 20.5.0 - 2026-11-16

- `octoplan` 8.0.0: a worker keeps its final answer to what the supervisor must verify and close the task, and gives the command that reproduces longer evidence or a location that survives the workspace, because, for a worker without Octopad access, the supervisor otherwise preserves that text verbatim on a working page of the task and pays it twice. A read-only lookup that a supervisor or planner delegates may run on `Haiku 5.5` at high effort when a runnable check of correctness and completeness exists before the route is chosen; it is not a saved task route and lowers no review floor. The Claude runtime notes now name the configurable concurrent subagent cap, the error not to retry, and the Claude Code version below which Haiku 5.5 is rejected.

## 20.4.0 - 2026-11-16

- `octopad-planning-and-work-design` 5.1.0: a stream whose work follows one logic marks its main parts by starting each top-level task's title with its phase (`P1 · <title>`, `P2 · <title>`), instead of giving each phase a parent task. Subtasks carry no prefix, and a phase is never a parent task. A phase parent held deliverables that are not parts finished and checked alone, against the methodology's rule for subtasks; a title prefix shows the user the stream's structure without that nesting.

## 20.3.0 - 2026-11-16

- `octopad-crm` 1.4.0: where the organization has Octopad's own sending, the AI changes the sending configuration with `crm_send_config` `set` when a workspace admin asks it to, going live included, instead of always refusing. The server already lets workspace admins make this change. For any other user, the AI still never changes it.

## 20.2.0 - 2026-11-16

- `manage-product-documentation` 6.6.0: a spec edit the AI cannot make (no write access, a locked page, no Octopad connection) is named on the repository's documentation-impact mark with what blocked it, and the AI creates or reuses documentation-debt work, instead of skipping it in silence.

## 20.1.0 - 2026-11-16

`octoplan` 7.11.0: corrections from the first live run of 7.10.0 (2026-10-21/22), where 11 agents delivered 3 tasks at 3 to 4 agents per task instead of 2.

- A targeted recheck follows only the fix of a blocking finding from a heavy review, or a fix that reaches beyond its findings; minor fixes after a heavy review no longer trigger one. Each fix cycle gets at most one recheck, at the light-review route.
- A Claude supervisor runs at Opus 5.5 high; a stronger worker or review route no longer raises its effort.
- When every remaining wait is a person's, the Claude supervisor waits on a background command that exits when one of those waits changes state, such as a pull request merging, and reconciles it.
- Restored two rules the 7.10.0 deduplication dropped: cut each deliverable into the smallest units that make sense, and name tasks by title, never by an ID prefix, in what the user reads.

## 20.0.0 - 2026-11-16

Four skill lines now agree with the Octopad methodology's corrections, and three skill texts follow server changes. This version needs the Octopad server release in which `build_context` matches streams to a description of the work (`mode: "work_stream"` with `query`).

- `octopad-knowledge-evidence` 2.3.0: in a workspace where the CRM is on, what one customer did or said goes to their CRM record, not to `knowledge`.
- `octopad-planning-and-work-design` 5.0.0: a plan goes in as few `batch_tasks` calls as the tool's limits allow, every dependency in `depends_on_refs`, instead of always one call. Closing a goal files no post-mortem when the user explicitly accepts closing without one. A task's stream is chosen by describing the work to `build_context(mode: "work_stream", query: "…")` and reading the one-liner of each stream it returns, instead of reading stream descriptions in the session brief.
- `octopad-session`: the AI may call `start_session` again when its context was compacted or cleared since it received the Octopad orientation, as the server's instructions ask.
- `manage-product-documentation` 6.5.0: the Behavioral Contract and Architecture Map shapes drop their `Last verified:` line, which only a retired background check read.

## 19.12.0 - 2026-11-16

`octoplan` 7.10.0: an executor owns its task, its review and its fixes. A live Octoplan on 2026-10-21 spent 38 agents on two pull requests: between the supervisor and each worker sat a batch lead, each unit of a task had its own worker, and each fix and each recheck had another.

- Claude supervisors launch executors directly; batch leads are gone.
- One executor builds a task's units in order, as commits on its branch. A fresh executor takes over only after a failure or when its context runs out.
- The executor has its work reviewed as its last step, by a fresh reviewer at the task's review route, and fixes blocking findings itself, test first. A targeted recheck by a fresh reviewer follows only a plan fix, a heavy review, or a fix that reaches beyond its findings; otherwise a test that fails before the fix and passes after proves it.
- Small bounded Claude work with settled choices and runnable checks runs on Sonnet 5.5 high, Opus 5.5 medium on failed checks.
- A plan repair that only re-cuts reviewed work or changes a route within its rubric is checked by the planner, without a fresh review, on Opus 5.5 high.
- The skill states each rule once, in the file that owns it, and drops the manual task chains no runtime uses: 15,839 words before, 12,458 after.

## 19.11.0 - 2026-11-16

`manage-product-documentation` 6.4.0 has the AI read a behavior's spec before it judges it. Twice an AI analyzed a feature from what it already had, once the Notepad's usage and once a failed Octoplan run, and proposed changes without opening the feature's Product Spec.

- Before judging, diagnosing or redesigning a behavior, the AI reads its owning Product Spec in full. Its shortcut for a narrow fix now applies only once the fix's cause is known. When no spec owns the behavior, the AI says so and leaves conclusions about intended behavior open.
- The exception for agent instructions covers only the AI's own working instructions. A skill or AI behavior that a product ships to its users is product behavior, like any other feature.

## 19.10.0 - 2026-11-16

`octoplan` 7.9.0 sizes review to what a task risks. A live Octoplan ran two reviewers from two providers on every code task, reviewed each unit and then its parent again, and reinstalled the project for each new agent. The skill's own floors asked for none of that; their wording allowed it.

- One fresh review per deliverable, on the task's integrated diff. It covers the task's units, the parent and the pull request at once. A unit gets its own review only when the plan names a risk later work must not build on unchecked.
- A second, focused judgment only for a change that cannot be undone, or for an expertise the plan names that the first reviewer lacks. Reviews stay on the worker's provider: a task's Claude and Codex review routes are alternatives for whichever runtime runs it, never two reviewers.
- A task's pull request stays one coherent change a single reviewer can judge well; a larger one is split into more tasks, not into more reviews.
- Units of one task share its workspace and installed dependencies. Integration checks run as soon as units connect, full checks run once on the final head merged with its base, and a check is rerun whenever its inputs may have changed.
- Two failed fix cycles stop the current strategy: the supervisor diagnoses what failed and tries one materially different approach or records the blocker. Each task's closing note counts its reviewer runs and rounds.
- Plan reviews keep their floors.
- The plugin now ships the Claude Code lane agents that pin a model and an effort for each default route (`octopad:octoplan-sonnet-high`, `-opus-medium`, `-opus-high`, `-opus-xhigh`, `-opus-max`, `-fable-xhigh`). A supervisor dispatches the lane matching a task's saved route, so the route's effort holds even where the launch call cannot set one.

## 19.9.0 - 2026-11-16

`octoplan` 7.8.0: a supervisor's messages to the user name tasks by title. An Octoplan supervisor reported to its user with bare task-ID prefixes, carried over from the ID-based records it keeps. Its journal and pointer blocks still keep exact IDs; whatever it tells the user names tasks by title. The Codex-only line on opaque IDs is folded into this shared rule.

## 19.8.0 - 2026-11-16

`octoplan` 7.7.0 and `octopad-planning-and-work-design` 4.5.0 change how work is cut and handed to agents. An audit of six recent Octoplans found that the planner cut work by deliverable only: a task could carry a migration, server code, a screen and AI-facing text at once, and one worker built it whole, with most review findings landing on choices the plan had left open.

- The planner cuts each deliverable into the smallest units that make sense in the logic of the work: one coherent change that can be built, checked and reviewed on its own, split at natural seams (in code: schema, then server, then client, then AI-facing text), never mid-change, an atomic change kept whole. A deliverable of several units is one task with one subtask per unit; in code, the units are commits of the task's pull request.
- Each unit goes to its own fresh worker. Units that need one another run in order on the task's branch; independent ones may run in parallel. The task's whole diff is reviewed once its units are in. Fixes also go to a fresh worker, with the current diff and the findings.
- A unit is dispatched only once the choices it shares with other work are settled: who writes each shared value and in what order, which unit produces each input it uses, and how it relates to open pull requests, active tasks and Decisions on the same files or behavior. What cannot be settled yet becomes its own design or probe unit first.
- An evaluation runs on two or three real inputs, one with a known answer, before it is scaled. Two fix cycles on one unit that do not pass trigger a diagnosis and a different approach.
- Plan review now checks unit size, unsettled shared choices and rehearsal evidence. A plan resumed under this version first sends any remaining task that breaks these rules back to the planner to be split, keeping finished work.
- Workers may read a small file whole; only large files are read by range.

## 19.6.0 - 2026-11-16

`octoplan` 7.6.0 changes how a delivery runs in the Claude desktop app. The planner opens the supervisor session itself, checks its model and effort, and stops receiving its turn-end notes. The supervisor hands each batch of tasks to a fresh batch lead, a subagent that runs the workers and reviewers and returns a short receipt per task; the supervisor still validates and closes every task. Where the Octopad desktop is open, each batch lead shows on its tasks what its agents are doing, step by step; this needs the Octopad server's methodology 2.14.0, released with this version. A plan defect goes back to the planner session when it is free and has room, otherwise to a planner subagent, never to both. In both Claude and Codex, a supervisor now keeps its context under 70% (or the lower limit you set): 10 points before that limit it starts nothing new, finishes what is running and hands off, and after a compaction it starts no new work and instead reconciles and hands off. The app's instructions say a session started by another session cannot open a new session on its own, so a successor session starts without your click only on a turn you began; otherwise your AI says delivery waits until you open it, and that your next message to it is enough to start the successor while your instructions still cover it.

The first live run showed avoidable overhead. These changes target it and keep every required check; the savings are not measured yet:

- A batch lead stays in its own turn: it runs every check and Codex review in the foreground and gives a fix or a recheck to a fresh agent with the previous report, so it no longer wakes the supervisor mid-batch.
- Workers keep each tool result short, send test and build output to a log file and report only totals and failures. They stay off Octopad unless their deliverable lives there: they return any spec or record change as exact text, and the supervisor or batch lead writes it. A worker no longer launches its own reviewer: it names any pre-ship review its rules require, and the supervisor meets it or keeps it as a gate.
- Reviews follow what they judge: a bounded change proved by its checks gets a light review, and a one-way-door surface, security, a migration, weak checks, a published deliverable, a Plan or an eval protocol gets a heavy one. In Claude, light reviews run on Opus 5.5 at `high` and heavy ones at `xhigh`, whatever the worker's model. When a review fits both, it is heavy. A reviewer uses the worker's provider unless your own rules name another, and reruns only the proof it doubts.
- In Claude, mechanical tasks, where every choice is settled and checks prove the result, run on Sonnet 5.5 at `high`, with one Opus 5.5 `medium` retry if the checks fail. Without a matching agent definition, the supervisor sets effort on the launch call where it accepts one.

Both distributions move to 19.6.0.

## 19.5.1 - 2026-11-16

Lines meant for the Octopad team no longer load into your AI. `technical-writing` 2.0.2 and `pmm-check` 1.0.1 drop their "candidate" status lines, and `pmm-check`'s reading list drops its notes on an earlier internal method. `octoplan` 7.5.1 drops its maintainer section, now in this repository's README. In `octopad-knowledge-evidence` 2.2.1, "Building a complete set" again reads as one instruction: settle each doubtful item with one check aimed at it alone.

Both distributions move to 19.5.1.

## 19.5.0 - 2026-11-16

Six skills lose about 3,000 words of repeated or obsolete text in all; each rule now has one home and the others point to it.

- `octoplan` 7.5.0 drops the readers for plans saved by older Octoplan versions (Octoplan 18 briefs, routes saved before 5.1.0, the Opus 5 and Sonnet 5 readings, forced migrations, the legacy Codex pointer) and the two empty reference files `routing.md` and `codex-supervision.md`. A plan saved under an older version is read as unknown saved state and goes through recovery. Two task closes that advance no outcome now fall under recovery's stalled-progress trigger, which also owns cessation proof; `records.md` alone says a status-only update keeps a review and the mandate. The Codex internal supervisor Goal section is shorter, with the same rules.
- `manage-product-documentation` 6.2.0 keeps each rule once: the Product Fact evidence stop in the skill, scope resolution in `product-scope-and-seams.md`, impact classification and idea parking in `lifecycle-playbooks.md`, and the Product Map's contents in `artifact-shapes.md`. Its main file is about 300 words shorter.
- `octopad-notepad` 3.3.0 gives the briefing, a reminder's delivery and a follow-up question one shared claim rule in place of three. A claim still does not prove delivery, and an interrupted briefing now follows the same evidence path as the other two.
- `manage-market-intelligence` 3.1.0 states the cost of an ordinary update: one read of the destination and its sources, one version-checked write, one verification.
- `octopad-crm` 1.3.1 no longer repeats the distill and Enrich limits the `crm_runs` tool states, and keeps the judgment: rehearse, confirm the spend, leave what can wait to the nightly job.
- `manage-activity-context` 7.0.1 shortens the exact-wording attribution rule and keeps each example once.

Both distributions move to 19.5.0.

## 19.4.0 - 2026-11-16

`octopad-knowledge-evidence` 2.2.0 stops your AI from turning code into a decision nobody took. When the code differs from a decision, the code, its commit or pull request and their author show what was built, not who chose it: the decision is neither superseded nor reversed on that ground and keeps its choice until a source records the new choice and who made it; otherwise your AI asks you which holds, for each decision on its own, never through your yes to a cleanup batch. A path or a name in a decision still follows the code. A cleanup's proposed actions now include asking you. This version pairs with an Octopad server release in which the `knowledge` tool asks every decision to cite where its choice was made or recorded and say who chose (a person, a group, or an AI under a cited mandate), when and why ("unknown" for what the source lacks), no longer counts how things work today as a decision, tells your AI never to attribute a choice to whoever recorded or implemented it, and to ask you before a decision whose chooser is unknown rules out what you ask.

Both distributions move to 19.4.0.

## 19.3.0 - 2026-11-16

`manage-market-intelligence` 3.0.0 is rewritten to give users market information they can act on. Your AI starts from what Octopad already knows about the activity and its offers, then works like an analyst: it frames hypotheses, looks for existing studies and reports, plans its sources, rests each main conclusion on at least two independent sources, quantifies and concludes. It keeps three kinds of Market pages: the Market Overview as the market report (what to remember, including how the offer's stated positioning holds against the evidence; a market analysis in fixed blocks, from size and buying to prices and economics; what remains to verify), one page per main competitor, and one page for the other actors. When the internet does not answer, it uses what Octopad holds, asks you one grouped set of questions, estimates with its calculation shown or marks the point unknown. It estimates the market's size bottom-up, from counts of potential buyers and their annual spend, with assumptions and the calculation shown. Before writing, a fresh reviewer checks each conclusion and figure against its source. It ends by presenting the report in the conversation and, on later runs, what changed.

Both distributions move to 19.3.0.

## 19.2.1 - 2026-11-16

The planning skill 4.4.1 no longer sends an AI to a "Strategy block" to read stream descriptions: the early-access session brief has none. It reads each stream's description beside it in the session brief and, for a stream the brief does not list, the stream's framing through `build_context`.

Both distributions move to 19.2.1.

## 19.2.0 - 2026-10-18

The planning skill 4.4.0 no longer asks an AI to recheck finished work: a done task stays settled unless evidence contradicts its completion.

Both distributions move to 19.2.0.

## 19.1.0 - 2026-10-18

`octopad-knowledge-evidence` 2.1.0 teaches your AI to keep Key Information true, not only to record it. When something it writes or reads changes an item, such as a later decision, merged work, the code or an ended effort, it fixes the item in the same turn with the evidence: a fact is updated, a question closes only on a complete answer, a risk is mitigated or marked occurred, a changed choice becomes a new decision that supersedes only what it wholly replaces, and a decision whose detail moved, or whose part a later decision replaced, is edited in place. A deferred question reopens when its event happens. A decision is reversed, with its reason in its text, shortening the old wording to fit, when its choice was dropped, its own term passed, it only steered how a finished effort ran and no open work relies on it, or a decision of another workspace wholly replaced it; a choice about what an effort delivered stays active. Each detail of a new text is checked against its source. When the code that runs contradicts a decision's choice, the AI supersedes it only when the change was meant, and otherwise asks which holds; a choice not built yet is never reversed for that. Age and similarity prompt a check, never by themselves a change or a removal. When a stream is completed or archived, its open questions and risks are settled and the decisions that only steered how it ran are reversed; a stream archived to resume is left as it is. An item of the wrong kind is recreated as the right kind. A new section gives the procedure for an audit or cleanup the user asks for: a complete list, batches by subject, evidence per item, a fresh reviewer on every proposed change and on a sample of kept items the code or a later decision touched, the user's yes on each exact batch kept on a working page, version-checked writes and a readback. The skill's definition of what enters Key Information now matches the server's: what someone outside the current task will need; checks, approvals and blockers stay on the task. That definition takes effect fully once production runs kernel 2.12.0 (companion sudolab-co/octopad pull request #1347).

Both distributions move to 19.1.0.

## 19.0.0 - 2026-10-15

Tasks gain two statuses: `on_hold`, for work paused by choice, and `cancelled`, for work stopped without meeting its Done when. The planning skill 4.3.0 now cancels a task nobody will do, with a status line naming why and what replaces it, instead of archiving it; archiving only takes a task out of sight. The Notepad skill 3.2.0 also sets a reminder for an `on_hold` task waiting on a date or an event. This version needs the Octopad server release that adds these statuses.

Both distributions move to 19.0.0.

## 18.0.0 - 2026-10-14

Claude Code no longer asks you to sign in to Octopad again after each plugin update. The MCP configuration sent the plugin version in a header, and Claude Code stores the sign-in under the server's whole configuration, so every new version lost it. Both MCP configurations now carry the server address alone. Claude Code asks you to sign in once more after this update; later updates keep the sign-in. The `octopad-session` skill passes its version to `start_session` as `plugin_version`, which the Octopad server needs to keep its update notice. The README now covers installing from the Claude app as well as Claude Code.

Both distributions move to 18.0.0.

## 17.7.0 - 2026-10-14

Octoplan 7.4.0 lowers the default effort for checkable work in Claude. A bounded task whose tests, build or other deterministic check proves the result now runs on Opus 5.5 at medium effort instead of high, and continues once at high if those checks fail; code, configuration or command-line work with unresolved judgment or weak checks stays at high. In Codex, a worker on settled choices with reliable checks still starts on `gpt-6-luna` at xhigh effort and continues once on `gpt-6.1-sol` at high if its checks fail, and the default reviewer for bounded verification moves from the retired `gpt-5.6-sol` to `gpt-6.1-sol` at high effort. Routes already saved on existing tasks run as saved.

Both distributions move to 17.7.0.

## 17.6.0 - 2026-10-14

Octoplan 7.3.0 gives each newly planned task two routes: a Claude model and effort and a Codex model and effort, each chosen from that tool's own guidance with its reason. A team member who uses only Claude or only ChatGPT can run the task. The planner checks both routes against the task's steps, verification and access, naming an equivalent or recording a blocker where one tool cannot perform a step. The supervisor dispatches its own tool's route, and a manual task launch line shows both. Existing tasks keep their single route; running one in the other tool first adds the missing route, with a short review of that choice. The planning tool checks its route's availability before saving it, the other tool before launch; Fable is saved only once its conditions hold. Consent and takeover rules are unchanged.

Both distributions move to 17.6.0.

## 17.5.0 - 2026-10-14

A session that launches sub-agents keeps the Octopad connection for them, whether it works alone or supervises an Octoplan. octopad-session 17.5.0 tells a sub-agent to call no Octopad tool unless its brief grants access. Octoplan 7.2.0 makes no Octopad access the default for a task, kept only when the work or its proof needs it, such as a deliverable that lives in Octopad, and applies the same rule to reviewers and planning helpers. A sub-agent that connected used to receive the whole workspace orientation on its first Octopad call. The served kernel 2.10.0 carries the rule (companion sudolab-co/octopad pull request).

Both distributions move to 17.5.0. Takes effect fully once production runs the kernel 2.10.0 companion.

## 17.4.0 - 2026-10-14

octopad-session 17.4.0 says what the AI does with Octopad's follow-up when the connection offers the `followup` tool. It adds no comment or mention only to tell someone of a change it explained, unless the user asks. It checks a follow-up situation's sources before acting on it, and corrects one by recording the true fact on the item it cites. It follows something only when the user asks to be kept informed of it. When to explain changes is the served kernel's rule (kernel 2.9.0, in the companion sudolab-co/octopad pull request), not the skill's.

Without the tool, nothing changes. Takes effect once production runs sudolab-co/octopad#1285, #1289, #1292, #1303, #1304, #1305 and the kernel 2.9.0 companion, with the follow-up switched on.

Both distributions move to 17.4.0.

## 17.3.0 - 2026-10-14

Product documentation 6.1.0 keeps product specs lean. A spec now holds its purpose, its principles, the behavior users get today, the work still to come and one Verified section, in compact language where every line says who does what, when and where. History, delivery notes, release receipts and code inventories move to tasks, pull requests and history pages. Unreleased changes sit under Next with a state label, so a reader never mistakes them for live behavior. The Product Map becomes a plain index: one line per feature, linked to its spec. Before a need, rule, constraint or scenario leaves a spec, your AI records where it went: kept, moved, replaced or unresolved. A substantive rewrite gets a review by someone who did not write it.

Both distributions move to 17.3.0.

## 17.2.0 - 2026-10-14

CRM 1.3.0 has the AI agree an Enrich run with the user before launching it. For contacts, it asks which values to buy, email, phone or both (email alone unless chosen), and confirms the most the run may spend: the contacts it names, or its record limit once it targets a segment, times the price of each value. It offers a dry run first, which spends nothing, and says how to buy phones for contacts that already have an email. The cost guidance now says that Scout and Enrich spend Octopad credits per candidate proposed and per value found on Octopad's FullEnrich access, and nothing on the organization's own FullEnrich key.

Both distributions move to 17.2.0.

## 17.1.0 - 2026-10-13

Octoplan 7.1.0 keeps its agents' context small. Every agent searches before reading, reads only the parts of files and pages it needs, and prints summaries and failures instead of full logs, while still fetching any evidence it left out before relying on it. Workers hand long external waits, such as CI, back to the supervisor instead of waiting on them. Agents process their whole context again on every turn, so carrying less output should lower usage. Reviews, gates and records are unchanged.

Both distributions move to 17.1.0.

## 17.0.1 - 2026-10-13

Planning and work design 4.2.1 clarifies that creating a stream or a plan grants no agent-delivery mandate and does not pause work the user already asked to execute. Requests limited to planning stay limited to planning. Existing autonomy choices and human gates remain in place.

Both distributions move to 17.0.1.

## 17.0.0 - 2026-10-10

Octoplan 7.0.0 keeps delivery records in working documents instead of Decisions. Tasks stay the plan. Each delivery gets a journal holding your go, plan reviews and current supervision, plus a short contract page only when the tasks lack shared details. New plans no longer add routine Decisions to Key Information. Plans already under way keep their records; nothing is migrated.

A bounded delivery in an ongoing stream can keep its working documents on that stream. When it ends, only its own documents move to Archive; the stream and its other work are untouched. Working documents stay searchable until archived. Knowledge guidance records only lasting findings as Key Information.

Both distributions move to 17.0.0.

## 16.0.0 - 2026-10-10

Both MCP configurations now send the installed plugin version to Octopad in the `x-octopad-plugin-version` header (Claude Code `headers`, Codex `http_headers`). Nothing else is added and session behavior is unchanged. Both distributions move to 16.0.0.

## 15.3.0 - 2026-10-09

Octoplan 6.5.0 puts long reports on a working page of the task or stream, links required files, and records execution receipts in task comments rather than Decisions. Required Octoplan Decisions and existing contract-page receipts stay in place. Both distributions move to 15.3.0.

## 15.2.0 - 2026-10-09

Octoplan 6.4.0 makes a Codex native Goal an internal supervisor mechanism instead of an option offered at autonomy choice. A supported, permitted Goal names the full confirmed Brief outcome within the supervisor's boundary and its acceptance proof. The supervisor checks native state, ownership and the current mandate before continuing, respects human gates, and completes only on proof of that whole objective.

Creation still needs an applicable explicit user request or system/developer instruction under the host's rules; choosing delivery or reading this skill grants none. Without that permission or capability, delivery continues without adding a Goal or asking the user to enable one. Existing stops and budgets are respected, and handoff never transfers a Goal or justifies false completion. No new scheduler, delivery mode or Claude runtime behavior. Both distributions move to 15.2.0.

## 15.1.0 - 2026-10-09

octopad-knowledge-evidence 1.3.0 puts only a document that is authoritative in itself, such as a contract or a price grid, into `files`, attached to its task, without asking first; it no longer offers to keep every file the user hands over. Kernel 2.6.0 keeps no raw material and captures in the same turn, so the skill drops its line against leaving the original outside Octopad and its own same-turn capture line, and adds only what the kernel does not say: each extract drawn from raw material keeps a pointer to the original where one exists and is permitted, and is otherwise labeled unverified. technical-writing 2.0.1 states the em-dash ban as Octopad's house rule, which overrides the Google guide; same behavior. Needs kernel 2.6.0 (sudolab-co/octopad#1196) and lands with 15.0.0. Both distributions move to 15.1.0.

## 15.0.0 - 2026-10-09

The four documentation skills teach head pages and their At a glance blocks. Sessions open on the Organization Overview the server composes from the At a glance blocks of the head pages each reader can read: the Activity Overview, one Product Overview per offer and the Market Overview, of the organization and of the session's workspace. Each skill names its head page, its keys and its folder, and updates an At a glance block in the same turn as a change that alters it. No skill patches or trims a Company Overview any more.

manage-activity-context 7.0.0 keeps the Activity Overview and its keys `what_we_do`, `for_whom`, `why`, `binding_constraints` and `who_decides`. An organization still on an untyped Company Overview cuts over with the user's agreement: its Product and Market Overviews first, then an admin's AI types the old page as the Activity Overview, then its offer, audience and money sections move into the Marketing section of the Product Overview they describe. The onboarding compatibility reference is retired. manage-product-documentation 6.0.0 keeps one Product Overview per offer, owns the page and its `offer_and_availability` key, and leaves the Marketing section to product marketing. manage-market-intelligence 2.0.0 keeps the Market Overview and its keys `main_alternatives` and `what_it_implies`, saves processed findings rather than raw files, and lets other owners link to its evidence instead of copying it. manage-product-marketing 2.0.0 is rewritten from its Product Spec in five parts: find the owner, keep useful marketing context, separate capture from choice, refresh narrowly, finish economically. It writes `audience_and_need`, `promise` and `conditions` with the Marketing section in one call, and leaves generic capture, evidence and readback rules to the kernel.

Each skill files its family's pages in the Activity, Product or Market folder of their scope; an admin's AI creates a missing organization folder, a member's AI leaves the page unfiled and says so. manage-product-documentation says a scope holds at most 10 live Product Overviews. Needs server work production does not run yet: sudolab-co/octopad#1198 (migration 694), #1202 (the pages tool's `head_type` and `at_a_glance`), #1203 (the Organization Overview in the session brief), #1204 (the web app and the seeded Activity Overview) and kernel 2.6.0 (#1196, capture and raw files). Lands once production runs this build (#1198, #1202, #1203, #1204, kernel 2.6.0) and serves the kernel brief to every organization: the V1 brief shows no At a glance. Both distributions move to 15.0.0.

## 14.8.0 - 2026-10-09

manage-product-documentation 5.3.0: only an accepted need the request does not cover stays unbuilt. "An accepted but unbuilt need stays visible without becoming an instruction to build it" sat in the check run right after writing a spec, so an AI that wrote a design the user had asked for and accepted read it as a reason to stop before building. Companion of kernel 2.5.1 in sudolab-co/octopad, whose one "When work starts" rule builds an accepted design the user asked for unless they said to stop at the design. Both distributions move to 14.8.0.

## 14.7.1 - 2026-10-07

octopad-notepad 3.1.1 names the `notepad_purge` tool as the way to erase the owner's Notepad history. 3.1.0 still named the `notepad` action `purge_history`, which since sudolab-co/octopad#1135 deletes nothing and only answers that the purge moved to `notepad_purge`. Wording fix, same behavior. Both distributions move to 14.7.1.

## 14.7.0 - 2026-10-07

octopad-knowledge-evidence 1.2.0 teaches working pages. Material that later sessions of a task or a time-bound stream need goes on a working page of it, and nothing that matters stays only there: the AI moves it to Key Information, a page or an open task it informs, or proposes a home for it. When the AI hands the work over, it keeps the working pages that are reference as a whole as ordinary pages and archives the rest; when the work reopens, it takes the pages it needs out of Archive. When widened searches still find nothing, it searches Archive. Octoplan 6.3.0 preserves the verbatim answer of a worker without Octopad on a working page of its task. Ships with the matching server changes (sudolab-co/octopad#1176, #1179 and #1175; task 20f9fba6).

## 14.6.0 - 2026-10-07

octopad-session follows the session brief's **Octopad desktop (early access)** line as written, instead of acting on it before the first reply. The line now says when to open the desktop: right before the AI's first Octopad write, before it shows a list, board or calendar of work, or when the user asks. Ships with the matching server change (sudolab-co/octopad#1168). Both distributions move to 14.6.0.

## 14.5.0 - 2026-10-07

octopad-knowledge-evidence 1.1.0 says that research or analysis for one decision is never kept or offered as a page: its Decision's rationale cites the decisive sources. The skill's list of page-worthy reference no longer names "what a piece of research found", which led an AI to offer to keep a one-off research report as a page once the Decision was recorded. Research that serves more than one decision is still reference that outlives the effort. Ships with the matching server change (sudolab-co/octopad task 0ce4668e).

## 14.4.0 - 2026-10-07

octopad-planning-and-work-design 4.1.0 says that getting a deliverable accepted is never a task of its own, even when someone else gives the acceptance. Checking a deliverable, getting it accepted and delivering it (sending, publishing, deploying) stay in its Done when; only a step another person carries out as their own work, such as a deploy they run, can be its own task. The old wording, "unless another person owns that step", led an AI to turn "the client approves the logo" into a task for the client. While only a yes or no on the result is left, the task waits in `pending_review` for its approver, the creator unless one is named. The AI asks the approver now if they are in the conversation; when the yes came outside Octopad, it tells the user who must record it (the approver, the creator or an admin); a refusal sends the task back with `reject_completion` and its reason. A task waiting on a reply is `blocked` only when the reply carries something the work needs. Octoplan 6.2.1 applies the same rule when it plans a stream. Ships with the matching server change (sudolab-co/octopad task ed3632f7), which adds the named approver.

## 14.3.0 - 2026-10-07

octopad-notepad 3.1.0 lets the AI set a reminder on its own when it leaves the user a next step, or sets a task `blocked`, that waits on an event it cannot watch: a pull request merged, a deploy live, a reply received, a date passed. The event may be someone else's act, such as a teammate's merge. The AI sets one only when the event frees something the user must do and a later session can check it. The reminder names the event and what it frees: a check to run, or a task to resume or close. At every opening of a main session, the AI checks whether each such event has happened and, once it has, says so in one line with what it frees as of now, such as the tasks a merge unblocked. Until then it says nothing, and a cleanup never removes a reminder whose event has happened before it is delivered. Work the user hands to another person stays a task assigned to that person. Ships with the matching server change, kernel 2.4.0. Shared update for Claude Code and Codex: both distributions move to 14.3.0.

## 14.2.0 - 2026-10-07

Octoplan 6.2.0 routes Claude workers doing hard bounded code, configuration or command-line work, cross-file coordination and consequential changes included, to Opus 5.5 at `high` instead of `xhigh`. On Anthropic's published per-effort coding results for Opus 5.5, `xhigh` costs 1.8 to 2.1 times `high`, for 2.2 more points on Terminal-Bench 4.0, 2.6 fewer on FrontierCode v1.1 (main set) and the same score on CursorBench 4.0. Hard document or knowledge work, and a mixed task whose document part is the hard one, stays at `xhigh`: on AA-Briefcase v1.1, the same page's long-horizon knowledge-work benchmark, `xhigh` gains 75 Elo for 1.96 times the cost. Reviews, open design (with Fable 5.1 under its existing conditions), plan composition and repair, and broad audits also keep `xhigh`; any other worker gets it only with a recorded reason.

A saved `Sonnet 5` worker route is now read as Opus 5.5 at `medium`, recorded once like the existing `Opus 5` reading, since Claude Code's `sonnet` alias selects Sonnet 5.5 on the Claude API from version 2.1.284. Sonnet stays out of the default routes. Other routes saved at `xhigh` before 6.2.0 keep their reason and run as saved, and other saved routes stay floors.

Claude runtime only: Codex routes are unchanged. Both distributions move to 14.2.0.

## 14.1.0 - 2026-10-07

manage-product-documentation 5.2.0 also loads when a product feature is assessed (a usage or performance review, a diagnosis), so the AI reads the feature's spec before judging it. It matches Octopad's served methodology, which opens the skill before the AI assesses or changes a product feature (sudolab-co/octopad#1159).

## 14.0.1 - 2026-10-06

Codex loads its own MCP configuration, `.mcp.codex.json`, which gives `start_session` a 15,000-token output budget so the session brief reaches the AI whole. Claude Code keeps `.mcp.json`, since it refuses that per-tool field. In Codex Code Mode, octopad-session asks for a 20,000-token emission budget, keeps the response and, if it is still cut, reads the rest back in chunks before acting; those numbers are Octopad's choices, not Codex defaults. Ships with the matching server change (sudolab-co/octopad#1132).

## 14.0.0 - 2026-10-05

This version brings in the skill changes the Octopad team had made in its private copy and not yet published here. From now on, every change to the plugin is made in this repository.

octopad-crm 1.2.0 teaches the AI the CRM's background agents, the octobots, as Octopad opens them to organizations that have the CRM on. The skill now tells three sets of tools apart: the record tools every CRM workspace has; the octobot tools (Distill and Prospect runs, outreach drafts, proposals and signals) once Octopad opens them to the organization; and further octobot features, which `crm_status` lists for the organizations that have them. It also says how an owner or admin turns the CRM on, since no tool does it.

A new CRM section covers running octobots: launch only on the user's instruction after a dry run, what a run costs and who pays for it, the organization's daily budget of contacts and what happens once it is used up, how to follow a run, and how to read why a run did nothing. Another walks through sending an approved draft: the member approves it, the AI reads it in full, sends it with the user's own mail tool on their go, then records the send and any reply. Octopad's own sending stays limited to some organizations. A connection that uses an agent key may send approved drafts and record them, but may not approve or reject a draft, decide a proposal, resolve a quarantined identity or switch a contact's AI summary on or off. A distill preview no longer needs the nightly switch on, and the skill now names `explain_due` and `request_refold`.

octopad-planning-and-work-design 4.0.0 keeps checking a deliverable, getting it accepted, opening its pull request and deploying it in that deliverable's Done when, never as tasks or subtasks of their own, unless another person owns that step. While only someone's acceptance is left, the task waits in `pending_review`; while it waits on an outside event, it is `blocked`. A deliverable takes subtasks only when it breaks into parts that are each finished and checked on their own, and an effort takes one parent per phase only when each phase holds several deliverables. Octoplan 6.1.0 applies the same subtask rule when it plans and reviews a stream.

octopad-notepad 3.0.0 gives the private Notepad five sections again: open loops, premises, compass, reminders and context gaps. Reminders are claimed and delivered through conditional saves, and the Notepad supports a daily briefing and spaced follow-ups.

manage-activity-context 6.0.0 keeps an organization's Overview to facts only, with no link, identifier, revision date, source line or maintainer name, within the 2,000 characters the session brief loads whole. Where a fact came from goes in the page edit's change summary. manage-product-documentation 5.1.0 and manage-product-marketing 1.1.0 each refresh the Overview facts their own source supplies.

The rest of Octoplan and of octopad-planning-and-work-design is unchanged from 13.0.0. The octopad-crm and octopad-notepad descriptions are now quoted, so strict YAML parsers read their frontmatter. Shared update for Claude Code and Codex: both distributions move to 14.0.0.

## 13.0.0 - 2026-10-04

Octoplan 6.0.0 and octopad-planning-and-work-design 3.0.0 put the reviewed Plan summary before the autonomy choice. It names what agents can finish and verify without the user, the first expected intervention, who must act, affected work and continuation limits. Existing applicable mandates carry forward without a second approval.

Planning probes uncertain capabilities on the actual target before relying on them; unproved access limits the promise. Supervisors own the Brief's outcome, repair the affected Plan when methods change its meaning or proof, and surface human needs promptly while continuing independent work. Both runtime profiles disclose manual session handoffs; Codex also distinguishes native input, notification delivery and capabilities across environments. Computer Use requires disclosed scope, explicit user acceptance and verified access; delegates inherit those bounds, not system permissions. Refusal or unavailable access requires an allowed alternative or a visible human intervention, without weaker proof.

Shared update for Claude Code and Codex. Both distributions move to 13.0.0. Review, acceptance criteria, protected effects, runtime-specific permissions and saved-route compatibility remain binding. No automatic Goal, schedule or migration of active delivery is introduced.

## 12.0.0 - 2026-10-03

octopad-crm 1.1.0 lets the AI run the CRM's contact summaries for the user instead of sending them to the settings page. A new section names the tool and action for each setting and, where one applies, what it costs: the workspace's directions and questions, with a preview before saving; the nightly switch and its cap; which field changes trigger a new summary; summarising chosen contacts now; filtering contacts on their answers; switching a contact's summary off; and reading the spend. Settings change only on the user's instruction, after the AI says what they will cost.

Where the outreach privacy check is on, the AI picks prospects by an answer, the summary switch or a sensitive usage or activity field only through a segment, so the check can refuse it, never by launching on contacts found another way. The import guidance now says that registering a source creates the custom fields it declares.

Shared update for Claude Code and Codex. Both distributions move to 12.0.0; no saved state changes.

## 11.2.0 - 2026-10-01 (Codex)

Octoplan 5.2.0 starts Codex delivery in a separate supervisor chat when the user has requested or accepted that destination. This chat owns delivery and launches workers and reviewers directly. The planner verifies startup, links the chat and finishes its planning role; no permanent relay or nested supervisor is added.

Launch respects the native tools' permissions, pending setup and directory checks. Resume reuses the recorded owner. Replacement requires predecessor cessation and guarded ownership transfer; unavailable native launch or safe replacement uses a stated manual handoff. Existing child-supervisor deliveries and session-owned Goals remain with their owners until an authorized transition.

Codex capability update only. Model routes, delivery authority and review floors are unchanged; the Claude distribution remains 11.0.0. Shared references defer session mechanics to the runtime profile. This release does not promise continuation after a runtime stops or prove local installation.

## 11.1.0 - 2026-10-01 (Codex)

Octoplan 5.1.0 uses `gpt-6.1-sol` at `high` for new Codex supervisors and workers with bounded judgment. It also restores the `gpt-6-luna` at `xhigh` first-candidate route published in Octoplan 4.2.0, which was missing from this repository's imported profile. The table and role admission now name the same exact models and efforts.

Existing saved plans and running actors keep their exact model IDs and efforts until an explicit replan and affected review. Planner and reviewer defaults, the shared delivery contract and the Claude runtime are unchanged; the Claude distribution remains 11.0.0. Availability must still be checked on the target host. These defaults are not a measured cost or performance comparison.

## 11.0.0 - 2026-10-01

Streams and Octoplan now share a proportionate brief and preparation. The AI can offer delivery by agents when there is useful work to complete between human interventions, without requiring the user to know the name Octoplan.

Switching to agent delivery keeps the same stream, tasks, decisions, evidence and progress. A bounded delivery inside an ongoing stream does not complete that stream. Existing valid confirmations and mandates carry forward; creating a stream, preparing a plan or staying silent never authorizes delivery. Required reviews and human gates remain in place.

A missing delivery mandate is distinguished from a user request limited to planning. When agent delivery is intended and useful, the AI asks once for autonomy and covered effects before concluding preparation. Explicit planning-only requests, pauses, postponements and unanswered choices remain respected. Plan reviews check this reading against the user's request and context.

Shared protocol update for Claude Code and Codex: Octoplan 5.0.0 and octopad-planning-and-work-design 2.0.0. Existing valid delivery contracts need no migration. The companion server kernel change has its own deployment gate.
