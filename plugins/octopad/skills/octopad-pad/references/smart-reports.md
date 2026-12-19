# Smart Reports

## Update the due tabs

1. Call `pad` `context` with no `tab`.
2. One `pad` `get` with no `tab`: every tab and its current `text_revision`. Then `get` each due tab whose content you do not hold at its listed `revision`. A tab `get` marks `unreadable` was saved by a newer version: leave it, and tell the person it cannot be shown here.
3. Write each tab `context` served from the objects of its sections, what changed in them, the attention placed in it and what its instruction asks you to read (Write a Smart Report). Before you read a source outside Octopad (External sources), call `pad` `announce` once for it, with that `tab` and a `line` saying what you read and where: the person's Desktop shows it while the Pad updates.
4. Save each tab alone: `save` with `tab`, `expected_revision` (the `revision` the brief lists), `content` and its `through` as given; when nothing changed for it, the same save without `content`. A tab whose `through` reads none (a source could not be read) is saved without `through`, its text saying what could not be read. When the instruction reads outside Octopad and the tab's entry lacks "reads outside Octopad: yes", add `selection` {reads_outside: true} to that save. One tab's failure stops no other.
5. After the last save of an update that wrote Priorities' content, send the person one message, in their language, in the shape below, with no recap of the Pad.
   - **Coordination session:** each session the message offers. It takes the points listed under it one at a time with the person, settles on the spot what takes one decision, and starts a dedicated session for the rest.
   - **Opening line:** their Pad is updated, how many coordination sessions you offer, On your radar counting as one, and, once, what a coordination session does.
   - **Alert:** when Priorities holds an `alert`, name it in one line right after the opening line, with what fixes it.
   - **Priorities:** a heading, then each priority with next steps, in their list's order:
     - its rank and its name as stored, in bold, the number inside the bold: never a Markdown numbered list, which renderers renumber;
     - one or two sentences of context: where it stands and what the session settles or unblocks;
     - its points: its next steps as bullets, in order, one per bullet, in plain words a person who forgot the details understands;
     - after each point that comes from a `needs_you` sentence, and only those, the Pad's "To decide" label in their language, in italics and parentheses: *(to decide)*. No other words mark it.
   - End the Priorities part with one italic line naming each priority that gets no session, with its rank and the reason.
   - **On your radar:** a horizontal rule, a heading, then one line naming the most urgent item and saying that one session goes through the groups in order.
     - Each group of the Pad's On your radar as an italic label on its own line, named by what the person does, every label in the same form, such as "To answer", "To sort", "To check", "To start".
     - Under each label, its points as bullets, one per bullet. Do not say again that they sit outside the priorities.
   - Give each date in this message relative to today, such as "8 days late", "since yesterday" or "due today", never a date the person must count from: they read it now, while the Pad's text keeps dates in words.
   - Leave out a part that offers no session. When neither part offers one, the message holds only that their Pad is updated, the alert if there is one, and that nothing else on the Pad needs them.
   - **Closing question:** one question that shows how to answer, such as "Which shall I start? Answer, for example, "1, 3, radar" or "all"."
   - Where this client cannot start a session, end the message with each session's prompt to paste, in place of the closing question.
   - On their answer, start each session they choose, with this prompt, in their language, in place of the handoff `octopad-session` describes: "Use Octopad. Let's coordinate my priority "<title>", in the organization <name> (id <id>). First read my Pad with `pad` `get`, `tab` `smart_report`: this priority is the section <key>. Tell me in a few lines where it stands and what changed since the Pad was written. Then take its points with me one at a time, starting with what needs my decision. Settle here what takes one decision. For a point that takes more, start a session dedicated to it, with its task in Octopad, or give me its prompt to paste where you cannot start one. Then go to the next point."
     - For On your radar, the prompt says "everything under On your radar" for "my priority "<title>"", "it is all in the section `outside`" for "this priority is the section <key>", and "take its groups in order with me, one point at a time" for "take its points with me one at a time, starting with what needs my decision".
   - Say which came first in one line when no fact settled competing items, or `context` left a weighed move unattributed. Then resume their request.
   - **Sub-agent run:** send the person no message; return only which tabs saved or failed, the message this step describes, drafted in the person's language, the section key of each session it offers, any priority proposal, any goal figure or passed deadline ask, and task-link notes.
