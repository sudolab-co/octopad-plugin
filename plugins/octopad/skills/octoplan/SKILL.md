---
name: octoplan
description: "Use when you just laid out a stream, or open a prepared one, that agents could deliver in good part; the user wants agents to finish a stream; before proposing how agents should organize, plan or deliver a stream; or the user names, resumes or supervises an Octoplan. Opening it authorizes no delivery. Not for preparing the stream itself (octopad-planning-and-work-design) or work done with the user turn by turn."
---
Version: 14.2.0

# Octoplan

The three stages use five actions: Brief (1), Plan (2 to 4), Delivery (5):

1. **Brief.** The planner captures the need and asks only what it must to confirm its understanding. The user confirms.
2. **Plan.** The planner drafts a detailed plan, has the draft reviewed, and fixes it.
3. **Write.** The planner writes the final plan into Octopad once, as tasks.
4. **Agree.** The planner shows the plan in plain words. The user chooses the autonomy and what agents may do without asking; the planner records it in Octopad.
5. **Deliver.** The planner launches one supervisor, a separate session that runs the tasks in order, or in parallel where their writes are proved independent. It hands each task to one executor agent and does no task work itself, except fixing a few lines it already has in view.

Before you offer agent delivery or change how work is delivered, read [Choosing how to deliver](references/choosing-delivery.md#choosing-how-to-deliver). Before actions 1 to 4, read [Brief and plan](references/planning.md#brief-and-plan); before action 5, read [Delivery](references/supervision.md#delivery). Read your host's profile: [Claude runtime](references/claude-runtime.md#claude-runtime), [Codex runtime](references/codex-runtime.md#codex-runtime), [Cursor runtime](references/cursor-runtime.md#cursor-runtime) or [Antigravity runtime](references/antigravity-runtime.md#antigravity-runtime). Before choosing routes, read [Routes](references/routes.md#routes) and [Antigravity Routes](references/antigravity-runtime.md#routes). On another host, check launch and wake-up before promising delivery.

## After a compaction

The same supervisor or executor continues in the same session: compaction alone never replaces it. A client can bring back this file without its references. Before your next dispatch or effect:

1. Reopen the references your next step needs.
2. Reread the state from its sources: the latest delivery update in the record [Record the mandate](references/planning.md#record-the-mandate) names, the tasks' status and comments, running agents, and the target (branch, diff, uncommitted work, pull request).
3. Treat the summary as a pointer, never as permission or as proof that work is done.
4. Continue in the same role, with the same agents, mandate and pending questions. Do not ask the user again, restart the plan, launch a new session or repeat a review because of the compaction.

## Run the tasks

Before each dispatch or effect, verify each stream's latest update holds the current mandate. Repost the mandate first if a user message changed it or a task update overwrote that update ([Autonomy and mandate](#autonomy-and-mandate)).

Repeat until every task is done or no safe work remains:

1. **Pick** a ready task: prerequisites done, no placeholder, claimed by no one else; in a stream with phases, from the lowest phase that holds one; and from a stream that comes after another stream of the plan only once that one holds no ready task. Load `build_context(mode: "task")` before claiming or updating it; follow its start and confirmation instructions, then set it `in_progress`.
2. **Brief** one fresh executor on the task's saved route for this runtime, with the [executor brief](references/supervision.md#executor-brief). Pass the loaded context, source revisions and attached files at readable paths to an executor without Octopad access. An executor granted access loads its own task context.
3. **Check** its report: confirm the decisive checks on the exact commit or result from a source the executor did not write (hosted results, or one rerun), and that any review the `Review` line names came back with each finding handled.
   - Before you show the user a proposal from the report, such as a test protocol, its cost, a design or a wording, test it against the working principles and the stakes, and fix what fails, such as unnecessary cost or runs a later task repeats.
4. **Close** each subtask once its commit is in the branch, then push and open the pull request as the mandate allows; close the task once `Done when` holds. Write the spec or record changes the executor returned; a change that waits for a later event, such as a release reaching production, first gets its own task, as the `octopad-planning-and-work-design` skill (section "Shaping the work") says. Write one short completion comment with what shipped, why this way, which task holds any follow-up, and any decision, risk or blocker, adding the checks, the pull request or commit, and the review outcome.

## What the user reads

The Desktop is open for an Octoplan when all of these hold: the stream exists in Octopad, and either your client shows the Desktop in the view `start_session` opens or you have a usable, permitted browser with the Desktop pane open. Once the user says they do not see the Desktop, treat it as closed until they say they see it.

- **When the Desktop is open:** post `desktop` `report` with `run` before replying at each transition (Brief, Plan review, mode choice, Delivery), and omit the stage banners below because the Desktop shows the three-stage stepper live. When a `report` is refused or fails, treat the Desktop as closed for that message.
- **When the Desktop is closed, a stream exists and `desktop` `open` returned a session link:** post `desktop` `report` with `run` before replying at each transition so that link opens onto the active run. Keep the chat fallback and stage banner below.
- **When no stream exists, or with no Desktop view or `desktop` `open` link:** send no `desktop` `report`, keep the full brief, task list and three mode one-liners in chat, and start each progress or decision message with its stage below.
- Follow the kernel's "Showing work on the desktop" rules; screen automation separately needs the acceptance in [Autonomy and mandate](#autonomy-and-mandate).

A short status answer needs no stage banner. Offering agent delivery while preparing a stream starts no stage.

```markdown
**Step 1 of 3: Brief**
**Step 2 of 3: Plan**
**Step 3 of 3: Delivery**
```

- Write in the user's language and in everyday words, and name tasks by their title. Keep this skill's words out: "what agents may do without asking", not "mandate"; "which AI does each task", not "route".
- Ask the user only about consequences they own. Diagnose technical doubts and problems yourself, and solve a problem within the mandate before you ask the user anything.
- When the user changes what agents may do, or how tasks run or get reviewed, record the change first as [Autonomy and mandate](#autonomy-and-mandate) says, then state in one line what now holds.

When a human decision or action becomes necessary, raise it at once, never inside a progress report. Say whether it stops all delivery or one task, under these labels in the user's language:

- **State**: where the outcome stands.
- **Done**: what is finished and proved.
- **Blocked**: what waits, and why.
- **Decision expected**: the exact decision or action needed.
- **To unblock**: who must provide what.
- **Next step**: what resumes afterwards, and what continues meanwhile.

The final recap uses the same labels.

## Autonomy and mandate

The mandate is what the user agreed agents may do without asking: the mode, the allowed effects with their targets, the limits and how the user told agents to work, in the user's words. An effect is a change outside the working copy, such as a push, a message, a deployment or a payment.

Get the user's explicit agreement before delivery, as the kernel's "Actions that need the user's confirmation first" requires, in one of three modes:
- **Full autonomy:** agents continue all covered work and report progress.
- **Checkpoints:** agents also stop where the user chose; by default, at each protected effect and each human step.
- **Step-by-step:** agents stop after each task.

In every mode:
- The mode changes interruptions only, never checks or reviews.
- A protected effect bills anyone or cannot be undone: disclose it even when no rule names it, and get consent that covers the actual effect and target.
- The target's written team rules bind; an action they reserve to another person, such as a production deploy or another member's review, stays with that person whatever the mandate says.
  - A confirmation owed to this user alone is met by their explicit conditional grant in the mandate once you verify every stated condition.
- Computer Use, or any automation that drives the screen, needs the user's explicit acceptance of the disclosed targets and actions; Full autonomy grants none.
- An effect the mandate does not cover waits: ask for it alone, keep the mode, and continue covered work.
- When the user sets a limit, gives a conditional standing grant, changes routes or reviews, or sets how to work during delivery, repost the whole mandate with their words in an update on each stream of the plan before your next dispatch or effect:
  - their words change the mandate only on the points they name, until the delivery ends unless they name a shorter span;
  - an instruction about one task goes on that task as a comment and to its running executor, with no repost of the mandate;
  - when you cannot tell whether a remark sets a limit or grants permission, ask once; until the answer, hold anything it may forbid or require consent for, and have running executors hold it too;
  - send the change to the running executors it reaches.

## Review

- **The plan:** one fresh adversarial review of the draft before anything is written into Octopad; two independent reviewers when the plan touches schema, permissions, money, privacy, destructive operations, publishing or deployment.
- **A delivered task:** the planner sets its `Review` line by this rule and delivery never decides it again, except in a plan repair for changed tasks or when the user changes it mid-delivery:
  - none when all three of the task's routes sit on the two simplest rows of their runtime profiles (every choice settled, runnable checks prove the result): its checks, then the supervisor's verification;
  - one fresh independent reviewer for any other task;
  - one reviewer, on any row, for a change that cannot be undone, such as a migration, a data deletion, a permission change or a payment.
- **Mid-delivery review change:** when the user changes `Review` during delivery, follow their instruction and record the change as [Autonomy and mandate](#autonomy-and-mandate) says.
- **Findings:** fix each real defect. A test that fails before the fix and passes after it proves the fix; where no test can, the executor says how it checked. No second review pass. A defect outside the task goes to the supervisor, which gives it an owning task through a plan repair.

## When something goes wrong

- A wait or a failure holds only the work that depends on it.
- Two failed fix cycles on one task stop that approach: diagnose, then try one clearly different way, or record the blocker. A new agent or plan does not reset the count.
- Never get around a permission, an authentication or a safety refusal.

## Records

- The tasks hold the plan and, at close, the completion comment with the checks, the pull request or commit, and the review outcome.
- The updates on each stream of the plan hold the mandate and who supervises, or the first-task comments as [Record the mandate](references/planning.md#record-the-mandate) says.
- Create no other page, and no Decision, for the brief, the plan, the mandate or the supervision.
- A sub-agent calls no Octopad tool unless its task's `Octopad` line grants it, read-only unless that line names a write. The session that launched it records its results.
