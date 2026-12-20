---
name: manage-product-documentation
description: "Use before you judge what the product does or why, even from a single run of it, or whether and how to change it; when writing, editing or reviewing a Product Spec; when the user explores or settles how the product behaves or voices an idea about it; when asked what it does today or whether a page still matches the code; when work shows how a product system really behaves or fails; and when setting up, auditing or reshaping product documentation. A shipped skill is product behavior. Not for pull requests, release sync, release notes, user docs or Product Facts (manage-product-delivery), internal notes (octopad-knowledge-evidence) or marketing copy (manage-product-marketing)."
---
Version: 10.0.0

# Manage Product Documentation

Read "Work from product intent" and "Stop before writing" at every opening.

## Work from product intent

- Before you select a document to change, establish the affected products from current evidence, as [Resolve product scope](references/product-scope-and-seams.md#resolve-product-scope) says: a workspace, repository, project, document or search result is not a product selection.
- Choose the owning system by the need it serves, not by its delivery mechanism (an AI instruction, a hook, a tool). Recheck ownership as the design changes and before building.
- Keep one evolving Product Spec per significant system, split only as [Product Spec](references/documentation-model.md#product-spec) says.
- When no spec owns the behavior, say so, keep establishing the facts, and leave conclusions about its intended behavior unresolved.

How much of a spec to read:
- A narrow fix with a known cause and no product choice: only the spec's purpose, constraints and the clause it restores, which you name first.
- Otherwise, for a product choice, a change across the product, unclear boundaries or an element with no subsection: the whole spec. An outline, a section read, a summary or a truncated result is not a whole read: get the missing text, or name the access limit and leave dependent conclusions unresolved.
- To judge, quote or edit one or a few elements that have subsections: the outline (`pages` `get` with `outline: true`); then, in one call, `sections: ["Need", "Outcome", "<each section without subsections, or larger than its heading and subsections together>", "<each of those elements' headings>", "All elements"]` (a heading returns every subsection that uses it); then each part they cross-reference whose pointer bears on what you judge.
- Other specs or history only when a dependency, a contradiction or the request calls for them.

- Before your first change, record the spec's version id or `updated_at` on the task or PR as the baseline, and judge your edits against that revision, reconciled with material source changes and explicit user directions during the work. When the baseline is missing or its version was pruned, name that gap and leave dependent conclusions unresolved.

1. Before you judge, diagnose or redesign a behavior, or choose how to serve a user need, establish the requested outcome and constraints from the request, the owning spec, the Tasks and records its Direction links for the work, and the Decisions that change its scope.
2. When the user asks to redesign a system, its current choices and Decisions are what the design may replace, not limits on it: design the target from the need, then name each recorded Decision it would replace.
3. Before you build, add the context [Implementation context retrieval](references/lifecycle-playbooks.md#implementation-context-retrieval) lists.
4. Before you conclude or hand off, check the result against that intent in the existing task, pull request or reply, not in a new document or approval step:
   - each need within the request: covered with evidence, still unmet, or out of the request with its reason;
   - the source-defined scenarios it touches: checked or unchecked;
   - an accepted need the request does not cover: keep it visible, without making it an instruction to build it;
   - a design or fix that a Known limits line bears on: say how it takes that limit into account.

- Never narrow the request to fit the result. When you change or regroup the means, the need stays: name where it is now served, or the attributed Decision that retires or replaces it.
- For a required review, use these primary sources, not only the author's summary or rewritten spec.

When the user asks what a system does today, or whether a page still matches the code: take its intent from the spec and its current behavior from code, tests, its Known limits and release evidence. Name each gap as a defect or an unbuilt promise; never present intent as current behavior.


## Write for the reader

When you write to a Product Spec, or content leaves a spec or an Architecture Map:
- Change a spec only when a need, the outcome, a direction, a choice, a promise or a non-goal changes, or a known limit is established or lifted, including when building reveals one; progress, pull requests, merges, releases and version bumps never change a spec (the `manage-product-delivery` skill, section "The delivery rule"). Never append: edit in place with `pages(action: "update")` and `content_updates`, and reread edited subsections after a partial read.
- Update or remove in the same edit every line your change makes false, redundant or outdated (preservation rule below).

### What a spec holds

- Keep a line only if a reader without it could build the wrong thing, undo a choice or break a promise. Keep a value or an observed behavior only when it is the promise or known limit itself; never invent a need or reason to keep a line.
- Target at most 15,000 characters excluding Links (3,000 per leaf section or intro). Past either line, prune detail belonging in code, tests, a Decision or a Task, or run the split test ([Product Spec](references/documentation-model.md#product-spec)).
- Write one rule per bullet, about 300 characters at most: active voice, present tense, third person, plain words, one term per concept, no em-dash, no filler or unmeasured adjectives. Write Need as "I want".
- Write `Promises` and `Non-goals` as observable, falsifiable behaviors; `Choices` as consequential trade-offs with their reason; `Known limits` as verified design constraints with source and date.
- Never claim a system is built or released beyond a dated `Known limits` line; put shipped claims in user docs or a Product Fact with evidence.
- Keep code blocks and source-code paths out of spec prose (code entry points go in `Links`), and dates out of `Choices`, `Promises`, `Non-goals` and `Direction`. Date only `Known limits` and `[idea YYYY-MM-DD]`.
- Use Need, Outcome, Direction, Choices, Promises, Non-goals, Known limits, Ideas and Links word for word, each once. Always write Need and Outcome (`[open]` while unknown); omit empty sections.
- Keep Need, Outcome, Direction, Ideas and Links flat (no `###`). Write each Direction line as one sentence plus its Task or stream link, and each Ideas line in the `[idea <date>]` format ([Spec sections](references/documentation-model.md#spec-sections)).
- Treat a legacy `Open questions` section as `Ideas`: add no second section, and turn no `[open]` line already in that legacy section into a task or Key Information Question unless the user asks.
- Mark undecided points `[open]`, never guessed; use only `[open]` and `[idea <date>]`, neither meaning delivery. Put each open question outside a legacy `Open questions` section, an idea's included, on the open task that will settle it or, when none will, in a Key Information Question linked to the spec.
- When an edit concerns what an `[idea]` line proposes, check whether the idea is now accepted or dropped. Move an accepted one to Direction, Choices or Promises, unlabelled; remove a dropped one, with a Decision saying why. Update its `idea` task in the same turn ([Parking](references/lifecycle-playbooks.md#parking)).
- Templates, element subsections and specs of AI-read texts: [Product Spec](references/documentation-model.md#product-spec).

### When content leaves a spec or an Architecture Map

The preservation rule:
- Remove delivery history, or text whose home (code, tests, Task, Decision) you read and found holding it, without a list.
- Before anything else leaves (including need, choice, promise, constraint, scenario, rationale or unresolved finding), list each on the Task, PR or reply, never on the page, as kept, moved (where), replaced or unresolved. Section moves and link changes need no list.
- Write moved text to its destination and read it back first.
- Give a substantive rewrite a reviewer who did not write it, who checks both directions: nothing needed lost, nothing kept that the "Keep a line only if" rule rejects.


## Capture exploration without waiting for a build decision

When the user explores how the product behaves, or an idea about it comes up for later or in passing:
- Silently classify its likely documentation impact and make the smallest useful update for that class ([Brainstorm and design maturity](references/lifecycle-playbooks.md#brainstorm-and-design-maturity)).
- Once a discussion, not a passing thought, develops a real user problem, system boundary, behavior, contract or meaningful alternative, in the same turn:
  1. Create or adopt the owning Product Spec.
  2. Add an `[idea]` line to its Ideas, or update the line the subject already has, as [What a spec holds](#what-a-spec-holds) says.
  3. Put a choice between alternatives in a Decision.
  4. Put lasting exploration or detailed design on a working page of the idea's own task:
     - use the task the line links; when it links none, create one tagged `idea` with no date, set it `on_hold`, and link it from the line;
     - write there what the exploration established, never its raw material (a transcript or the full output of research or analysis); for the original, open the `octopad-knowledge-evidence` skill, section "Where knowledge is written".
  5. Add its Product Map line.
  6. Remove any duplicate parked entry, preserving its unique content in the spec.
- Record the thinking without claiming approval or delivery, and create no task to build it. Before you assess, accept or build an idea, read the `idea` task its line links and that task's working page.
- At the end of a brainstorm, and whenever an idea comes up in passing during other work, park each remaining passing idea the user engaged with and left open, without asking, as [Parking](references/lifecycle-playbooks.md#parking) says.

When the user settles how the product behaves, read the owning spec before you answer:
- Write it as accepted in Direction, Choices or Promises of that spec in the same turn, before it is built, moving its `[idea]` line there and updating its `idea` task as [Parking](references/lifecycle-playbooks.md#parking) says; work tracking owns its execution.
- Log it as a Decision with the `knowledge` tool too.


## Record what work establishes about a system

When work (a test, a measurement, an incident, a diagnosis, an analysis or an audit of that system) shows how a system really behaves or fails, in a way whoever later designs, changes or judges it must take into account:
- First search the spec and the records it links: when the limit is already written there, even as the reason of another line, move it under Known limits or update it there with the new evidence, and never present it as a discovery.
- In the same turn and without asking, write it as a line under Known limits in the owning spec, even while that work stays open: a task comment, a report or a note alone does not record it.
- Put a limit several systems share in the spec of the system it belongs to, linked from the others' specs.
- When no spec owns the system, record the limit as Key Information on the work's stream or task, say no spec owns it, and file one documentation-debt item.
- When later evidence shows a limit no longer holds, replace or remove its line and name that evidence on the Task.
- Not limits: a result that confirms the intended behavior, a defect to fix, a measurement that constrains no design.
- Recording a limit does not repair the documentation: an audit of the documentation set still only reports.


## Stop before writing

- Mark unknown facts `Unknown`, `Unverified` or with a documentation-debt marker and keep working. Never fabricate architecture, behavior, ownership, dates, metrics, source revisions, release state or customer evidence, nor a value to make a template look complete.
- Derive technical facts from current code and repository configuration when available. Never present an old observation as current.
- Keep `idea`, `explored`, `accepted`, `implemented`, `merged`, `released` and `retired` distinct; never infer one from another. Code or tests can prove implementation, not approval or release; a merge is not a production release unless the repository's release policy proves it.
- Never copy private local paths, personal or customer identifiers, or unnecessary source bodies into Octopad; prefer a safe repository link, public revision or redacted summary that proves the claim without exposing unrelated data.
- For a component several products share, follow [Store shared truth once](references/product-scope-and-seams.md#store-shared-truth-once).
- Before filing documentation debt, read [Documentation-debt Task](references/documentation-model.md#documentation-debt-task).
- For technical or user documentation, open the `technical-writing` skill; this skill governs Product Spec prose in [Write for the reader](#write-for-the-reader).
- For pull requests, `No documentation impact` receipts, release sync, rollbacks or Product Facts, open the `manage-product-delivery` skill.

- Before writing, confirm the connected organization, workspace and each repository and branch from current evidence. File a new page in its scope's Product folder.
- When a scope lacks a folder a skill names (Product, Market or Activity), create it with `page_folders(action: "create")` in that scope and say so.
  - In organization scope, only an owner or admin can create folders or set `folder_id`; another member creates an allowed Product or Market Overview without `folder_id` (it lands uncategorized) and tells the user where it is.
- Before you create, and before you declare something absent, search and read likely matches, not only titles. Before you write a negative, prove it.
- Reuse and link existing pages, streams, tasks, Decisions, repository docs and pull requests. Supersede or redirect a duplicate non-destructively, after preserving its unique facts and links; never delete content or overwrite history automatically.
- Administer templates, folders, links, classifications, drafts, parked ideas, routine sync, and safe metadata or link repair without asking, except in an audit alone. Record a direction already given without asking for it again.
- Beyond the method's confirmations, ask the user only for:
  - material ambiguity in product intent or a significant system boundary that would change the result;
  - an unresolved conflict over which source is authoritative. When it is explicit and affects this change, preserve both sources and ask, instead of choosing or rewriting either;
  - a consequential decision the normal product or repository review does not already handle;
  - deletion, irreversible overwrite, or another destructive consolidation.

## Administer the documentation system

For setup, audits, or creating, adopting, splitting, merging or substantially reshaping a documentation page (other than a spec's content):
- Shape each page per its type in [documentation model](references/documentation-model.md#contents).
- Set up via [Greenfield setup](references/lifecycle-playbooks.md#greenfield-setup) or [Existing-product setup](references/lifecycle-playbooks.md#existing-product-setup).
- For audits, read [Maintenance and audit](references/lifecycle-playbooks.md#maintenance-and-audit) before the first read of maintained content; inspect a bounded maintained set and report gaps without repairing anything (safe metadata and links included) unless asked.
- When owned product truth changes, update canonical records first, then pass affected downstream outputs to their owners ([Pass changes between owners](references/product-scope-and-seams.md#pass-changes-between-owners)).
