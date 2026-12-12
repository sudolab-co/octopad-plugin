# Launch example

User, on 2026-04-26: *"Lay out the launch: research, then design, then build, then ship, across the next five weeks."*

Partial example: the sequence and selected values below illustrate the launch. The `work_streams` tool text gives the full create call.

- First settle the launch brief with the user, including the result and proof, scope and limits left open. Check for a fitting goal, and for a stream that already holds this work, before creating either.
- If none does, open "Launch Q2" with its `rationale`, settled `definition_of_success`, goal and links to other streams that the work calls for, and a `target_date` of `2026-05-31`, five weeks from the ask. The span is the effort's horizon, and no task carries a date.
- The launch goes through four stages, each holding several tasks, such as customer interviews and a competitor review for research: give each top-level task its `phase`, 1 for research to 4 for ship, with no parent holding them and no prefix in their titles.
- Then send the whole graph in as few `batch_tasks` calls as its limits allow, the stream given once as each call's default, each row with its `phase`, the rows of a phase in the order the work should be delivered, and `depends_on_refs` carrying only real prerequisites, such as the build of the pricing page waiting on its approved design, an earlier call's task by its ID. Make no `tasks(action:"create")` call per task and no second pass of `tasks` `link_dependency` calls: each takes a round trip of its own.
- Name the phases by what each delivers with one `work_streams` `update` `phase_names` call, such as "Research findings", "Approved designs", "Built release" and "Launched".
- When the press kit is checked by the press team on its own dates, it is its own stream under the same goal, linked to "Launch Q2" by a line saying what it takes from it, never a phase of it. Five independent fixes, each checked in its own Done when, go through no stages: they get no phases, no umbrella, and a test task only when one is needed.
