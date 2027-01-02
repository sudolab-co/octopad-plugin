# Delivery

## Start or resume

1. Read [Record the mandate](planning.md#record-the-mandate), then the latest update in its record, the tasks' status and comments, and the target.
2. If the latest update says another supervisor runs this delivery, or tasks this session did not start are in progress, ask the user before you take over.
3. One supervisor runs the whole plan, even across several streams. Before dispatch, post one update on each stream with `work_streams` `set_status`, or in the first-task fallback [Record the mandate](planning.md#record-the-mandate) names: first that you now supervise the plan, then your session and runtime, then the mandate.
4. Do what your runtime profile asks of a starting supervisor.

- **When the Desktop is open** ([What the user reads](../SKILL.md#what-the-user-reads)): post `desktop` `report` with `run` (`step: "delivery"`, `mode`, `state`) and `working`, and omit `**Step 3 of 3: Delivery**` in chat.
- **When the Desktop is closed or unavailable:** under `**Step 3 of 3: Delivery**`, give one progress line in everyday words, counted from the tasks' status in Octopad: `Progress: 2 of 9 tasks done, 1 in progress, 6 waiting · waiting for your review of the pricing page`.
  - If `desktop` `open` returned a session link, still post `desktop` `report` with `run` (`step: "delivery"`, `mode`, `state`) and `working` so opening that link later lands on the active run.

## Run the tasks

Follow the four-step loop in [Run the tasks](../SKILL.md#run-the-tasks), plus these rules:

- When the Desktop is open, or when `desktop` `open` returned a session link, update `desktop` `report` (`run` and `working`) as tasks start, move or close, and before replying at a checkpoint, blocker, stop or finish.
  - Stay quiet in chat during autonomous work; interrupt only for a checkpoint, a human decision or blocker, a stop or the final recap.

- Repeat the current mandate after where the plan stands in every stream update you post ([Record the mandate](planning.md#record-the-mandate)).
  - Right after a `tasks` update carrying `report.status` overwrites a stream's update with a 300-character line, repost that stream's update with `work_streams` `set_status`.

- When a defect or finding can recur in other open tasks, add the rule and the failing case to their briefs before dispatch, and send it to the running executors it reaches. When the plan lacks the rule itself, first [fix the plan](#fix-the-plan) for all affected tasks at once.
- Run tasks in parallel only when their writes are proved independent: different files and outputs, separate workspaces. Never parallelize migrations, shared generated files, or tasks where one shapes the other.
- When parallel full test suites or builds could saturate one machine, executors run only their targeted checks and you run the full checks on each head, brought up to date with its base, in turn before its pull request.
- Where the target's rules set no way to take turns for full checks, take the machine's turn through one shared lock file and run each full check only while you hold it:
  - Give the turn back when the check ends, fails or is interrupted, keeping the check's exit status. Take it over only once the system confirms that its holder's process no longer exists.
  - On macOS, Linux or Git Bash, use `/tmp/octoplan-full-check.lock` and wrap each full check with this POSIX recipe (atomic `set -C` file creation, safe on Ubuntu `uutils` where `mkdir` can race):
    ```sh
    LOCK=/tmp/octoplan-full-check.lock
    took=""
    trap '[ -n "$took" ] && [ "$(cat "$LOCK" 2>/dev/null || true)" = "$$" ] && rm -f "$LOCK"' EXIT
    trap 'exit 129' HUP
    trap 'exit 130' INT
    trap 'exit 143' TERM
    until (umask 077 && set -C && printf '%s\n' "$$" > "$LOCK") 2>/dev/null; do
      pid=$(cat "$LOCK" 2>/dev/null || true)
      reap=""
      case "$pid" in
        ''|*[!0-9]*) [ -n "$(find "$LOCK" -maxdepth 0 -mmin +1 2>/dev/null || true)" ] && reap=empty || true ;;
        *) case "$(LC_ALL=C; export LC_ALL; kill -0 "$pid" 2>&1)" in *[Nn]'o such process'*) reap=dead ;; esac ;;
      esac
      if [ -n "$reap" ]; then
        if (umask 077 && set -C && printf '%s\n' "$$" > "$LOCK.reap") 2>/dev/null; then
          cur=$(cat "$LOCK" 2>/dev/null || true)
          if [ "$reap" = dead ] && [ "$cur" = "$pid" ]; then rm -f "$LOCK"
          elif [ "$reap" = empty ]; then case "$cur" in ''|*[!0-9]*) rm -f "$LOCK" ;; esac
          fi
          rm -f "$LOCK.reap"
          continue
        else
          find "$LOCK.reap" -maxdepth 0 -mmin +1 -exec rm -f {} + 2>/dev/null || true
        fi
      fi
      sleep 5
    done
    took=1
    <full check command>
    ```
  - On Windows, use one shell across all sessions (never mix Git Bash and PowerShell PIDs on the same lock): in Git Bash use the recipe above; in native PowerShell loop until `$f = [IO.FileStream]::new("$env:TEMP\octoplan-full-check.lock", [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None, 1, [IO.FileOptions]::DeleteOnClose)` succeeds (sleeping 5 s on `IOException` or `UnauthorizedAccessException`), then run the check in `try { ... } finally { $f.Dispose() }`.
  - Never look for a running check among process command lines: a session waiting for its turn holds the same words. To check who holds the lock, read its PID and run `ps -o pid=,etime= -p "$(cat /tmp/octoplan-full-check.lock)"` on macOS or Linux, or `ps -p "$(cat /tmp/octoplan-full-check.lock)"` on Git Bash (native PowerShell needs no check: `DeleteOnClose` frees the lock on exit).
- To wait for an agent or a check, end your turn only where your runtime wakes you; otherwise wait in the foreground. A message that says "in progress" and stops is a stall.

## Fix problems

- **The work fails its checks:** launch a fresh executor with the current result and the failure, on the route's `on failed checks` part when it has one.
- **A service fails** (timeouts, saturation, quota): stop the affected calls, note it on the task, continue independent work, and resume once the service is healthy.
- **A usage limit hits one model:** run that work on its saved route in another runtime, or hold it until the limit resets. Spend money only when the mandate covers it.
- **An effect's outcome is uncertain** (a timeout after a push or a send): check the target, and retry only when it shows the effect absent.
- You perform the protected effects executors return, which is not task work. Before each, reread the task, the mandate and the target: they must allow exactly this effect now.

### Fix the plan

When a task's meaning, dependencies or checks are wrong, context is missing or a shared choice is unsettled:
- Note the defect on its task and hold only the tasks it affects.
- Launch one planner sub-agent at your profile's plan repair route with the affected tasks, their `Done when`, the failure, evidence and mandate. Tell it to read [Draft the plan](planning.md#draft-the-plan), [Changes](planning.md#changes), [Review](../SKILL.md#review), [Routes](routes.md#routes) and [Antigravity Routes](antigravity-runtime.md#routes) before repairing tasks. It calls no Octopad tool, dispatches no one and widens no mandate. It returns a diagnosis and full changed or new tasks with all three routes and `Review`, or the exact obstacle.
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
- If Review names a reviewer, launch it once Verify passes on your committed head: fresh, read-only, in the foreground, with the task, base and head, your checks with their output, the target's rules, the working principles from this brief, and "Do not call Octopad." Where sub-agents run only in the background and their reply wakes you, as in Antigravity, end your turn without messaging the supervisor until the reviewer replies; elsewhere, wait for it in this turn. Fix each real defect in the task, test first, or say how you checked where no test can. Ask for no second review and launch no other agent. Return defects outside the task with their evidence.
- After two failed fix cycles, stop and report why.
- After a compaction, stay this task's executor in this session. Before your next effect, reread this brief, the target's rules and the current work, uncommitted changes included; with Octopad access, call start_session first. A summary never supplies consent or turns an unrun check into a pass: ask the supervisor for what is missing. Then continue, with no new executor or review.

Report: the commit or result, the checks and their outcome, the review verdict and each finding's handling, each choice you settled with its source (the task, the mandate or what you read), each choice none of these settles whose consequence the user owns, with your recommendation, blockers, missing context, user-facing strings, and the exact text of any spec or record change the task needs. For long evidence, give a command or a lasting path, not a paste.
```

## Finish

- The delivery is done when every task is closed with its proof and every checkpoint has the user's go. Before you say no work remains, name what each open task waits on.
- Publish the final recap with the labels of [What the user reads](../SKILL.md#what-the-user-reads), naming each remaining item by its task.
- Post completion, remaining work and the final mandate on each stream with `work_streams` `set_status`, or in the fallback [Record the mandate](planning.md#record-the-mandate) names.
- Remove what the run left on the machine that serves nothing now: locks, caches, temporary copies, worktrees and local branches with no unmerged work. Keep deliverables and anything a record cites.

## Stop or hand over

Replace a supervisor only when it cannot continue after recovery, the host forces it, or the user asks. Return work to direct collaboration only when the user asks.

1. Stop dispatching; collect or stop running executors and background commands.
2. Check each uncertain effect, and write the current state on the tasks.
3. Post that this supervisor stopped, why, and the current mandate on each stream with `work_streams` `set_status`, or in the fallback [Record the mandate](planning.md#record-the-mandate) names.
4. For a successor, launch it as your profile says, or give the user the pointer from [Launch](planning.md#launch). The successor checks that you stopped before it acts.
