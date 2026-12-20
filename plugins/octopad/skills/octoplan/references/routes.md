# Routes

## Contents

- Claude routes
- Codex routes

## Claude routes

Check the exact models, efforts and lane agents available before you save or launch routes. A different model set needs a mapping recorded in the plan, never a silent substitution.

| Judgment left after preparation | Route | Review |
|---|---|---|
| Every choice settled, little local judgment; checks prove the result | `Sonnet 5.5 · high, Opus 5.5 · medium on failed checks` | none |
| Choices settled, real local judgment; checks prove the result | `Opus 5.5 · medium, high on failed checks` | none |
| Code or configuration with unresolved judgment or weak checks | `Opus 5.5 · high` | one |
| Hard document or knowledge work | `Opus 5.5 · xhigh` | one |
| Open design, uncertain approach | `Fable 5.2 · xhigh` when its conditions hold, else `Opus 5.5 · xhigh` | one |
| Broad read-only audit | `Opus 5.5 · xhigh` | one |

- Start from the first row that fits. A higher route names the judgment that rules out each cheaper row, such as a choice left open or a result its checks cannot prove; size alone raises none.
- An executor's code work stops at `high`. `xhigh` outside the last three rows, and any `max`, need a recorded reason, such as `high` having failed on that task. `/effort ultracode` only on the user's explicit opt-in, never saved as an effort.
- Fable needs availability and the user's explicit acceptance of its data-retention terms (30 days at the last check); otherwise save Opus.
- Planner, and a plan repair that changes outcome, effects or checks: the open-design row. Other repairs and the supervisor: `Opus 5.5 · high`. Reviewer: `Opus 5.5 · xhigh` for the plan and for a change that cannot be undone, else `Opus 5.5 · high`.
- Dispatch the plugin's lane agent matching the route, such as `octopad:octoplan-opus-high`, which pins model and effort; never create or change one while planning. With no match, pass model and effort on the launch call; where it takes only the model, write in the brief: `effort requested, not enforced: say so if you cannot run at it`.
- A Claude lane pins a family, not a version. A newer version is the saved route: note it once in the task's closing comment and check Fable's conditions against it. An older version, another family or another effort pauses that agent. Codex instead keeps exact IDs under [Codex routes](#codex-routes).

## Codex routes

Put the cost of an accepted result before elapsed time. These are defaults, not measured rankings. Choose the initial effort from the judgment left after preparation, rather than trying efforts in turn. Use a saved `on failed checks` continuation as planned.

| Executor: judgment left after preparation | Route | Review |
|---|---|---|
| Settled choices; checks prove the result. Consider it first, substantial implementation included | `gpt-6-luna · xhigh, gpt-6.1-sol · high on failed checks` | none |
| Settled choices, real local judgment; checks prove the result | `gpt-6.1-sol · high` | none |
| A bounded choice left open, reliable checks | `gpt-6.1-sol · high` | one |
| Several unresolved reasoning steps, architecture design or a broad audit | `gpt-6.1-sol · xhigh` | one |
| Weak checks or high consequences; particularly hard reasoning | `gpt-6.1-sol · max` | one |

Planner, and plan repair: `gpt-6.1-sol · xhigh`, or `max` with a reason. Supervisor: `gpt-6.1-sol · high`. Reviewer: `gpt-6.1-sol · max` for the plan and for a change that cannot be undone, else `gpt-6.1-sol · high`.

Astra (`gpt-6-astra`), unless the user chose it, serves only a bounded intervention on a particularly difficult scientific problem (tool-assisted research, specialist physics), on hard spatial or 3D reasoning under coupled geometric constraints (a provisional hypothesis, not a proven ranking), or on a reasoning failure that persists after Sol `max` with complete inputs and working tools; never on missing access, a broken configuration or an incomplete brief. Record the problem and why its benefit justifies its cost: a domain label proves nothing. Save it at `high`, `xhigh` with a reason, `max` only on a diagnosis that the lower effort fails. Sol stays the supervisor.

- A user's explicit choice of an available model wins over these defaults. A saved Codex route keeps its exact model and effort, older IDs included; new defaults reroute no running agent or existing plan. An unavailable model holds only its agent. Claude lanes instead follow their [family policy](#claude-routes).
- Where native metadata shows an agent's model and effort, a mismatch with its route, or with its part of an `on failed checks` route, pauses that agent. Where it shows none, continue and say so once in the task's closing comment.
