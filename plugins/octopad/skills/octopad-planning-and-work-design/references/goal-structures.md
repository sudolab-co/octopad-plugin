# Cases of goal structures

- **Three teams try a new tool for a month:** one company goal, "The company runs on the new tool", and one goal per team that serves it. Each team judges for itself, and the corrections are not known yet.
- **Engineering delivers online payment:** "Online payment is live" is engineering's goal, since it takes several streams: checkout, refunds and invoices. It serves the company goal "Half of our customers pay online".
- **One person moves home:** one goal. The lease, the movers and the paperwork are streams or tasks, since all that work can be named now.
- **One person wants 50 active accounts:** one goal with its figure. The sign-up page and the emails are streams.

## When a part gets its own goal

- Give a part its own goal, linked to the one it serves, rather than a stream under the shared goal, when both hold: it is judged met on its own; and it needs several streams, or no one can name yet all the work it takes.
- A part whose work can be named now and fits in one stream is a stream.
- Check that the parts together are enough to reach the goal they serve.

## Goal fields

- Say in `success_criterion` how the goal will be judged met: one to three signals, one of them primary, readable while the work runs and not only on the closing day.
- Say in the goal's own `rationale`, never only on a linked stream, why the goal matters now. Give a goal a `deadline` only when the date is real, and then say in `rationale` why that date too.
- Where the route is known, make the primary signal an outcome target: `nature: "number"`, the measure's current value in `baseline_value`, the threshold it must reach in `target_value` and its unit in `target_unit`.
- Where the work is new and the route unknown, use a learning signal instead, such as "document 3 methods that work".
- Write `goal_scope`, `guardrails` and `stop_condition` as concrete, checkable lines, each only when real (examples below).

Examples of concrete goal fields (`goal_scope`, `guardrails`, `stop_condition`):
- `goal_scope`: `Self-serve accounts; enterprise deals left out.`
- `guardrails`: `Support load stays under 20 tickets a week.`
- `stop_condition`: `Fewer than 5 active accounts after the beta.`
