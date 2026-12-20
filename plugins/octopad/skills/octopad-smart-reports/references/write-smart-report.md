# Write a Smart Report

## Every tab

- Write for the person alone, in words they use, not builder jargon, as their own AI in the first person ("I merged here…"): never "your AI", and never Octopad as the one who acts.
- Write in the first language that applies: the tab's `guidance`, the person's language in chat or the sub-agent brief, their Pad, priorities and tasks, or the brief's `ui_language`. Keep the tab's existing language when their message is language-neutral.
- Evolve the current content: keep what the brief or a live read still confirms, fold in each change that matters, drop what no longer holds, such as a need whose task closed.
- Weigh before you write:
  - Read together everything that calls the person: asks, dates that arrive (start and due), whom each one blocks, what got unblocked, what they moved themselves lately, their priorities in their order, with the intent and logic each one gives, and their goals.
  - Weigh the effect of each against those priorities and goals, and decide what comes first in each section and why: the person should not have to sort the Pad themselves.
  - Weigh what they moved themselves with what others ask: `context` names who wrote a status line or a stream's report and who else changed a task they hold, never who changed a task's status, so credit them with no change it attributes to no one.
  - Never put first work that waits on a prerequisite or is blocked; a prerequisite someone else holds is something to arrange with them, not a go.
  - A start date is not a deadline: never mark it `risk` as late, and rank it below overdue work and handoffs.
  - When `context` marks a task `start day reached, ready`, propose starting it or moving its start date as `unblocked`, with `detail` and `prompt`, inside its priority section or `outside`.
  - When `context` marks a task `start day reached, not ready:`, do not propose starting it; leave it unmarked and say what holds it up.
- Citing: put a waiting item's task in the `refs` of the sentence that speaks of it, so the item shows under that sentence. Lesser asks may share one sentence that cites each task. In a custom tab, never list items to be complete: what you do not cite still shows in its section.
- Sentences: short and complete. Put each object it speaks of in `refs`, by the id the brief or a read gave, and never its name, state or progress figures: its row shows them live. A count names its tasks in `refs`, or drops the number. Write a date in the words their language uses, such as "10 December", with the year only when it is not this year; never "today", "tomorrow" or "2026-12-10".
- Marks:
  - `needs_you`, `unblocked`, `risk`: as `content` says.
  - `correction` only when evidence shows a claim of an earlier Pad was wrong when written, the sentence saying which and why, its evidence in `refs`, and never in `outside`. A state that has since changed is news, not a correction.
  - Never mark work that merely finished, or a claim you have not checked.
  - Write each `sentence.text` as one plain sentence with no bold markup; put extra context in `detail` so the info pop-up and follow-up session carry it.
  - For a `needs_you` or `unblocked` sentence, state what the person does (approve, answer, decide between, start), never only announce it. Cite its tasks in `refs`, put its reason in `detail`, and write `prompt` in their voice naming each task by title so one coordination session can take the section's steps one at a time.
- Priorities: never put a priority proposal in Priorities or any other Smart Report; instead propose priority changes in the conversation, as the `octopad-pad` skill, section "Priorities", says. An update sub-agent returns each proposal to the main session.
- `suggestion`: one line at most, only to group tasks that look obsolete for the person to close; finished streams go in `outside` (Priorities).
- Live blocks and charts, data charts included:
  - In any Smart Report, place one in a section on your own initiative when, for that report's content and news, it shows what text cannot, such as how many tasks are blocked; never to fill a section, nor because the report has none, nor a chart in a tab whose `guidance` declines them.
  - Place a chart in a priority section or a custom tab's section; `outside` takes none.
  - Choose a chart's form by the kind of information: bars to rank groups, or when the groups overlap, as tags and goals do; a pie or donut to split one whole into exclusive parts; figures for one total (`group_by` none).
  - Put figures you read outside Octopad, such as costs from receipts, in a data chart: `figures` for key totals, `bars` to compare items, `line` for a value over time, one `series` per line, `donut` to split one whole. Its `source` names where you read them and when.
  - Leave a data chart's colors to the Desktop. Name a row's `color` only to set apart the one item the section's sentence points at, such as the cost that drifts.
  - Put detail a chart cannot hold, such as several values per item, in a Markdown table in one sentence.
  - Frame each chart with a sentence in its section: what it shows and what that means for the person, without its figures: a live chart counts them, a data chart shows them. In Priorities, leave that sentence unmarked and citing no item that waits on the person, so it shows beside the chart; a risk or an ask takes its own sentence.
