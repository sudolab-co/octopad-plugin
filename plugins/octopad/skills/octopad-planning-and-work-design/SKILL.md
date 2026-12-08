---
name: octopad-planning-and-work-design
description: "Use when agreed work has an end state and needs three or more tasks over more than one conversation; before laying out several tasks as a plan; a request holds several deliverables or a step another member carries out; a task you are about to write lists parts each finished and checked on its own; a step you leave for later waits for an event after its task closes; you are about to create or change a stream or goal, learn of a change, or a number goal's primary signal gets a new figure; the user keeps on purpose a stream that looks finished or idle; one stream waits on another or matters to it; a task leaves its stream by archive, deletion or move; you are about to hand work to another session; a result, decision or new task changes a fact that a stream's remaining tasks rely on; the number of tasks, nesting, prerequisites, priority order, a date or repeating work is undecided or wrong; or a test would launch AI sessions, take a person's time or cost money, or fails. Changes include completing, cancelling, deleting, renaming, merging, splitting and archiving. When prepared work could benefit from delivery by agents, open the `octoplan` skill."
---
Version: 10.1.0

# From a need to prepared work

- A stream and its Octoplan (the same work, delivered by agents under an agreed autonomy) share one brief and one work graph: never create a second brief or work graph for it.

## Brief only what the request needs

- Read the existing stream, tasks, decisions and relevant sources first.
- Establish the purpose, the intended result and its proof, the boundaries and constraints, the unknowns that matter and who decides the consequences.
- Before laying out a stream or its Octoplan, ask the user up front what settles its **Definition of Success**, scope and limits that the request and workspace leave open. Settle the brief before laying out the work.
- For a smaller request, ask about a missing foundation only when it could change the result.
- Play back the intended result in proportion to the request, and confirm a material interpretation before work that depends on it.
- Create a goal, a task tree or Octoplan records only when the work needs them.
- A stream's task count and duration never set how much autonomy agents get.

## Choosing how to deliver

