# Delivery

## Start or resume

1. Read [Record the mandate](planning.md#record-the-mandate), then the latest update, the tasks' status and comments, and the target. Where stream updates are unavailable, read and post this delivery's updates as comments on the plan's first task.
2. If the latest update says another supervisor runs this delivery, or tasks this session did not start are in progress, ask the user before you take over.
3. One supervisor runs the whole plan, even across several streams. Before dispatch, post on each stream with `work_streams` `set_status` one update: first that you now supervise the plan, then your session and runtime, then the mandate. When unavailable, post the same supervisor claim, date, session, runtime and mandate as a comment on the plan's first task ([Record the mandate](planning.md#record-the-mandate)).
4. Do what your runtime profile asks of a starting supervisor.

Under the Step 3 banner, give one progress line in everyday words, counted from the tasks' status in Octopad: `Progress: 2 of 9 tasks done, 1 in progress, 6 waiting · waiting for your review of the pricing page`.

## Run the tasks

Repeat until every task is done or no safe work remains:

1. **Pick** a ready task: prerequisites done, no placeholder, claimed by no one else; in a stream with phases, from the lowest phase that holds one; and from a stream that comes after another stream of the plan only once that one holds no ready task. Load `build_context(mode: "task")` before claiming or updating it; follow its start and confirmation instructions, then set it `in_progress`.
2. **Brief** one fresh executor on the task's saved route for this runtime, with the [executor brief](#executor-brief). Pass the loaded context, source revisions and attached files at readable paths to an executor without Octopad access. An executor granted access loads its own task context.
3. **Check** its report: confirm the decisive checks on the exact commit or result from a source the executor did not write (hosted results, or one rerun), and that any review the `Review` line names came back with each finding handled.
   - Before you show the user a proposal from the report, such as a test protocol, its cost, a design or a wording, test it against the working principles, Efficient first, and correct what fails, such as runs a later task repeats.
4. **Close** each subtask once its commit is in the branch, then push and open the pull request as the mandate allows; close the task once `Done when` holds. Write the spec or record changes the executor returned; a change that waits for a later event, such as a release reaching production, first gets its own task, as the `octopad-planning-and-work-design` skill (section "Shaping the work") says. Add one short comment: the checks, the pull request or commit, the review outcome, any decision taken.

- When a defect or finding can recur in other open tasks, add the rule and the failing case to their briefs before dispatch, and send it to the running executors it reaches. When the plan lacks the rule itself, first [fix the plan](#fix-the-plan) for all affected tasks at once.
- Run tasks in parallel only when their writes are proved independent: different files and outputs, separate workspaces. Never parallelize migrations, shared generated files, or tasks where one shapes the other.
- When parallel full test suites or builds could saturate one machine, executors run only their targeted checks and you run the full checks on each head, brought up to date with its base, in turn before its pull request.
- Where the target's rules set no way to take turns for full checks, take the machine's turn through one lock that every session finds at the same place, and run each full check only while you hold it:
  - Give the turn back when the check ends, fails or is interrupted. Take it over only once the system confirms that its holder's process no longer exists.
  - Never look for a running check among process command lines: a session waiting for its turn holds the same words.
- To wait for an agent or a check, end your turn only where your runtime wakes you; otherwise wait in the foreground. A message that says "in progress" and stops is a stall.

## Fix problems

- **The work fails its checks:** launch a fresh executor with the current result and the failure, on the route's `on failed checks` part when it has one.
- **A service fails** (timeouts, saturation, quota): stop the affected calls, note it on the task, continue independent work, and resume once the service is healthy.
- **A usage limit hits one model:** run that work on its saved route in the other runtime, or hold it until the limit resets. Spend money only when the mandate covers it.
- **An effect's outcome is uncertain** (a timeout after a push or a send): check the target, and retry only when it shows the effect absent.
- You perform the protected effects executors return, which is not task work. Before each, reread the task, the mandate and the target: they must allow exactly this effect now.

### Fix the plan

When a task's meaning, dependencies or checks are wrong, context is missing or a shared choice is unsettled:
- Note the defect on its task and hold only the tasks it affects.
- Launch one planner sub-agent at your profile's plan repair route with the affected tasks, their `Done when`, the failure, evidence and mandate. Tell it to read [Draft the plan](planning.md#draft-the-plan), [Changes](planning.md#changes), [Review](../SKILL.md#review), [Claude Routes](claude-runtime.md#routes) and [Codex Routes](codex-runtime.md#routes) before repairing tasks. It calls no Octopad tool, dispatches no one and widens no mandate. It returns a diagnosis and full changed or new tasks with both routes and `Review`, or the exact obstacle.
- When the returned text changes a task's meaning, dependencies, checks, effects or review, launch one fresh reviewer on it at your profile's plan review route, read-only and told to call no Octopad tool, with the affected tasks as saved, the failure and the mandate ([Changes](planning.md#changes)). Fix each real defect in the text before you write it.
- Reread the current mandate from [Record the mandate](planning.md#record-the-mandate)'s supported record before writing the repair. Write the repair, reread it as saved, then resume.

## Executor brief

Send no history from other tasks, and keep only the bracketed block that matches the task's `Octopad` line.

```text
Deliver one Octopad task: <task title>.
Octopad: <organization and its ID> / <workspace> / <stream>.
Model and effort: <saved route>: <how this launch sets them, such as `pinned by your lane definition`>.
Review: <none; or one reviewer at <route for this runtime>, attacking <focus>>.
Mandate: <the effects and targets this task may perform, the limits and how the user told agents to work>.
Working principles: <the methodology's Working principles, verbatim>.
Human gates not yet cleared: <relevant ones, or none>.
Computer Use: <accepted targets and actions with their source, or not authorized>.
Full checks: <only when the supervisor runs them: "Run only your targeted checks.">

[Octopad: yes] Read this task in Octopad, in the organization and workspace above. Its Done when, verbatim: <Done when>. Your access: <the task's Octopad line>.
[Octopad: no] Do not call Octopad. Your task, verbatim:
<description without its Exec and Octopad lines>

How you work:
- Installed skills and hooks apply; the target's rules are a floor. Act only within the mandate: approve nothing, close no task, and return any protected effect to the supervisor.
- Search before reading; read every needed source and continuation in full. Send test and build output to a log file, printing the status, totals and failures; a short report never narrows a check or review.
- Build the units in order, one commit each, and commit before you return. Run Verify; return a long external wait, such as hosted CI, instead of waiting on it.
- If Review names a reviewer, launch it once Verify passes on your committed head: fresh, read-only, in the foreground, with the task, base and head, your checks with their output, the target's rules, the working principles from this brief, and "Do not call Octopad." Fix each real defect in the task, test first, or say how you checked where no test can. Ask for no second review and launch no other agent. Return defects outside the task with their evidence.
- After two failed fix cycles, stop and report why.
- After a compaction, stay this task's executor in this session. Before your next effect, reread this brief, the target's rules and the current work, uncommitted changes included; with Octopad access, call start_session first. A summary never supplies consent or turns an unrun check into a pass: ask the supervisor for what is missing. Then continue, with no new executor or review.

Report: the commit or result, the checks and their outcome, the review verdict and each finding's handling, each choice you settled with its source (the task, the mandate or what you read), each choice none of these settles whose consequence the user owns, with your recommendation, blockers, missing context, user-facing strings, and the exact text of any spec or record change the task needs. For long evidence, give a command or a lasting path, not a paste.
```

## Finish

- The delivery is done when every task is closed with its proof and every checkpoint has the user's go. Before you say no work remains, name what each open task waits on.
- Publish the final recap with the labels of [What the user reads](../SKILL.md#what-the-user-reads), naming each remaining item by its task. Post completion and remaining work on each stream, or in the plan's first-task comments when stream updates are unavailable.
- Remove what the run left on the machine that serves nothing now: locks, caches, temporary copies, worktrees and local branches with no unmerged work. Keep deliverables and anything a record cites.

## Stop or hand over

Replace a supervisor only when it cannot continue after recovery, the host forces it, or the user asks. Return work to direct collaboration only when the user asks.

1. Stop dispatching; collect or stop running executors and background commands.
2. Check each uncertain effect, and write the current state on the tasks.
3. Post that this supervisor stopped and why on each stream, or in the plan's first-task comments when stream updates are unavailable.
4. For a successor, launch it as your profile says, or give the user the pointer from [Launch](planning.md#launch). The successor checks that you stopped before it acts.