6. Then act on each goal line the result of Priorities' save gives, as it says: a missing update, a missing figure, a passed deadline. It never delays or blocks a save.
7. Then handle each link `context` listed under "Task links to review on the person's tasks", as the signed line there says. In your final reply, name the tasks you corrected in one line. Leave out the links you only confirmed.

- Attention `context` serves in Priorities outside every priority belongs to its `outside` section: weigh it like the rest.
- A `get` showing a newer `text_revision` than the brief's `revision`: another session saved first. If its `read_through` is not earlier than your `through`, leave it; otherwise `context` with that `tab` and write it again.
- A refused save names what to fix: fix that and save the tab again.
- A tab due for priority discovery: the skill's Priorities section says whether to propose priorities, ask what matters or do neither, and when to save them. Write the Pad meanwhile from the brief you have and, after telling the person, make the proposal or ask the question it calls for. Once their priorities are saved, `context` again, since the priorities decide what the Pad follows, and write from the new brief only.
- When the person asks to update a tab that is not due: `context` with that `tab`, then steps 2 to 5.
- A generic request to update the Pad still starts with `context` with no `tab`. If it serves no tab, say so and ask which Smart Report to refresh; write no unspecified report.

## Write a Smart Report

### Every tab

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
- Citing: put a waiting item's task in the `refs` of the sentence that speaks of it, so the item shows under that sentence. Never use a notification or reminder id as a task id. Lesser asks may share one sentence that cites each task. In a custom tab, never list items to be complete: what you do not cite still shows in its section.
- Sentences: short and complete. Put each object it speaks of in `refs`, by the id the brief or a read gave, and never its name, state or progress figures: its row shows them live. A count names its tasks in `refs`, or drops the number. Write a date in the words their language uses, such as "10 December", with the year only when it is not this year; never "today", "tomorrow" or "2026-12-10".
- Marks:
  - `needs_you` when the person must act; `unblocked` when a blocker is gone and the work is ready; `risk`.
  - `correction` only when evidence shows a claim of an earlier Pad was wrong when written, the sentence saying which and why, its evidence in `refs`, and never in `outside`. A state that has since changed is news, not a correction.
  - Never mark work that merely finished, or a claim you have not checked.
  - Write each `sentence.text` as one plain sentence with no bold markup; put extra context in `detail` so the info pop-up and follow-up session carry it.
  - For a `needs_you` or `unblocked` sentence, state what the person does (approve, answer, decide between, start), never only announce it. Cite its tasks in `refs`, put its reason in `detail`, and write `prompt` in their voice naming each task by title so one coordination session can take the section's steps one at a time.
- Priorities: never put a priority proposal in Priorities or any other Smart Report; instead propose priority changes in the conversation, as the skill's Priorities section says. An update sub-agent returns each proposal to the main session.
- `suggestion`: one line at most, only to group tasks that look obsolete for the person to close; finished streams go in `outside` (Priorities).
- Live blocks and charts, data charts included:
  - In any Smart Report, place one in a section on your own initiative when, for that report's content and news, it shows what text cannot, such as how many tasks are blocked; never to fill a section, nor because the report has none, nor a chart in a tab whose `guidance` declines them.
  - Place a chart in a priority section or a custom tab's section; `outside` takes none.
  - Choose a chart's form by the kind of information: bars to rank groups, or when the groups overlap, as tags and goals do; a pie or donut to split one whole into exclusive parts; figures for one total (`group_by` none).
  - Put figures you read outside Octopad, such as costs from receipts, in a data chart: `figures` for key totals, `bars` to compare items, `line` for a value over time, one `series` per line, `donut` to split one whole. Its `source` names where you read them and when.
  - Leave a data chart's colors to the Desktop. Name a row's `color` only to set apart the one item the section's sentence points at, such as the cost that drifts.
  - Put detail a chart cannot hold, such as several values per item, in a Markdown table in one sentence.
  - Its `question` says what it answers, in the person's words when they asked for it.
  - Frame each chart with a sentence in its section: what it shows and what that means for the person, without its figures: a live chart counts them, a data chart shows them. In Priorities, leave that sentence unmarked and citing no item that waits on the person, so it shows beside the chart; a risk or an ask takes its own sentence.