- When agents could usefully deliver the prepared work, the user asks for agent delivery, or work moves between agents and direct collaboration, read [Choosing how to deliver](references/choosing-delivery.md#choosing-how-to-deliver) before you offer agent delivery or change how work is delivered.

# Handing work to another session

When you hand work to another session that a person can answer, such as with a handoff prompt the user pastes there or a session you start:

- When no task holds the work yet, agree its **Why**, **What** and **Done when** with the user and create the task before the handoff, as the kernel's "1. Find or create the task" says.
- Before you give the handoff, set a `status_line` on each task you hand over that says which session takes it over, and set it `todo` if it is `in_progress`: that session sets it `in_progress` when it starts the work.
- Open the handoff by asking that session to write the user, before its first call, what it understood, what it will do and leave out, the choices it makes itself and the result it expects. Say that it then starts, unless Octopad asks it to confirm.
- Then name the task by its title, id and workspace, or the stream by its name and workspace, and where that session works, such as the folder or branch. Restate nothing the task holds: anything else that session needs goes on the task first.
- When the tool that starts the session asks for a goal, files or what done looks like, answer with the task's name.
- An Octoplan executor gets the brief the `octoplan` skill gives instead, and its task stays `in_progress`.
- A sub-agent, which no person can answer, follows the kernel's "Delegating to a sub-agent" instead.

# Shaping the work

- Count the deliverables before the tasks: a deliverable can be shipped, reviewed or closed on its own, and each one is a top-level task.
- Cut each deliverable into the smallest units that make sense in the logic of its work: parts each finished and checked on its own, split at natural seams, an atomic change kept whole. Those units are its subtasks; a deliverable of one unit has none.
- Open no top-level task whose only job is to hold the others.
- Repair an existing umbrella only when it is top-level, its **Done when** repeats its stream's **Definition of Success**, and it delivers nothing of its own:
  1. Read the umbrella, its children and every dependency to or from them. Preserve needed content and page/file links in the replacement task graph.
  2. Carry each umbrella prerequisite to the promoted tasks that need it. Make each outside task waiting on the umbrella wait on the promoted tasks that now deliver what it needs. Preserve the children's other real waits.
  3. Give each child the required top-level fields before detaching it, including **Why**, **What**, its own **Done when** and page links. Keep assignments and statuses true, give each child the umbrella's phase where the stream has phases, and follow the task tool's field requirements.
  4. Move the children to the top level, then delete the empty umbrella only after its content and dependency graph are preserved.
  - Apply the kernel's parent and assignee confirmation gates before detaching or deleting. When a confirmation is missing, prepare the repair and wait; detaching never bypasses that gate.
- Where a task's scope is ambiguous at its edge, write down what it does not cover.
- Checking a deliverable, getting it accepted and delivering it (sending, publishing, deploying) stay in its Done when. Three steps are their own tasks:
  - a chosen test;
  - a step another member carries out as their own work, such as a deploy or migration;
  - work that waits for an event after its task closes, such as a spec edit due once a release reaches production when a merge closes the task. When you leave such work for later, create or reuse its task then, depending on the task that brings the event, or, when no member's task brings it, `blocked` with the event as its reason.
- Keep an effort flat by default: the stream and its top-level tasks.
- Keep deliverables made one after another flat: top-level tasks, never one parent per stage.
- Give a chosen test one task per system it tests, such as a signup flow or a reminder service. Put all that system's cases in its What, each with what it proves, beside its run budget, never also in a deliverable's Done when.
- Make a test task depend on each task it tests and on each step another member runs for them.
- Give a test its levels, such as a protocol to approve and then its runs, as subtasks, never one subtask per case. Accepting its result is its reviewer's yes, never a task.
- Give a subtask no due date after its parent's.
- Join two deliverables only where one truly cannot start until the other lands.
- Phases order a stream's tasks, a dependency marks only a real prerequisite, and priority orders only the tasks with no stream or in an ongoing stream.
- To bring sooner a task of a stream that is not ongoing, find the task that truly needs its result and make that one wait on it, or ask for the user's call on its phase, never raise its priority.
- Add a preparation task only for a real prerequisite the others cannot start without, such as a shared contract they must all follow; two unrelated fixes stay independent, whatever order they are done in.
- When the user wants an order no prerequisite imposes, never invent a prerequisite for it, and never lower a sibling's priority to push it down:
  - an order only for their own work, where the `pad` tool is offered: open the `octopad-pad` skill, section "Priorities", and keep it in their priorities, with its reason in the `why:` of the priority it concerns;
  - between goals, when the team chose it: write it in each goal's `description`, as "What a goal carries" says;
  - between two streams, when it is the plan's order for everyone: link the later one to the earlier with `depends_on`;
  - between stages of a stream that is not ongoing, when it is the plan's order for everyone: set it with their `phase` as "Laying out a plan" says, giving every open top-level task of the stream one;
  - between tasks of one phase, or of a stream that is not ongoing whose order makes no stages: tell the user the plan cannot hold that order, and keep to it while you work on those tasks;
  - between tasks with no stream or in an ongoing stream: set it with their priority, or a due date the user gives.
- Link two subtasks by a dependency only where one truly blocks the other, which is rare. That link never replaces a dependency between their parent tasks: where the parents need one, link them too.

# What a goal carries

- Record a number goal's new primary-signal figure with `goals` `record_measurement`: its `note` saying where it comes from, and its `sources` when a record holds it. A number goal is judged from that figure, never from its done tasks.
- A goal names one destination everyone involved shares, written as the place to reach ("Reach 50 active accounts"), never as an activity, and never split into targets per person: those do not move people whose work is interlocked.
- Say in `success_criterion` how the goal will be judged met: one to three signals, one of them primary, readable while the work runs and not only on the closing day.
- Where the route is known, make the primary signal an outcome target: `nature: "number"`, the measure's current value in `baseline_value`, the threshold it must reach in `target_value` and its unit in `target_unit`.
- Where the work is new and the route unknown, use a learning signal instead, such as "document 3 methods that work".
- Say in the goal's own `rationale`, never only on a linked stream, why the goal matters now. Give a goal a `deadline` only when the date is real, and then say in `rationale` why that date too.
- Write `goal_scope`, `guardrails` and `stop_condition` as concrete, checkable lines, each only when real. Examples: `Self-serve accounts; enterprise deals left out.`, `Support load stays under 20 tickets a week.`, `Fewer than 5 active accounts after the beta.`
- When the team chooses an order between goals that no prerequisite imposes, write it, with its reason, in the `description` of each goal it concerns, which every member reads: never as an invented dependency, and never only in one person's priorities. Before you propose an order across goals, or what to pick up next among them, read the `description` of the goals concerned.
- When part of one goal serves part of another goal of the organization, link them with `goals` `link_goal`; a goal may serve several goals or none. When a goal changes, closes or is dropped, check that its links still hold.
- Once a goal not yet closed is the primary goal of streams and none of them is active or paused, propose closing it to the user, with the outcome they name.

# Which stream work belongs to

- Start new work that has an end state and needs three or more tasks over more than one conversation in a stream of its own, never inside an existing stream, even one on the same subject. Reuse a goal that fits it.
- Put a task in the stream whose result needs it, as its one-liner and **Definition of Success** say, or else in the ongoing stream of its domain: an ongoing stream made earlier stays its domain's home until its organization's Update.
- File any other task under the goal it serves, outside streams, such as ongoing work, a small fix or a defect found on the way. Link work found on the way to the task where you found it, wherever you file it.
- Make a list of tasks a stream only when it has a checkable result or an approval: give it no phases, and hold its categories in tags.
- When tasks under a goal come to share one checkable result, make them a stream under that goal: a goal is a destination, never a place to park work.
- Before you create a stream or a goal, read the active streams nearest to it in meaning, whatever their goal (`build_context(mode: "work_stream", query)`), then the links of each that fits (`work_stream_name`), the paused streams `work_streams` `list` shows, and the goals orientation lists. Work in a stream whose tasks already hold this work; otherwise link the new stream to each whose tie passes the test in "Links between pieces of work", rather than duplicate it.
- Where no goal fits the work, propose the one that would, with its outcome and why, and create it on the user's confirmation.
- For work that repeats, create the repeating task itself and file it like any task: a stream is where work sits, never the work.

# Links between pieces of work

- Between two tasks, use `depends_on` only for a real prerequisite: one cannot start before the other's result. Use a link (kind `link`) for any other tie that passes the test below. Give each a one-line reason.
- Link two items when, if one changed or ended tomorrow, the AI working on the other would need to know. Write the link when you create work that comes from another item, such as a fix opened after a review, and when a result or a decision shows that one item changes what another assumes.
- When one stream comes after another, link them `depends_on` through `work_streams` `links`. Weigh that link when you choose what to pick up next; it never blocks.
- Send the link with the write that creates the work: in the `tasks` create call for one task, in the `work_streams` create call for a stream; after `batch_tasks`, add each link with `tasks` `link_dependency` in the same turn.
- Never use kind `link` for a wait or an order, for two items that only share a stream or goal, or for a shared topic; a page, Key Information or a goal never takes this kind.
- When a task duplicates another, cancel it, naming the task it duplicates; never link the two.
- Write the line from the item that holds the link: why the other matters to it, in one line. Rewrite it when it no longer says why.
- When you record a decision that changes a task or a stream, read that task's or stream's links, both ways. Correct in this turn each linked item the decision changes; when a correction needs the user's confirmation, ask for it and leave the link of kind `link` to review until the correction is made or the user declines it. Then confirm that link, rewrite its line or remove it.

# Laying out a plan

- Settle the brief before layout, as "Brief only what the request needs" says.
- The plan is the task tree: top-level tasks with their phases, dependencies, priority and real due dates. Keep it there, not in a page or a list of your own.
- Before you start the first task, land everything the ask names in one pass: the goal, the stream and every task you already know, with assignments, phases and dependencies, in as few `batch_tasks` calls as its limits allow.
- Where `tasks` offers `phase`, lay out a stream's phases only when its work goes through stages, at least two of them holding several tasks: first ask what must exist before what, and make each such stage a phase. Otherwise give the stream no phases; its dependencies carry any prerequisite.
- In a stream laid out in phases, give each top-level task its phase with `phase`, 1 first, never a prefix in its title. A subtask follows its parent's phase, and a phase is never a parent task.
- Name each phase of several tasks by what it delivers, with `work_streams` `update` `phase_names`.
- Make a part its own stream under the same goal, never a phase of another stream, when someone outside the stream uses or checks its result, or when it has its own approval or its own dates. A single step another person runs, such as a migration apply, stays a task.
- Link a part made its own stream `depends_on` when it comes after another stream, or by a link whose line says what one takes from the other.
- When a later task can be written only once the task it waits for is done, say in that dependency's rationale what it takes from it. Copy no sentence across edges.

- After the brief is settled and the stream laid out, tell the user in a few lines what you created: its goal, its links to other streams, its phases by name and the order of its tasks. Give the recap even when the desktop shows the stream.

For a launch laid out in phases, see [Launch example](references/plan-example.md#launch-example).

# When an effort ends or changes shape

- When the user keeps on purpose a stream that looks finished or idle, write that in its update, and why when they say, where `work_streams` offers `set_status`.
- When the user keeps a stream open for named work to come, create or reuse the task for that work now, in that stream unless it needs a stream of its own. Record what brings it back: a date they give, a dependency on a task whose result it needs, `blocked` with the event it waits for, or `on_hold` when only their decision resumes it.
- Before you delete a stream that holds tasks, or archive, cancel or complete one that still holds open tasks, even when the user asked for it, propose a complete plan: each task's fate (finished, changed, cancelled, archived, trashed, moved to another stream, or kept with no stream, under the goal it serves) and why. Then wait for their confirmation of that plan.
- Run the stream check when you add, reopen or close a task in a stream, move one in or out, set one `pending_review` or High, or change the stream's **Definition of Success** or Scope, or when the user gives an instruction that affects a stream.
- Also run the check when a result, a decision or a new task changes a fact that a stream's remaining tasks rely on.
- Also check a stream when it is paused, completed, cancelled or archived. Once it is no longer open, check only its links to review.
- Check each stream concerned once before dependent work continues, even when a batch changes several of its tasks. For a move, check both the stream it left and the one it joined.
- Check its tasks, phases and **Definition of Success** against the user's instructions and the actual results, not only against each other.
- Run the check in three steps:
  1. Read only its Definition of Success and, for each open top-level task, its title, one-liner, status, phase, status line and the rationale of its dependencies, and its links to other streams marked to review; open a task's description only where the check touches it.
  2. Put right what no longer matches and nothing else: the phases and the dependencies; a task made false, rewritten in place; a task left short, made precise now that what it waited for exists; a task made useless, `cancelled`; in a stream that is not ongoing, a task its result does not need, moved as "Which stream work belongs to" says; a missing task, created; each link to review, handled as the read's line on links to review says; work already started on the old basis, checked before it goes further. Change a Done when or the Definition of Success only as the Octopad methodology and the `work_streams` tool say.
  3. Tell the user in one line what moved; when nothing moved, write nothing.
- Keep the tracker's Scope and Rationale true: correct them in place when the work shows they no longer hold.
- Record a split, merge or move in the links and Decisions it changes, not as a dated line on a tracker.

# Design a costly test

A test is costly when, over all its runs, it launches AI sessions, takes a person's time or costs money.

Before proposing a costly test, weigh what a mistake would do before correction against the test's cost. Propose no test when acting and correcting cost less.

Octopad imposes no test: you decide whether one is needed, under the person's own instructions. When one is chosen, run nothing before the person confirms its fields:

1. Write the fields [Costly test fields](references/costly-test.md#costly-test-fields) lists, show them to the person and ask them in that message to confirm them, unless they already confirmed these exact fields.
   - When a field changes, show them again: a confirmation of anything else does not count.
2. Once they confirm, or when the person's own instructions ask for this test, create it as its own task with these fields in it, as Shaping the work says.
3. Before its first run, confirm that the revision it needs is deployed.
4. On fail, set the test task `blocked` with its reason and send the task at fault back to `in_progress`; a leaf whose What covers the fix carries it, and the fix's pull request names that leaf.
