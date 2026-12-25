---
name: manage-product-delivery
description: "Use when drafting or updating a pull request body or syncing documentation with a pull request; before saying a change needs no documentation update; when a system ships, rolls back or retires; or when release notes, user documentation, a Product Fact or a marketing claim resting on one is drafted or revised. Owns PR documentation-impact receipts, Octopad-Task sync, release sync, rollbacks and Product Facts. Not for Product Specs, ideas or system limits (manage-product-documentation), prose craft (technical-writing) or marketing choices and copy (manage-product-marketing)."
---
Version: 1.1.0

# Manage Product Delivery

Read "Preserve lifecycle and product scope" at every opening. Before you act on a system that ships, rolls back or retires, write up a release or user documentation, claim `No documentation impact`, or judge or update product behavior, read the owning Product Spec as the `manage-product-documentation` skill, section "Work from product intent", sets.

## Preserve lifecycle and product scope

- Before selecting a document or proving `No documentation impact`, resolve affected products from current evidence and confirm the connected organization, workspace, repository and branch as the `manage-product-documentation` skill, sections "Work from product intent" and "Stop before writing", say; file Product Facts and release records in the scope's Product folder, reuse and link existing pages non-destructively, and ask the user on material boundary ambiguity, conflicting authorities, consequential decisions or destructive consolidation.

- Mark unknown facts `Unknown`, `Unverified` or with a documentation-debt marker and keep working. Never fabricate architecture, behavior, ownership, dates, metrics, source revisions, release state or customer evidence, nor a value to make a template look complete.
- Derive technical facts from current code and repository configuration when available. Never present an old observation as current.
- Keep `idea`, `explored`, `accepted`, `implemented`, `merged`, `released` and `retired` distinct; never infer one from another. A record that uses `proposed` or `approved` keeps its words, mapped explicitly to the same evidence boundary.
- Code or tests can prove implementation, not approval or release; a pull request, a proposed source revision; a merge, only that a revision reached its base branch. Mark behavior released or shipped only after you verify the repository's actual release policy and release evidence: a merge is not a production release unless that policy proves it.
- Attribute every lifecycle claim and Product Fact to its product; for a component several products share, keep one canonical source and advance deployment, activation, rollback, availability and claim scope separately per consuming product (the `manage-product-documentation` skill, section "Stop before writing").
- Never copy private local paths, personal or customer identifiers, or unnecessary source bodies into Octopad; prefer a safe repository link, public revision or redacted summary that proves the claim without exposing unrelated data.

This skill acts only while an AI runs: it cannot observe GitHub or update Octopad after the AI stops. Never claim it enables background synchronization: that needs a separately authorized event or automation trigger.