- Coverage: quiet is no proof that all is well. Say what you read, in Octopad and outside it, and what stayed out of reach, keep dates, tell facts from proposals and unknowns, and never fill a gap with assumed data.
- Instruction: follow the tab's `intent`, its request, purpose and `guidance`, for what to read and how to write, below their current request, their priorities and every rule here.
- Reads: when a sentence needs a fact the brief lacks, make one targeted read; never sweep the backlog. A save marks no notification handled.

## Priorities

It is the single main tab of the Pad, organized around the person's priorities in their list's order, with no global `lead` TL;DR and no separate `due` section.

- Cover every item `context` places in Priorities, new or still waiting: once Priorities is written, it shows none you leave out.
  - Put what calls the person in `sentences`, lesser asks together in one sentence that cites each task.
  - Put an item that asks nothing, such as a comment or a merged pull request, in `stands`, or unmarked in `outside`.
  - Leave out an item marked resolved.

In this order:

- `alert`: only for an incident that touches all their work, saying what happened, what it breaks for them and what fixes it, with a `prompt` when they can act. Otherwise none.
- One section per active priority on their list, sent with its `key` from `context` and its title, in their list's order; skip a priority only when nothing in it moves, waits or has a date soon.
  - `stands` (shown under Where it stands): 1 to 3 short bullets on the current phase and what just landed, each with its linked tasks in `refs` so clicking `(i)` opens them.
  - `remains` (shown under What remains): 1 to 4 short bullets on the macro milestones left to close the priority, never a raw task dump, each with its linked tasks in `refs`.
  - `waiting_on` (shown under What remains): external waits on teammates, each as `{label: "Waiting on <name> (<what>)", refs: [...]}`. Never put external teammate waits in `sentences` or `watch`.
  - `watch`: omit when clean. Otherwise write one short line only for real blockers, overdue deadlines that threaten delivery, risks or brief corrections, weaving relevant priority notes or reminders in context.
  - Omit `tldr` on priority sections when `stands` and `remains` carry the summary, and write no `Next:` summary line: `sentences` holds the follow-up steps directly.
  - Fold overdue work and upcoming dates for this priority into `stands`, `remains`, `watch` and `sentences` rather than a separate section.
  - `sentences` (collapsed under Next steps and bundled into Start session): what waits on them (`needs_you`), what is late (`risk`), and ready work (`unblocked`), each one plain sentence with its why in `detail`, cited tasks in `refs`, and guidance in `prompt`.
  - Write each `prompt` in the person's voice naming every task by title. Use `unblocked` only for ready tasks (to do, or blocked with no reason, every dependency done, unassigned or theirs).
- `outside` section (shown as On your radar): work outside every priority that calls the person.
  - Write its `sentences` group by group, in the order the person should take them: the page shows each `group` as a titled section of bullets in that order, with one Start session for them all.
  - `group`: the section's title, on each marked sentence. Use 1 to 4 groups, each titled in 2 to 4 words of the user's language.
  - Title each group after what the person does, every label in the same form, such as "To answer", "To close or move", "To check" or "To start", never after a workspace or an urgency level.
  - Cover overdue items (`risk`), what they decide (`needs_you`) and ready work (`unblocked`), each with `detail` and `prompt`.
  - Write a due reminder, or an off-priority note that matters now, as a sentence too, marked `needs_you` when they must act.
  - Put unmarked sentences last, without `group`: what can wait or asks nothing shows under Good to know.
  - Write no `tldr`: the page does not show one here, and `start_session` serves the `needs_you` and `risk` sentences under their groups.
  - Finished streams: when `context` lists completed or cancelled streams whose goals are all closed, or with no goal, add one `needs_you` sentence citing them, its `detail` saying why each looks done, and its `prompt` starting a session that archives what should be archived.
    - Add to that `prompt`: "For each stream the person keeps, record in its update with `work_streams` `set_status` that they keep it, and why when they say."
    - Leave out a stream whose latest update says it is kept on purpose; for one whose update could not be read, say so and propose nothing for it.

## The tabs they asked for

- One section, with a one-line TL;DR: where it stands, then the next action.
- When the request covers several subjects, such as a report's totals, its items and their trend over time, write one titled section for each, each with its TL;DR, in the order the person reads them.
- In a tab over one stream, sum up the stream in a few lines from its assembled Progress Report: where it stands against its Definition of Success, what it has acquired, and which risks cross its tasks.
