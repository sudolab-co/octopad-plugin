---
name: octopad-pad
description: "Use when the user says what they want, prefer, judge or decide that no Octopad object holds; asks to be reminded, for priorities, what was in progress, what to work on, where a note is or how to see their notes; names a priority, changes their order or says what to focus on. Also when you create, close, pause or delete a stream or goal, or make one stream wait on another; another person's work can affect theirs; a reminder's subject comes up; work changes what a note or reminder names; a conversation opens with no precise ask; orientation shows only part of their priorities, notes and reminders, no priorities, entries to review or blocks in the older form; you read a reminder waiting on a date or an event; work was imported from another tool; or before writing priorities, notes or reminders. Not for Smart Reports (octopad-smart-reports), a shared page or a one-off desktop view. Only where pad is offered."
---
Open `../octopad-session/SKILL.md` first when no workspace orientation is in your context. A summary of this conversation holds none.

Version: 16.0.0

# The Pad

The Pad holds the person's priorities, notes and reminders (in one private document per person and organization) and Smart Reports (`octopad-smart-reports`), shown as Desktop tabs. Priorities is the reserved first Smart Report; it reads their priorities, notes and reminders from their document each time.

Structure everything you write in the Pad (priorities, notes, reminders) as a good project manager would, in plain words and whatever language or voice you write in: the point first, grouped by subject, each fact with what it means for the person and what they do next, nothing they do not need.

# What to write

Write without asking what passes all three tests. Restate a new priority order first (Priorities):

1. It comes from the user: what they want, prefer, judge or decide; not the state of the work, nor your own conclusion.
2. It will still hold in the coming days.
3. No Octopad object holds it; it is not something to do.

It is then a priority if it changes what they want to work on or in what order, a reminder if it must come back on a subject or at their own call (Reminders), and otherwise a note.

What fails goes straight to where it lives, never through the document:

- Something to do is a task, never a reminder. For a wait on another task, add a dependency; for an outside-event wait, handle it as **Outside wait with a date** or **Outside wait with no date** says. Never set that task `on_hold`: Octopad notifies the assignee and creator when a dependency finishes or a linked pull request merges, unless the task is `on_hold`.
- A choice or fact the team needs is Key Information.
- Write no work state here: the task tree and its reports hold it.

