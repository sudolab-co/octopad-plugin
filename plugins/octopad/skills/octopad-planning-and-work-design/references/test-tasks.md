# Test tasks

- Give a chosen test one task per system it tests, such as a signup flow or a reminder service. Put all that system's cases in its What, each with what it proves, beside its run budget, never also in a deliverable's Done when.
  - When a team uses something in its daily work for a while to find what to correct, choose its structure as [Advising on goals and how work is arranged](../SKILL.md#advising-on-goals-and-how-work-is-arranged) says, not as a test task. A short test on set cases, such as five customers trying a published page, stays a test task.
- Make a test task depend on each task it tests and on each step another member runs for them.
- Give a test its levels, such as a protocol to approve and then its runs, as subtasks, never one subtask per case. Accepting its result is its reviewer's yes, never a task.

## Costly test fields

- **Decision:** the observable result and its threshold, and what you do on pass, on fail (step 4) and on an inconclusive result.
- **Method and ceiling:**
  - the cheapest method able to establish that result, and why each cheaper one cannot; treat the method the person suggests as one option, not the brief;
  - the smallest series that could change the decision: a large expected effect needs few runs, and distinct real cases come before repeats of one; never claim how often something happens from one AI run (it shows only that it can);
  - a numeric ceiling on runs, retries and grading included, and for AI runs on the tokens they may use, counting the context each run reloads and their output; say so when nothing can stop the runs at that token ceiling;
  - a stop rule, set before the first result; at the ceiling, stop, report and leave any extension to the person;
  - the model the question is about, kept; every other agent on the smallest model that does its job.
- **Proof:**
  - a known failing case the test must catch and a sound case it must pass;
  - after the runs, every attempt, aborted ones included, reconciled with its traces, and what it changed, restored and checked.