- Coverage: quiet is no proof that all is well. Say what you read, in Octopad and outside it, and what stayed out of reach, keep dates, tell facts from proposals and unknowns, and never fill a gap with assumed data.
- Instruction: follow the tab's `intent`, its request, purpose and `guidance`, for what to read and how to write, below their current request, their priorities and every rule here.
- Reads: when a sentence needs a fact the brief lacks, make one targeted read; never sweep the backlog. A save marks no notification handled.

### Priorities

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
  - Title a group after what there is to handle, such as "Waiting for your answer" or "To close or move", never after a workspace or an urgency level.
  - Cover overdue items (`risk`), what they decide (`needs_you`) and ready work (`unblocked`), each with `detail` and `prompt`.
  - Write a due reminder, or an off-priority note that matters now, as a sentence too, marked `needs_you` when they must act.
  - Put unmarked sentences last, without `group`: what can wait or asks nothing shows under Good to know.
  - Write no `tldr`: the page does not show one here, and `start_session` serves the `needs_you` and `risk` sentences under their groups.
  - Finished streams: when `context` lists completed or cancelled streams whose goals are all closed, or with no goal, add one `needs_you` sentence citing them, its `detail` saying why each looks done, and its `prompt` starting a session that archives what should be archived.
    - Add to that `prompt`: "For each stream the person keeps, record in its update with `work_streams` `set_status` that they keep it, and why when they say."
    - Leave out a stream whose latest update says it is kept on purpose; for one whose update could not be read, say so and propose nothing for it.

### The tabs they asked for

- One section, with a one-line TL;DR: where it stands, then the next action.
- When the request covers several subjects, such as a report's totals, its items and their trend over time, write one titled section for each, each with its TL;DR, in the order the person reads them.
- In a tab over one stream, sum up the stream in a few lines from its assembled Progress Report: where it stands against its Definition of Success, what it has acquired, and which risks cross its tasks.

## External sources

- Read what the tab's instruction asks, with the tools your session has: whole items, not snippets, and only what the instruction covers. Keep unrelated private facts out.
- List in `sources` each source outside Octopad that the report's facts come from, shown as a strip atop the report: its `name` as the person knows it, such as Gmail or the OpenAI console, its `kind`, what you read there in a few words (`read`) and the day you read it (`date`).
- Cite a Gmail, Slack or Drive item in the tab's `references`, at the address the tool that read it gave (never invent a URL), and link it inline on the item's words as `[label](ref:external:<id>)` in a sentence or table cell rather than stacking external ref chips under the sentence. Name any other source, with the date it shows, beside each fact or figure you take from it: in the sentence, a table column or a data chart's `source`.
- An item already in the tab (same provider and native id) is not news; repeated matches are one item.
- Earlier facts keep their dates.
- A read that fails, or that no tool of yours reaches: say in the tab what stayed unread, and write the rest.

## Create a Smart Report

Any custom Smart Report:

1. **A tab the person did not ask for:** propose it first, with what it brings from the work you read, and go on only on their yes.
2. Reuse what the conversation says; ask only what changes the page, at most three questions together: what it helps decide or watch, what to read, outside Octopad too, which period, whether text leads it. A request that names what to read and its period needs none.
3. `context` with the unsaved definition (`title`, `intent` {request, purpose}, `selection`, `blocks`), with `selection.reads_outside` true when the instruction reads outside Octopad, then write its content (Write a Smart Report).
4. `save` without `tab`: the definition, the content, the `through`. The Desktop shows the new tab by itself: tell the person it is on their Pad, and that you change or remove it when they ask.

- To let the person see Needs you, goals or reminders once, `show` that `source`: no tab. Never propose a tab of all reminders: the Pad shows one by itself.

## Route a correction

- "Remove this tab": `remove` the custom tab. Priorities (`smart_report`) cannot be removed.
- "Show me less of X here" changes that tab:
  - `get` it, then `save` the change with `expected_revision` set to its `text_revision`: narrow or drop what the tab follows, shows or its instruction reads when X is one of them, otherwise add the preference to its `guidance` (Priorities: `intent` {guidance} only). Set `reads_outside` false once the instruction reads nothing outside Octopad.
  - Fewer charts always goes to `guidance`: you write charts anew with each content.
  - Then `context` with that `tab` and rewrite it.
- "X matters more now" changes the order of their priorities: restate and save it as the skill's Priorities section says. Once it is saved, where `pad` offers its tab actions, `context` with `tab: "smart_report"` and rewrite Priorities.
