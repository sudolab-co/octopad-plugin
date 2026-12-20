# Codex runtime

## Routes

Codex route selection, Astra limits and exact-ID policy live in [Codex routes](routes.md#codex-routes).

## Native work

- Create executors, reviewers and planner helpers with `collaboration.spawn_agent`, `fork_turns: "none"`, and the saved model and effort.
- Batch independent reads in one `functions.exec` call with `Promise.allSettled`, and inspect every result; read `start_session` and `build_context` each alone in its cell, as `octopad-session` says. Await every started command before ending the turn.
- Ask with `request_user_input_async` where exposed and allowed; otherwise ask in chat.
- Local, cloud and remote sessions do not share capabilities: move work only where its sources, rules and checks are proved present. Computer Use cannot control ChatGPT itself.

## Launch the supervisor

The supervisor is a separate native chat the user can open, and launches executors itself. `create_thread` needs the user's explicit request for a new chat and, for its `model` field, an explicit model choice: the user's acceptance of the proposed chat with its model and effort covers both; Full autonomy or a saved route alone covers neither. So the launch proposal names them, and how the user follows the delivery there. Give no compaction advice.

1. If a supervisor chat already runs this delivery, resume it; never create a second.
2. For repository work, call `list_projects` and use the matching project; otherwise go projectless. Keep the `local` destination unless the user asks for `worktree`. Parallel repository executors need separate checkouts.
3. Create the chat at the accepted model and effort with the [pointer](planning.md#launch). A returned `clientThreadId` is pending: resolve the real `threadId` through native status.
4. Use `wait_threads` to see the supervisor's first report, then give the user the chat link and stop.

## In the supervisor chat

- Collect agents with `collaboration.wait_agent`, resolve uncertain state with `list_agents`, and use `send_message` for running agents and `followup_task` for resumable ones. An ended agent turn is not a finished task.
- Where an executor cannot launch its reviewer, launch it yourself and pass the findings to the executor with `followup_task`.
- End a turn with agents running only where native wake-up is demonstrated; otherwise wait in the active turn. Add no loop, hook or scheduler.
- Create a native Goal only on the user's explicit request, with no token budget unasked. Its objective is the whole delivery with its proof; executors never create one.
- After a compaction, continue in the same chat.
- Replace a supervisor automatically only when a native mechanism proves the previous one stopped; otherwise give the pointer and end. Never wake a stopped supervisor.