When a system ships, rolls back or retires (the delivery rule below decides whether its spec changes):
- At each release that reaches users, run the [Release sync](references/release-sync.md#release-sync) pass.
- On a rollback or correction, revise or retire current truth as [Rollbacks and history](references/release-sync.md#rollbacks-and-history) says.
- Pass what changed to [its other owners](#work-with-the-other-documentation-skills).

### The delivery rule

For every delivery, a pull request, a merge or a release:
- Record progress, pull requests, heads, tests, reviews, releases and implementation, merge and release states on Tasks, pull requests, release records and Product Facts; none changes a spec.
- Change a spec only when a need, the outcome, a direction, a choice, a promise or a non-goal changes, or a known limit is established or lifted, including when building reveals one. A version bump alone changes no spec.
- Before you edit a Product Spec, open the `manage-product-documentation` skill, section "Write for the reader".
- When a change needs no spec edit, still name the spec in the repository's documentation-impact mark.
- When a needed spec edit is blocked or must wait for a later event, such as a release reaching production, name there the spec, what it waits for and the task that makes the edit: create or reuse that task first, as the `octopad-planning-and-work-design` skill (section "Shaping the work") says. When the edit is blocked, that task is documentation-debt work.


## Pull requests

When you draft a pull request body, outlines and groundwork included, fix its `Octopad-Task:` line, or sync documentation with a pull request: the body records the change's documentation impact and ends with exactly one `Octopad-Task:` line holding the task's bare id taken from Octopad, never from a guess.
- Record the change's documentation impact in the PR body: the spec it names or changes, as [the delivery rule](#the-delivery-rule) says, or `No documentation impact` with the receipt in [Proving no documentation impact](#proving-no-documentation-impact).
- Put the `Octopad-Task:` line on its own line, outside comments, code blocks and quotations.
- Name a task with no open subtask: where the repository is linked to the workspace through Octopad's GitHub App, a merge into the default branch closes that task, and a task with an open subtask may wait in `pending_review`.
  - A deliverable that needs several pull requests is a parent with one subtask per pull request.
- A merge into any other branch, a test or pre-production one included, leaves the task open: name the task there too, never `none`, and again on the PR that carries that work into the default branch.
- Write `Octopad-Task: none: <reason>` only when no task applies.
- When the body leaves needed work for later, a spec edit that waits for production included, create or reuse its task first and name it beside that work, never in the `Octopad-Task:` line, as [the delivery rule](#the-delivery-rule) says.
- Before you hand the PR body over, check that it holds exactly one `Octopad-Task:` line.
- Once a pull request to the default branch is open and ready for review, set its task `pending_review`: where the repository is linked through Octopad's GitHub App, merging it closes the task, so get acceptance before the merge.
  - Where the repository is not linked through Octopad's GitHub App, close the task yourself with a completion comment once the pull request is merged.
  - In the same turn, read the task's **Linked tasks** and correct each one this change makes wrong: when a merge closes the task, no AI is there to check them.
- Determine documentation impact: `No documentation impact`, existing-system change, new system, or technical-only. Record it on the PR in the repository's normal way, naming affected documents or carrying the proven negative receipt. `technical-only` does not imply `No documentation impact` when durable architecture or an Engineering Reference changed.
- Link the existing Task to the PR through the `Octopad-Task:` line of its body, and a stream through the repository's normal fields; the spec's Direction links that Task or stream when it serves an accepted direction. To link an open pull request to its task, or to fix its line, edit the body (for example `gh pr edit`): where the repository is linked to the workspace through Octopad's GitHub App, Octopad reads the line again whenever the body changes.
- Record exact head and base revisions on the pull request or Task. Re-check after material drift.
- Change the Architecture Map only under its update rule (the `manage-product-documentation` skill, its reference `documentation-model.md`, section "Architecture Map").
- Verify coverage as the `manage-product-documentation` skill, section "Work from product intent", says, using code, tests and the actual diff rather than the PR description alone.
- Draft pre-release user documentation or release notes when useful, as [Downstream documents](references/release-sync.md#downstream-documents) says.
- When evidence remains missing, mark the update stale or unverified and create or reuse documentation-debt work (the `manage-product-documentation` skill, section "Stop before writing").

Follow repository review and merge controls. This skill grants no merge authority and creates no separate approval system.

## Proving no documentation impact

A `No documentation impact` claim covers the maintained set of every affected product. Search alone, or an inventory of the wrong product, proves nothing. Prove it and write the receipt beside the claim:
1. Harvest terms from the changed lines and each touched file's header comments.
2. List that maintained set without a title filter and read its descriptions or summaries.
3. Open likely candidates, and supplement the inventory with search over the harvested names and product terms.
4. Record the receipt on one line: affected product or products, terms searched, pages inventoried, candidates read or `no candidate`, and either the document the change cites or `the change cites no document`.
- When behavior changed while no page owns it, that is a gap: record one documentation-debt item instead of closing the question.

## Release notes, user docs and Product Facts

When release notes, user documentation, a Product Fact or a marketing claim resting on one is drafted or revised:
- The Product Fact rule: before you draft, create or activate a Product Fact or a marketing claim, read evidence competent to prove its exact claim, product scope and state, as [Product Facts](references/release-sync.md#product-facts) defines it; without it, create no Fact or dependent approved copy, and name the gap.
- Draft and reconcile user documentation and release notes, pre-release drafts included, as [Downstream documents](references/release-sync.md#downstream-documents) says, opening the `technical-writing` skill for prose craft and keeping every review the product or repository requires.

## Work with the other documentation skills

- This skill owns delivery sync, release truth, Product Facts and each Product Overview's `offer_and_availability` key; `manage-product-documentation` owns Product Specs, Architecture Maps, Product Maps and the rest of each Product Overview; `manage-product-marketing` owns each Product Overview's Marketing section (ICP, positioning, pricing, approved claims).
- For a pure marketing request, draft nothing in this skill: open the `manage-product-marketing` skill when available, or name that owner and hand it over without inventing copy.

When owned product truth changes:
1. Update this skill's canonical records.
2. Apply the [Product Fact rule](#release-notes-user-docs-and-product-facts) before writing `offer_and_availability`; update that Product Overview key in the same turn when the change alters it (each owner updates its own At a glance keys in the same turn; the server composes the Organization Overview from them).
3. Identify every affected downstream output and hand each one to its owner: when that owner's skill is available, the same request authorizes the downstream edit and its own gates are satisfied, open that skill and continue; otherwise leave a precise handoff naming the changed source and affected output. A handoff does not grant access or mutation authority. On a correction or rollback, leave the Fact-to-output dependency visible so affected messages can be reviewed without rewriting unrelated products or outputs.

