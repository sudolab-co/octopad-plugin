# Antigravity runtime

## Routes

Check the models and efforts available to this account (`agy models` in the CLI, or `invoke_subagent`'s `Model` list) before you save or launch routes. A different model set needs a mapping recorded in the plan, never a silent substitution.

| Judgment left after preparation | Route | Review |
|---|---|---|
| Every choice settled, little local judgment; checks prove the result | `Gemini Helium · high, Gemini Neon · medium on failed checks` | none |
| Choices settled, real local judgment; checks prove the result | `Gemini Neon · medium, high on failed checks` | none |
| Code or configuration with unresolved judgment or weak checks | `Gemini Neon · high` | one |
| Hard document or knowledge work | `Gemini Neon · xhigh` | one |
| Open design, uncertain approach | `Gemini Neon · xhigh` | one |
| Broad read-only audit | `Gemini Neon · xhigh` | one |

- Start from the first row that fits. A higher route names the judgment that rules out each cheaper row, such as a choice left open or a result its checks cannot prove; size alone raises none.
- An executor's code work stops at `Gemini Neon · high`. Using `xhigh` outside the last three rows needs a recorded reason, such as `high` having failed on that task.
- Planner, and a plan repair that changes outcome, effects or checks: `Gemini Neon · xhigh`. Other repairs and the supervisor: `Gemini Neon · high`. Reviewer: `Gemini Neon · xhigh` for the plan and for a change that cannot be undone, else `Gemini Neon · high`.
- On plans without Gemini Neon (Free, Google AI Plus or standard Pro trials), record a Helium mapping (`Gemini Helium · high` and `Gemini Helium · xhigh`) in the plan before saving routes; never downgrade silently.
- Pass the exact display name on `invoke_subagent`'s `Model` field (such as `Gemini Helium (High)`, `Gemini Neon (High)`, `Gemini Neon (XHigh)`), never a tier alias (`flash`, `pro`) or an `Orchestrator` option.
- Keep exact saved model and effort variants; a user's explicit choice of an available model wins over these defaults. When in doubt, verify the `model` field in the sub-agent's `transcript.jsonl` (`logAbsoluteUri`); a mismatch pauses that actor.
- A task saved without an Antigravity route: choose one from this table, note it on the task, and keep its `Review` line.

## Runtime facts

Measured in Antigravity App (`hub-2.42.0`, 2026-12-20); measure again when the harness changes.

- `invoke_subagent` runs every sub-agent asynchronously in the background and exposes only Gemini models, even when Claude is enabled on the account.
- Sub-agents nest up to 10 levels and wake reactively: ending a turn without `send_message` leaves a sub-agent idle without waking its parent, and `send_message` wakes the recipient.
- `Workspace: "branch"` (isolated clone) and `"share"` (isolated working copy sharing repo storage) stay on disk while a sub-agent is idle and are deleted when `manage_subagents` kills it. Before killing a sub-agent, push its commits or bring them into the main repository: a commit left only in a `branch` clone is deleted with it. Kill finished sub-agents at cleanup.
- `ConversationService/CreateConversation` (`http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation`, header `x-antigravity-csrf-token: $ANTIGRAVITY_CSRF_TOKEN`) starts a detached top-level conversation in `$ANTIGRAVITY_PROJECT_ID` and rejects display names or unknown IDs (accepts kebab-case IDs such as `gemini-4-neon-high`). It has no new-worktree parameter; `GetConversation` reports `state.runState`. Whether `ANTIGRAVITY_LS_ADDRESS` is exposed in Antigravity CLI and Remote Agents is unverified.
- Antigravity has no configurable auto-compact threshold and no pull-request auto-archive; automatic compaction keeps live sub-agents and background tasks. Under the default Request Review preset, unsandboxed or network commands (`git push`, `gh`, `npm`, localhost API calls) pause for approval in the UI.
- Do not use `run_workflow` (deletes isolated workspaces on exit and denies unapproved tool calls) or `swarm` (separate board and user-invoked slash command) for Octoplan delivery.

## Launch the supervisor

- Give no compaction advice. Name the supervisor conversation and its exact model (`gemini-4-neon-high`, or the plan's recorded Helium mapping) in the launch proposal, note that Request Review may ask approval on localhost or unsandboxed commands, and wait for the user's acceptance before creating it.
- When `ANTIGRAVITY_LS_ADDRESS` and `ANTIGRAVITY_CSRF_TOKEN` are set, call `ConversationService/CreateConversation` with `projectId: "$ANTIGRAVITY_PROJECT_ID"`, `title: "Octoplan: <stream name>"`, `model` set to that model's ID and `prompt: [{"text": "<pointer>"}]`. Check `GetConversation` for `RUN_STATE_RUNNING`, give the user the conversation title and ID, and stop (no detach step is needed).
- When `ANTIGRAVITY_LS_ADDRESS` is absent, blocked or fails, end your turn with the [pointer](planning.md#launch) and ask the user to open a new Antigravity conversation at that model (such as `agy --model gemini-4-neon-high` in the CLI).

## Run and wait

- Tell every sub-agent you launch to return its result with `send_message`, and have each executor tell its reviewer the same.
- Launch each executor with `invoke_subagent` (`TypeName: "self"`, `Model: "<exact display name>"`, `Role: "<task title>"`), using `Workspace: "branch"` (or `"share"`) when another writer works in the same repository and `"inherit"` otherwise. Tell the executor in its brief to call `send_message` to its parent only when its task (and any named review) is complete.
- An executor launches its named reviewer with `invoke_subagent` (`TypeName: "self"`, `Model: "<exact display name>"`, `Workspace: "inherit"`), ends its turn without calling `send_message` to the supervisor, wakes when the reviewer calls `send_message`, fixes each real defect, and then sends its final report to the supervisor with `send_message`.
- Launch a plan repair's planner sub-agent and, once it returns, its fresh reviewer sub-agent with `invoke_subagent` (`TypeName: "self"`), waiting reactively on each.
- With no other safe work, end your turn on what wakes you: a running sub-agent, a background `run_command` (`WaitMsBeforeAsync: 500`, `NotificationTimeoutSeconds` set) that exits when its condition holds (such as pull-request checks), or `schedule` (with `TimerCondition` when waiting alongside a task or sub-agent). Use `ask_question` for bounded multiple-choice user decisions when clear; otherwise ask in chat.
- To replace the supervisor, confirm that the previous supervisor posted that it stopped, that none of its sub-agents still runs and that `GetConversation` reports `RUN_STATE_IDLE` (or get the user's word), then start the successor via `CreateConversation` when covered by the mandate, or give the pointer.
