# Orders the user chooses

- an order only for their own work, where the `priorities` tool is offered: open the `octopad-priorities` skill, section "Priorities", and keep it in their priorities, with its reason in the `why:` of the priority it concerns;
- between goals, when the team chose it: when the team chooses an order between goals that no prerequisite imposes, write it, with its reason, in the `description` of each goal it concerns, which every member reads: never as an invented dependency, and never only in one person's priorities. Before you propose an order across goals, or what to pick up next among them, read the `description` of the goals concerned;
- between two streams, when it is the plan's order for everyone: link the later one to the earlier with `depends_on`;
- between stages of a stream that is not ongoing, when it is the plan's order for everyone: set it with their `phase` as "Laying out a plan" says, giving every open top-level task of the stream one;
- between tasks of one phase, or of a stream that is not ongoing whose order makes no stages: set it by moving the tasks with `tasks` `update` `place_after`;
- between tasks with no stream or in an ongoing stream: set it with their priority, or a due date the user gives.

## Ordering and rare dependencies

- To bring sooner a task of a stream that is not ongoing, move it with `place_after`, or ask for the user's call on its phase when it must leave its phase. When another task truly needs its result, also make that one wait on it. Never raise its priority.
- Add a preparation task only for a real prerequisite the others cannot start without, such as a shared contract they must all follow; two unrelated fixes stay independent, whatever order they are done in.
- Link two subtasks by a dependency only where one truly blocks the other, which is rare. That link never replaces a dependency between their parent tasks: where the parents need one, link them too.
