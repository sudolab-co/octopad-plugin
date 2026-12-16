# Orders the user chooses

- an order only for their own work, where the `pad` tool is offered: open the `octopad-pad` skill, section "Priorities", and keep it in their priorities, with its reason in the `why:` of the priority it concerns;
- between goals, when the team chose it: write it in each goal's `description`, as "What a goal carries" says;
- between two streams, when it is the plan's order for everyone: link the later one to the earlier with `depends_on`;
- between stages of a stream that is not ongoing, when it is the plan's order for everyone: set it with their `phase` as "Laying out a plan" says, giving every open top-level task of the stream one;
- between tasks of one phase, or of a stream that is not ongoing whose order makes no stages: set it by moving the tasks with `tasks` `update` `place_after`;
- between tasks with no stream or in an ongoing stream: set it with their priority, or a due date the user gives.
