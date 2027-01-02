# Brief and plan

## Contents

- Brief
- Check the path before you promise
- Draft the plan
- Review the draft
- Write the plan into Octopad
- Propose delivery
- Changes

## Brief

- Read the `octopad-planning-and-work-design` skill, section "Laying out a plan", and [Prepare enough to choose how to deliver](choosing-delivery.md#prepare-enough-to-choose-how-to-deliver) before briefing. Keep the brief there; reuse its confirmation while the outcome is unchanged.
- Read the stream, its tasks and the sources first, and settle yourself what they settle. Ask only about choices costly to change later, one question at a time, stating reasonable assumptions. Never make the user design the implementation.
- When the outcome names a population (every user, AI client, platform or plan), list its variants and give each a task, a measurement or a named limit; a task covering only some names them.

Get the user's explicit confirmation of a brief scaled to the work:
- **When the Desktop is open** ([What the user reads](../SKILL.md#what-the-user-reads)):
  - Post `desktop` `report` before replying with `run: { step: "brief", mode: null, state: "waiting_on_you" }` and `brief`: `objective` (what agents will deliver, for whom and why), `scope` (what is in and what stays out), `guardrails` (a list: what must not break, how the result will be checked), optional `footer`.
  - Omit `**Step 1 of 3: Brief**` in chat, but still tell them in a few lines what agents will deliver, what they will have at the end and how it will be checked, the assumptions that could change the result and the known consequences.
- **When the Desktop is closed or unavailable, or before a stream exists:** under `**Step 1 of 3: Brief**`, tell them in plain words, in a few lines:
  - what agents will deliver, for whom and why;
  - what they will have at the end, and how it will be checked;
  - what stays out and what must not break;
  - the assumptions that could change the result, and the known consequences.
  - If a stream exists and `desktop` `open` returned a session link, still post `desktop` `report` before replying with `run: { step: "brief", mode: null, state: "waiting_on_you" }` and `brief` so opening that link later lands on the brief.

End with one direct question.

## Check the path before you promise

- List what the work needs: access, credentials (never their values), tools, human inputs, and whether this host can launch and wake a supervisor.
- Probe an uncertain capability that could stop the outcome with the smallest harmless check on the real target: a document or a mock proves no path.
- A step only a person can do, such as granting an access, becomes one human task; only the tasks that need it wait for it.
- For Computer Use, disclose the purpose, the device and apps, the actions and any setup; after the user's explicit acceptance, check access with a harmless probe.

## Draft the plan

- When parts of the work each have a result someone outside the stream uses or checks, or their own approval or dates, plan one stream per part under one goal, never a phase per part, as the kernel's **Stream** says. Give a stream phases only for its stages, and a task dependencies only for real prerequisites.
- Give each deliverable one task. Cut it into the smallest coherent units, each built and checked alone, at natural seams (schema, server, client, AI-facing text), never mid-change.
- Make several units subtasks with `What`, `How` and `Verify`, built in order by one executor. In code, each is a commit of the task's pull request. One pull request finishes its task; split work too large for one reviewer into more tasks.
- Create no task for a read, a login, a review or a merge unless a person owns a distinct result. Give each dependency a one-line reason, and each user-facing text one owner task.

Each executable task carries:

```markdown
**Why**
**What** <one job, its non-goals, and the effects it may perform with their targets>
**How** <exact files or sources, required result, constraints, edge cases>
**Verify** <runnable checks, each naming its proof surface>
**Done when**
**Exec**
Claude: <route from the Claude profile, with its reason>
Codex: <route from the Codex profile, with its reason>
Antigravity: <route from the Antigravity profile, with its reason>
**Review** <none, with why; or one reviewer, its focus and all three routes; plus any human reviewer the target's rules require>
**Octopad** <no; or yes, with why and what the executor may read and write, read-only unless it names a write>
```

- `How` gives the result and its constraints; name a technique only when evidence shows it fits.
- Write only paths, commands, versions and behavior you read or measured this session; mark the rest unknown.
- A spec or record update is no reason for `Octopad: yes`: the executor returns the text and the supervisor writes it.
- Settle choices shared by units: each value's writers and order, each input's producer, overlapping pull requests, tasks and Decisions, and rules sibling surfaces would otherwise choose separately. Put unsettled choices in a first design or probe task.

Checks:
- Plan only checks someone can run, matched to `Done when`.
- For a pull request, cover each check its host runs, locally where cheaper than a failed round, else as a hosted result to wait on; a local pass never stands in for the hosted gate. Name as excluded a check the target's rules ignore or one already failing on the base.
- For each check the result rests on, say how it could pass on a broken outcome, and show it does not; when tests can bypass the changed code, disable that code once and show the check fails.
- Run a measurement or research task end to end on two or three real inputs, one with a known answer, before scaling it.
- Attach to its task anything a check needs that sits on one machine only, or name that machine as a limit.
- Plan a change through the target's staging environment, when it has one, before production.

Routes:
- Choose each task's `Exec` once per runtime, from each profile's rubric and the judgment left after preparation. Keep a saved route, or one the user chose, unless [Changes](#changes) applies; never substitute one silently.
- A route with an `on failed checks` part is one route.
- A step only some runtimes support names its equivalent in the others, or the gap as a blocker.
- Set `Review` from the [review rule](../SKILL.md#review) and each profile's review column.

## Review the draft

When the Desktop is open, or when a stream exists and `desktop` `open` returned a session link ([What the user reads](../SKILL.md#what-the-user-reads)), post `desktop` `report` with `run: { step: "plan", mode: null, state: "running" }` while drafting and reviewing. Include `reviewers` (`job`, `state`) while reviewers run, updating each to `"done"` as it finishes.

Before writing anything into Octopad, give the whole draft to fresh reviewers under [Review](../SKILL.md#review), at your profile's plan review route. Include the brief, sources, effects, target's rules and "Do not call Octopad." Ask them to attack missing work, a simpler cut, unit size, shared choices, dependencies, false-passing checks, routes, `Review`, effects and consent against the user's request, and what finishes if the user leaves after agreeing.

It answers `PASS`, `REVISE` with findings, or a question only the user can answer. Apply the findings; one that changes the brief goes back to the user. Run no second round.

## Write the plan into Octopad

- Write the streams with their `depends_on` links, their phases and phase names, the tasks, subtasks and dependencies once. Reread each task as saved and fix any missing heading, route or reason.
- Add the tag `octoplanned` to each stream of the plan, keeping its other tags: `work_streams` `update` replaces the whole set. For a planning-only request, instead post an update on each stream of the plan saying the plan is `Not authorized for delivery`, and stop.

## Propose delivery

- **When the Desktop is open** ([What the user reads](../SKILL.md#what-the-user-reads)):
  - Post `desktop` `report` before replying with `run: { step: "plan", mode: null, state: "waiting_on_you" }` and `recommended_mode`. Omit `recommended_mode` to leave all three mode cards neutral.
  - Omit `**Step 2 of 3: Plan**` and the three mode definitions in chat, because the Desktop shows the three mode cards. Keep the numbered task list and the four bold sections below.
- **When the Desktop is closed or unavailable:** use the full template below, including one-line definitions of the three modes (Full autonomy, Checkpoints, Step-by-step) under **Autonomy**.
  - If `desktop` `open` returned a session link, still post `desktop` `report` before replying with `run: { step: "plan", mode: null, state: "waiting_on_you" }` and `recommended_mode` so opening that link later lands on the mode choice.

```markdown
**Step 2 of 3: Plan**

1. <task title: what it produces>
**What agents will do on their own** <each effect, its target and when; any Computer Use>
**What can finish without you**
**Where you are needed** <who does what, its trigger, what it blocks; or none>
**Autonomy** <three mode one-liners when the Desktop is closed; recommended mode, its trade-off, and one question: the mode and what agents may do without asking>
```

- Name any immediate stop that prevents useful unattended work first, right after the banner when one is shown. Describe stops by their trigger, never by a time estimate.
- Add what your runtime profile asks you to say before the launch. When a mandate the user gave still covers the plan, ask only what is missing.

### Record the mandate

Before the launch, never only in chat:
- Post one update on each stream of the plan with `work_streams` `set_status`: first that the plan is ready to run, then the mode, the allowed effects with their targets, the limits and the user's decisive words, in plain words.
- Make each task's `What` match the effects the answer allows.
- Where `work_streams` offers no `set_status`, every update this skill posts or reads is a comment on the plan's first task instead.

Every later Octoplan update says first where the plan stands, then repeats the mandate. When the latest update lacks it, take the effects from the tasks and ask the user only for the rest, such as the mode.

### Launch

Launch the supervisor as your profile says: a fresh top-level session at the supervisor route, never a sub-agent. Where the host cannot, end your turn with this pointer, one line naming the supervisor's model and effort, and one sentence asking the user to open a new session with it. Then do no delivery work; answer only about a defect in the plan.

```text
Octoplan: run the delivery of <each stream it covers, by name and ID>.
Octopad · Organization: <organization> · Workspace: <workspace>
User language: <the language the user writes in>
```

## Changes

- A changed outcome or change to the brief's limits goes back to the brief with the user.
- A limit, conditional standing grant, or route, review or work rule the user sets during delivery changes the mandate instead, with no plan review ([Autonomy and mandate](../SKILL.md#autonomy-and-mandate)).
- A change to a task's meaning, dependencies, checks, effects or review gets one review of the changed tasks.
- Re-cutting along the unit rules, or a route change within its profile's rubric, needs no review: note it on the task.
