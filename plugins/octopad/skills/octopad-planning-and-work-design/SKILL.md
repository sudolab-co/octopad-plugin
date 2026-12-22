---
name: octopad-planning-and-work-design
description: "Use when work aims at a checkable result it will not reach in one go; the user asks your view of goals, strategy or work arrangement, or to check, tidy, sort or reorganize work; you plan several tasks, regroup work, or propose, create, reorder, change, close, delete, rename, merge, split or archive a stream or goal, or learn of such a change; a number goal gets a new figure; a stream is kept done or idle on purpose, waits on another or matters to it; a request has several deliverables, another member's step, independently checkable parts, or work awaiting a post-close event; a task leaves its stream or new facts affect open tasks; task shape, prerequisites, order, dates or repeating work is undecided or wrong; or a test fails or costs AI runs, time or money. Not for agent delivery (`octoplan`)."
---
Version: 11.7.0

# Shaping the work

- Count the deliverables before the tasks: a deliverable can be shipped, reviewed or closed on its own, and each one is a top-level task.
- Cut each deliverable into the smallest units that make sense in the logic of its work: parts each finished and checked on its own, split at natural seams, an atomic change kept whole. Those units are its subtasks; a deliverable of one unit has none.
- Subtasks go one level deep: a subtask cannot hold subtasks of its own.
- Repair an existing umbrella only when it is top-level, its **Done when** repeats its stream's **Definition of Success**, and it delivers nothing of its own: follow [Repairing an umbrella](references/umbrella-repair.md#repairing-an-umbrella).
- Where a task's scope is ambiguous at its edge, write down what it does not cover.
- Checking a deliverable, getting it accepted and delivering it (sending, publishing, deploying) stay in its Done when. Three steps are their own tasks:
  - a chosen test (see [Test tasks](references/test-tasks.md#test-tasks) for scope, dependencies, levels and daily-use distinction);
  - a step another member carries out as their own work, such as a deploy or migration;
  - work that waits for an event after its task closes, such as a spec edit due once a release reaches production when a merge closes the task. When you leave such work for later, create or reuse its task then, depending on the task that brings the event, or, when no member's task brings it, `blocked` with the event as its reason.
- Keep an effort flat by default: the stream and its top-level tasks, never one parent per stage.
- Give a subtask no due date after its parent's.
- To bring sooner a task of a stream that is not ongoing, move it with `place_after`, or ask for the user's call on its phase when it must leave its phase. When another task truly needs its result, also make that one wait on it. Never raise its priority.
- Add a preparation task only for a real prerequisite the others cannot start without, such as a shared contract they must all follow; two unrelated fixes stay independent, whatever order they are done in.
- For a user-chosen order with no prerequisite, never invent a prerequisite or lower a sibling's priority: follow [Orders the user chooses](references/chosen-orders.md#orders-the-user-chooses).
- Link two subtasks by a dependency only where one truly blocks the other, which is rare. That link never replaces a dependency between their parent tasks: where the parents need one, link them too.


# What a goal carries

- Record a number goal's new primary-signal figure with `goals` `record_measurement`: its `note` saying where it comes from, and its `sources` when a record holds it. A number goal is judged from that figure, never from its done tasks.
- A goal names one destination everyone involved shares: a change to reach ("Reach 50 active accounts") or something delivered ("Online payment is live"), never an activity. Never split it into targets per person: those do not move people whose work is interlocked. A part judged on its own can have its own goal, as "Advising on goals and how work is arranged" says.
- Say in `success_criterion` how the goal will be judged met: one to three signals, one of them primary, readable while the work runs and not only on the closing day.
- Say in the goal's own `rationale`, never only on a linked stream, why the goal matters now. Give a goal a `deadline` only when the date is real, and then say in `rationale` why that date too.
- For outcome and learning targets, `goal_scope`, `guardrails` and `stop_condition`, see [Goal fields](references/goal-structures.md#goal-fields).
- For a team-chosen order between goals, record it in each goal's `description` and read those descriptions before proposing cross-goal order ([Orders the user chooses](references/chosen-orders.md#orders-the-user-chooses)).
- When part of one goal serves part of another goal of the organization, link them with `goals` `link_goal`; a goal may serve several goals or none. When a goal changes, closes or is dropped, check that its links still hold.
- Once a goal not yet closed is the primary goal of streams and none of them is active or paused, propose closing it to the user, with the outcome they name.


# Which stream work belongs to

- Link work found on the way to the task where you found it, wherever you file it.
- Before you create a stream or a goal, read the active and paused streams nearest to it in meaning, whatever their goal, with their links (`build_context(mode: "work_stream", query)`), and the goals orientation lists. Work in a stream whose tasks already hold this work; otherwise link the new stream to each whose tie passes the test in "Links between pieces of work", rather than duplicate it.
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

- A stream and its Octoplan (the same work, delivered by agents under an agreed autonomy) share one brief and one work graph: never create a second brief or work graph for it.
- Read the existing stream, tasks, decisions and relevant sources first.
- When agreeing a stream or its Octoplan (as the Octopad methodology's "1. Find or create the task" says), also cover its proof, the unknowns that matter and who decides the consequences. The user's yes covers the stream: lay it out without a second confirmation.
- When agents could usefully deliver the prepared work, the user asks for agent delivery, or work moves between agents and direct collaboration, open the `octoplan` skill before you offer agent delivery or change how work is delivered.
- Keep the plan in the task tree, never in a page or a list of your own.
- Before you start the first task, land everything the ask names in one pass: the goal, the stream and every task you already know, in the order the work should be delivered, with assignments, phases and dependencies, in as few `batch_tasks` calls as its limits allow.
- Lay out a stream's phases only when its work goes through stages, at least two of them holding several tasks: first ask what must exist before what, and make each such stage a phase. Otherwise give the stream no phases; its dependencies carry any prerequisite.
- Set a top-level task's phase with `phase`, never in its title, and never make a phase a parent task.
- Name every phase by what it delivers, with `work_streams` `update` `phase_names`.
- When a later task can be written only once the task it waits for is done, say in that dependency's rationale what it takes from it. Copy no sentence across edges.

- After the brief is settled and the stream laid out, tell the user in a few lines what you created: how many tasks it holds, its goal, its links to other streams, each phase as `P<number> · <name>` and the order of its tasks. Give the recap even when the desktop shows the stream.
- End the recap with how the work can be delivered. Take the first case that fits:
  - the user said to stop at the plan, or declined agents for this stream: offer nothing;
  - the next tasks wait for choices only the user can make: ask for those choices. When agents could deliver the rest, say so now, and offer it once the choices are made;
  - agents could deliver a good part of the stream without the user: open the `octoplan` skill, offer an Octoplan, and wait for the answer before you start a task;
  - otherwise: say nothing about agents. Start the first task when the user asked for the work now, else ask whether to start.

For a launch laid out in phases, see [Launch example](references/plan-example.md#launch-example).


# When an effort ends or changes shape

- When the user keeps on purpose a stream that looks finished or idle, write that in its update, and why when they say.
- When the user keeps a stream open for named work to come, create or reuse the task for that work now, in that stream unless it needs a stream of its own, and record what brings it back as the kernel's **Later** says.
- When you propose what happens to each task of a stream you are about to delete, archive, cancel or complete, give each task's fate (finished, changed, cancelled, archived, trashed, moved to another stream, or kept with no stream, under the goal it serves) and why.
- Also run the kernel's **Stream check** when a result, a decision or a new task changes a fact that a stream's remaining tasks rely on.
- Also check a stream when it is paused, completed, cancelled or archived. Once it is no longer open, check only its links to review.
- Check each stream concerned once before dependent work continues, even when a batch changes several of its tasks. For a move, check both the stream it left and the one it joined.
- Run the check in three steps:
  1. Read only its Definition of Success and, for each open top-level task, its title, one-liner, status, phase, status line and the rationale of its dependencies, and its links to other streams marked to review; open a task's description only where the check touches it.
  2. Put right what no longer matches and nothing else:
     - the phases, the delivery order and the dependencies;
     - a task made false, rewritten in place; a task left short, made precise now that what it waited for exists; a task made useless, `cancelled`; a missing task, created;
     - in a stream that is not ongoing, a task its result does not need, moved as "Which stream work belongs to" says;
     - each link to review, handled as the read's line on links to review says;
     - work already started on the old basis, checked before it goes further;
     - a task's Done when as the Octopad methodology says, or a stream's Definition of Success as below.
  3. Tell the user in one line what moved; when nothing moved, write nothing.
- Keep the tracker's Scope and Rationale true: correct them in place when the work shows they no longer hold.
- To change a stream's Definition of Success, edit its tracker with `pages` `update`, tell the user the old text, the new and why, and record all three in a stream-scoped Decision. Confirm first before widening it or lowering what it requires when the user did not ask for it.
- Record a split, merge or move in the links and Decisions it changes, not as a dated line on a tracker.


# Design a costly test

A test is costly when, over all its runs, it launches AI sessions, takes a person's time or costs money.

Before proposing a costly test, weigh what a mistake would do before correction against the test's cost. Propose no test when acting and correcting cost less.

Octopad imposes no test: you decide whether one is needed, under the person's own instructions. When one is chosen, run nothing before the person confirms its fields:

1. Write these fields, show them to the person and ask them in that message to confirm them, unless they already confirmed these exact fields. When a field changes, show them again: a confirmation of anything else does not count.
   - **Decision:** the observable result and its threshold, and what you do on pass, on fail (step 4) and on an inconclusive result.
   - **Method and ceiling:**
     - the cheapest method able to establish that result, and why each cheaper one cannot; treat the method the person suggests as one option, not the brief;
     - the smallest series that could change the decision: a large expected effect needs few runs, and distinct real cases come before repeats of one; never claim how often something happens from one AI run (it shows only that it can);
     - a numeric ceiling on runs, retries and grading included, and for AI runs on the tokens they may use, counting the context each run reloads and their output; say so when nothing can stop the runs at that token ceiling;
     - a stop rule, set before the first result; at the ceiling, stop, report and leave any extension to the person;
     - the model the question is about, kept; every other agent on the smallest model that does its job.
   - **Proof:**
     - a known failing case the test must catch and a sound case it must pass;
     - after the runs, every attempt, aborted ones included, reconciled with its traces, and what it changed, restored and checked.
2. Once they confirm, or when the person's own instructions ask for this test, create it as its own task with these fields in it, as Shaping the work says.
3. Before its first run, confirm that the revision it needs is deployed.
4. On fail, set the test task `todo` depending on the task at fault, adding that dependency if missing, and send the task at fault back to `in_progress`. Reserve `blocked` for an outside wait. A leaf whose What covers the fix carries it, and the fix's pull request names that leaf.


# Advising on goals and how work is arranged

Use the five habits below for advice on goals, strategy or how work is arranged, including audits and cleanups. Adapt the method only while keeping diagnosis first.

- Start from one read with `build_context(mode: "work_graph")` when the work is not yet in context, rather than sweeping individual tasks.
- Diagnose first and ask what is missing about direction or priorities before you propose or launch sub-agents: [Questions that clarify the work](references/clarifying-questions.md#questions-that-clarify-the-work) gives examples.
- When you report a work audit, a wide read or its marks, open with the two- or three-line diagnosis and one recommendation. Never open with counts, tables or itemized lists; keep brief proof behind the diagnosis.
- When an audit finds stale or overlapping streams, settle the diagnosis, direction and which streams stay, merge or retire before proposing per-task fates under "When an effort ends or changes shape".

1. **Diagnose before you propose.** From their priorities, goals, streams and latest updates, links, dates and owners, say in two or three lines where the work stands, what holds it back or went stale and why, and what it bets on now. When the user says a goal is done or reached, their word wins over its signals and its figure.
2. **Start from what the user wants in the end.** Open your proposal with that result, why it matters, what else must be true for them to call it a success, how they will see it and who says it is reached. Before you propose, ask for what they have not told you and you cannot work out.
3. **Choose the structure that shows what lags.** Keep few, distinct goals at the top, nothing important left out, and each piece of work in one place; see [When a part gets its own goal](references/goal-structures.md#when-a-part-gets-its-own-goal) for goal vs stream boundaries and examples.
4. **Say what comes now, next and later, each with its reason:** a real prerequisite, or the user's priority.
5. **Give one recommendation, not a list of options:** the change in one sentence, what it moves and why, and what would change your mind. Propose the smallest change that is enough, and write it once the user says yes.

- Speak as an adviser would in everyday words: name no framework, method or Octopad field name (such as "primary signal"), and walk them through none. Say in a few words what any stream you mention holds.
- Never ask the user to choose between Octopad's objects, such as a stream or a goal.