In doubt, write nothing. Capture examples: [what to write](references/capture-examples.md#capture-examples).

- When the user commits to a note whose `exit:` is "they commit to it", create its task and retire the note in the same turn.
- Before writing, read the whole document and update the subject's entry instead of adding one.
- Retire what their new word settles or contradicts.
- **Entry format:** keep literal XML blocks (`<compass>` for Priorities, `<premises>` for Notes, `<reminders>`, `<last_briefing>` for `followup:` and `priorities_asked:`), never Markdown headings for them, and never write to the older `open_loops` or `context_gaps`. Each entry has a `###` heading, `entry_id:` (kept stable across edits), one or two sentences, `by:` (kept; record later edits on `updated_by:`), plus `exit:` on notes, `when:` and `remind:` on reminders, and `priority:` or `refs:` when applicable. `### Priorities` holds at most 8 numbered lines: `1. <short name> | why: <reason> | refs: <1-4 comma-separated full goal:/stream:/task: ids>` (omit `| why:` when unknown; add `| deadline: <their words>` only when they dated it; no other `|`). Keep headings and labels in English. Full template and key details: [Entry format](references/entry-format.md#entry-format-of-the-persons-priorities-notes-and-reminders).

# When to read

- Sub-agents and task workers, connected or not, skip this routine.
- Read the whole document with `pad` `notes_get` first when `start_session` shows only part of their priorities, notes and reminders.
- Reread for a new subject or after a break, not each message on the same subject.
- A session opening or a what-next question alone needs no entry, apart from the missing-priorities rule below.
- If the read fails, say reminders could not be checked, never that there are none. Continue independent work.

# In conversation

- Asked where a note or reminder is or how to see their priorities, point to Priorities on their Pad: a priority's notes show in its info pop-up, while notes and reminders feed the brief in context. Read, list or edit them here when asked.
- Call them priorities, notes and reminders; give the document no product name.
- Never ask them to tidy, rank or check their notes and reminders beyond Review's one question a day; the questions Reminders, Older entries and Retire and recover call for are apart.
- Asked what to work on, read their work with `aggregate_tasks` view `focus`. Combine it with their priorities in order and explain the recommendation, naming where it goes against the order their goals' descriptions record or a stream's wait.
- With no priorities, your proposal (Priorities) is that answer.
- Check an entry's references before building on it, and say when a request touches it. Repeat no merged pull request or finished task as a next step; keep unsettled intent.
- Asked where things stood, answer from the tasks and their records, keeping active entries apart from what history recovers, which is not current intent.

# Reminders

"Remind me of X when we talk about Y" asks to bring X back, never to do X now.

- A reminder carries only what no task can: it brings something back when a subject comes up and there is nothing to do, or proposes resuming paused work the user will restart at their own call.
- Something to do at a date or after an event is a task (What to write): create it and say so in one line.
- Unasked, set a reminder only from what the user said, and say so in one line.
- Record their actual request, never a hypothetical.
- Clarify only an ambiguity that changes the trigger.
- Add `repeat:` only when asked.
- Match a subject by meaning and scope, not words alone ("the demo shoot" can match "demo video"); a mere mention or example does not match, and a doubtful match does not fire.
- Say a reminder once when its subject comes up in a main session, whatever the request. Then save `last_delivered:` with the date and your session.
- Once delivered, do not say it again in another conversation unless it has `repeat:`, which brings it back once in each conversation where its subject comes up.
- Follow the answer. Done or dropped: retire it. Later: replace its `when:` and clear `last_delivered:`. No answer: it stays, said no more.
- Delivered never means X is done: complete no task and do not do X on that ground.

# Review

Review each note and reminder orientation names: its `review_on:` date has come, or it is unchanged for 30 days. Age calls for a question, never removal:

1. Check its `exit:` and references. When the record shows it settled (they committed to it and a task holds it, Knowledge records it, or they dropped it), retire it and say so in one line.
2. About what you cannot settle, ask at most one entry a day (claim `followup:`, Claims), in one line at the end of your answer, never in its place: keep, change or drop?
   - Keep: add `updated_by:` today and remove `review_on:`.
   - Later: set `review_on:` to their date.
   - Drop: retire it.
   - No answer: set `review_on:` to 30 days later.

# Priorities

The `compass` holds at most one `### Priorities` entry: their intent, why and any logic they give between priorities. A priority may span streams and goals. It changes no task Priority, phase or goal, and authorizes no execution. The task tree stays the plan.

- Reword a priority's name only on their word.
- Keep status, progress, current tasks, journals, quotes and dated notes out of a priority.
- A call on the order of their own work ("first the rules, then the Desktop") is their order, its reason in the `why:` of the priority it concerns, never a separate entry.
- The plan's order for everyone, between tasks of one stream or between streams, goes in the plan as the `octopad-planning-and-work-design` skill, section "Shaping the work", says, never in their priorities.
- Before saving their addition, removal or reorder, restate their whole list in its new order, one short line each, with their reasons in the conversation or `why:` lines. Ask them to confirm.
  - Save on their yes; a yes with changes confirms the list as changed, without a second restatement.
  - If they go on without answering, save their change and say so in one line. For a dropped priority, add that unfinished work stays as it is. Never ask again.
  - One restatement covers every change in one message, with no inventory of their work.
  - A rename, a reworded reason or a deadline alone changes no order: save it at once, without asking.
- Never give a reason as theirs that they did not give: with none, restate the order alone.
- When the new order breaks a link a `why:` states, say so and ask what replaces it; if they confirm or go on without one, save the new order without that link, leaving out a `why:` it empties.
- A proposal of yours carries this restatement, so one yes confirms both; silence never saves a proposal.
  - Save a proposal with `proposal: true` right after you say it, instead of asking for their yes in chat, where `pad`'s text says that flag asks the user: their answer there is their yes.
- Write nothing for what they do now ("I'm picking X back up", "while Y runs I do Z"): it changes neither order nor intent.
- Never undo their correction without a new fact.
- For a priority they drop, name its unfinished work in one restatement line: open tasks they do, own or wait on under its refs. Ask whether to close, set aside or keep it. Set aside: leave tasks as they are and add a reminder. Other changes ask nothing more.
- When they have no priorities, propose them from their work, once in the conversation: as your answer when they ask what to work on, what matters or to organize their work, at an opening with no precise ask, right after you tell them their Pad is updated, or right after you create a stream or goal of theirs. Any of these signals shows they have none:
  - In `start_session`'s Pad brief: Priorities shows "No priority on the person's list yet." or "No priority, note or reminder yet." followed by "Their work, read now, to propose priorities from" or "Their work could not be read now".
  - In a tool result: "The user has no priorities yet."
  - In their whole document read with `pad` `notes_get` in a known format: no `### Priorities` or `### Focus themes` entry, or only an empty one.
- **Propose from their work:** propose once their open work sits in at least one stream or under a goal, or holds at least 3 tasks on one subject; propose at most 5 priorities (ranked: goal marked priority, then work someone else waits on or a date passed/near, then work finished lately; put a priority after one whose stream its own waits on). Present three parts: (1) one line saying you propose these from their work and nothing is saved yet; (2) the numbered list (short name in their terms, one lasting reason, goals/streams/key task by name, no id/field/status); (3) one question ("save them as they are, or change them?"), omitted when `pad`'s text says `proposal: true` asks the user, in which case save with `proposal: true` right after saying parts 1 and 2. Save only what they accept, with `why:` marked as your proposal. Full ranking and read rules: [Propose from their work](references/proposing-priorities.md#propose-from-their-work).
- **Ask once:** with less work than that, or after a declined proposal, save `priorities_asked: <YYYY-MM-DD> | session <session id>` in `last_briefing` first, then ask once what matters to them now at a natural moment (never as a setup question on joining). While that line stands, ask no more; remove it when saving their first priorities. Details: [Ask once](references/proposing-priorities.md#ask-once).
- Where you cannot save their priorities, propose none.
- After their work is imported from another tool, make one pass over what came in, even while `priorities_asked:` stands, as [Imported work](references/proposing-priorities.md#imported-work) says. A goal clarification is only ever proposed.
- An unreadable or unknown-format document, or an existing malformed entry, is not an empty one: never propose or overwrite priorities on that basis.
- Only the user dates a priority: keep their precise or vague words. Infer no date and borrow none from a task, stream or goal. Change or remove it only on their word.
- Keep their priorities in step with their work: when the work and the list part ways, propose the change each case below names. Read [Changes to their priorities](references/proposing-priorities.md#changes-to-their-priorities) before you propose.
  - A stream or goal of theirs is created that no priority names, nor any goal the stream serves, while they have priorities: propose adding it to the refs of the priority whose result it serves. When it serves none, propose it as a new priority at its place in the order.
  - A stream a priority names completes, pauses, is cancelled, archived or deleted, or a goal it names pauses, closes, is archived or deleted: propose changing or retiring that priority.
  - A priority's purpose is met or dropped: propose retiring it.
  - A priority's stream comes after the stream of a later priority: propose moving the later priority above the first.
  - A fact about work they do, own or wait on changes what deserves their attention first: propose moving the priority it fits, or adding one if none fits.
  - Another person's work can affect theirs: propose adding it at its place in the list.
- Say each proposal in the conversation, with its basis and their list as it would become, and save it only on their yes. After a no, propose it again only on a new fact.
- Say in one line which priority a stream or goal you create serves, and propose nothing, when a priority names it or a goal it serves.
- Progress and what they work on now are no reason to touch the entry.

# Older entries

Convert older blocks orientation names, or a reminder waiting on a date or event, once in the first main session that meets them, after answering its first request. Convert each entry below once, in one save of its own whose reason names each entry and its outcome, then say what changed in one line. If a step fails, keep the entry as it was.

- A recognizable idea for later in `open_loops` or `context_gaps` follows the kernel's **Ideas for later** route, not the note conversion below: product behavior goes to its Product Spec; other ideas become `on_hold` tasks tagged `idea`, without a date. Keep its unique context.
  - Apply Retire and recover's audience and destination checks before promoting private content. When the request does not authorize that content and audience, keep the entry and ask; retire it only after reading its destination back.
- Other `open_loops` or `context_gaps` entries: what passes What to write becomes a note. Progress, history and what the work's records already hold are dropped. In doubt, it becomes a note.
- A reminder that waits on a date or an event: when a task already carries that wait (its due date, a dependency, its blocked reason), retire the reminder. Otherwise keep it, list such reminders in one line with the task each calls for, and create those tasks only on the user's yes, in a workspace only they read when the reminder is private. Retire each reminder once its task reads back.
- A note without `exit:` gets one.
- A `### Focus themes` entry is the Priorities list under its former name, and may carry `currently on:` parts, `moved <date>:` notes or a separate entry for the user's call on work order. Rewrite them into one `### Priorities` entry: keep each name, the order, the `entry_id:`, the refs, any deadline, the user's intent, reason and logic, and any mark that a `why:` is your proposal. Fold a work-order call into the order and the `why:` it concerns, its end condition included. Drop progress and dated AI notes.
- When both a Priorities and a Focus themes entry hold lines, the user's word wins over an AI proposal, then the newer `by:` or `updated_by:` date. Never convert a malformed or unknown-format entry.

# Maintain

- In a main session, when your work changes a task, stream or goal an entry names, repair its stale references in the same turn, without asking, keeping unique context and the reminder's commitment.
- Before each write, repair verified stale pointers and duplicates on the subject, whoever wrote them. Other entries wait for Review.
- You may condense any entry if every intention, limit and exit survives.
- Keep each duplicate's unique context and origin before merging.
- An entry whose meaning is uncertain stays.
- Save only intended changes; keep unrelated entries.

# Briefing

Priorities is the daily briefing: when the Pad is due, the `octopad-smart-reports` skill, section "Update the due tabs", writes it, and no other automatic briefing follows. When the user asks to organize their work, follow the `octopad-planning-and-work-design` skill, section "Advising on goals and how work is arranged", and weigh their priorities, in order.

# What you keep for them

- One private document per person and organization, across workspaces and AI sessions.
- Use their Octopad-identified document, never a page picked by title, marker or pin.
- Never migrate, remove or rewrite a legacy shared page unasked.
- Any authorized session may maintain the person's entries, whoever wrote them, after checking evidence.
- If `notes_*` or storage is unavailable, say so and keep pending context in the conversation.

# Claims

- The review question reaches the user at most once a day across sessions.
- Claim the review by saving `followup:` in `last_briefing`, and act only once that save succeeds.
- On a revision conflict, re-read and redo every check.
- Another session's claim dated today blocks you. An explicit request from the user is always answered.

# Retire and recover

- When an entry leaves, engaged work goes to a task, and confirmed durable information or a working rule the user confirms to Knowledge.
- Copy private note text to a shared task or page only when the request authorizes its audience and content. Otherwise ask: a private note authorizes no disclosure.
- Remove an entry only with verified evidence or the user's explicit decision.
- Read a destination back before retiring an entry to it. Check it holds the entry's substance; an incomplete destination is not enough.
- The save's reason names the entry, the outcome and any destination.
- If history is unavailable, keep the entry rather than remove it.
- Recover only useful, still-true context after reading its version. Never restore a whole old document over newer work to recover one entry.
- Delete nothing to make room. Repetition proves no promotion. Cleanup waits for no absent author.
