# Product documentation lifecycle playbooks

## Contents

- Greenfield setup
- Existing-product setup
- Brainstorm and design maturity, with Parking
- Implementation context retrieval
- Maintenance and audit

## Greenfield setup

Use when there is no product documentation, repository, or established system model. Begin this setup only after the user explicitly asks to establish product documentation or a substantive design discussion needs its first owner; a passing idea alone is not setup authority.

1. Confirm the product, users, problem, and current evidence state from the conversation. Ask only about a material missing boundary or intent.
2. Create the [Product Map](documentation-model.md#product-map) index, filed as [Stop before writing](../SKILL.md#stop-before-writing) says, one line per known feature. Do not invent milestones, architecture, integrations, or implementation choices.
3. Reuse the user's stream and Tasks or create only the finite execution work the normal workflow needs. Link that work to the owning Product Spec created or adopted under [Capture exploration without waiting for a build decision](../SKILL.md#capture-exploration-without-waiting-for-a-build-decision).
4. Do not create an Architecture Map as if architecture exists: before code exists, retain only confirmed technical constraints or Decisions, and create the map once code gives evidence of stable architecture, under [its rule](documentation-model.md#architecture-map).

## Existing-product setup

Use before creating structure for a product that already has code, docs, or Octopad history.

1. Bound the inventory: connected Octopad organization and workspaces, repositories, default and release branches, docs locations, and active streams.
2. Search Octopad Pages, Tasks, streams, and Decisions by product terms and likely synonyms. Read candidate bodies and links before judging duplicates.
3. Inspect repository READMEs, docs indexes, architecture records, contribution rules, release policy, and current code structure. Treat stale or generated docs as time-bounded evidence, never as current truth on their own.
4. Build a temporary adoption table: artifact, current authority, evidence revision, model destination, duplicate or conflict, and action.
5. Designate or reshape one Product Map for this product documentation set. Adopt existing product or feature docs as evolving Product Specs when they already own coherent system boundaries.
6. Preserve useful unique content and inbound links before consolidation, by redirects, superseded markers, or links by default.
7. Adopt one credible architecture overview wherever it already lives, and record that home. Otherwise create the smallest canonical Architecture Map from verified code and configuration, in the home [its rule](documentation-model.md#architecture-map) sets.
8. Link existing streams, Tasks, Decisions, PRs, and docs. Do not recreate completed history or replace an Octoplan task graph with a documentation-owned plan.
9. Mark conflicts, gaps, and unverifiable claims as documentation debt. Ask about authority only when evidence and normal review cannot resolve it.

## Brainstorm and design maturity

Classify impact continuously without making the conversation feel like a form, and make the smallest useful update for the class:

- `No documentation impact`: a rejected or abandoned idea, or work outside product documentation. Create no documentation artifact, not even a parked idea line.
- `existing-system change`: idea, explored, accepted, or later behavior inside a known system boundary. Update the evolving Product Spec, an unaccepted idea in Ideas and accepted intent in its section, and link the existing execution work.
- `new system`: substantive design establishing a new coherent capability or responsibility, beginning at `idea`.
- `technical-only`: implementation or operational work with no product behavior change. Update the Architecture Map only under [its rule](documentation-model.md#architecture-map), and a targeted Engineering Reference only when the change creates durable, non-derivable knowledge.

If the product or system boundary remains materially ambiguous after reading current context, ask one focused question and continue unaffected organization work.

### Parking

- Write one `[idea <date>]` line per idea, as [Spec sections](documentation-model.md#spec-sections) formats it:
  - in the Ideas of the Product Spec it concerns;
  - or, when it concerns no existing system yet, on the product documentation set's single [Ideas page](documentation-model.md#ideas-page); move the line to that system's spec once one exists.
- Creating that page on first use and linking it from the Product Map is part of parking, not a separate authority.
- Add no owner, priority, status, origin or rationale.
- Never park an idea the user turned down or dropped.
- A line leaves the list when the idea is committed, where ordinary commitment handling takes over, or when the user rejects it:
  - remove it rather than replacing it with a rejected or abandoned line, and record a rejection's reason in a Decision;
  - update its `idea` task in the same turn:
    - **Accepted:** rewrite its title and description for the build, remove its `idea` tag and set it `todo`; keep its working page.
    - **Accepted, with several top-level tasks or a stream:** as above, for laying them out as the `octopad-planning-and-work-design` skill says; link the working page to each task that needs it, then set this task `done`.
    - **Dropped:** set it `cancelled`.
- Moving or removing a parked line, or dropping an emptied section, is routine list maintenance, not the content deletion that needs the user's confirmation.
- Before a Product Map exists, park the idea in the Product Spec it concerns when one exists; otherwise file it as an `on_hold` task tagged `idea` with no date, or reuse the one already filed, say where, and follow the setup playbooks.

## Implementation context retrieval

1. Establish the affected system, intended outcome and reading scope as [Work from product intent](../SKILL.md#work-from-product-intent) says.
2. Add the applicable Behavioral Contract clauses and active Task to that product context. When the change touches more than one system, or a connection, data store or external service, read the Architecture Map's components and connections before you choose an approach.
3. Inspect current code for files, symbols, imports, dependencies, tests, schemas, and runtime configuration. Prefer current derivation over stored inventories.
4. Carry forward exact source and documentation revisions.
5. Put new enforceable behavior in executable checks where feasible. Update prose only for durable knowledge or user behavior.

Do not load every Product Spec or the whole repository merely because the Product Map links to them. A context load that makes no product choice takes only the smallest slice needed.

## Maintenance and audit

An audit alone changes no page: steps 3 to 7 then list what they would change, applied only once the request asks for repairs. Step 8 still files the debt.

1. Verify the Product Map points to one current spec per significant system and, when architecture exists, one canonical Architecture Map.
2. Check links, ownership metadata, and, where a page carries them, lifecycle labels, source revisions and last-verification times.
3. Repair safe metadata and broken links directly when the correct target is unambiguous.
4. For each page you will change, check intent and coverage as [Work from product intent](../SKILL.md#work-from-product-intent) says. Check a spec against the requests and Decisions it rests on, never rewritten to match code: an accepted promise not yet built stays, its gap a Task. Check each Known limits line against its source and newer evidence. Compare other pages' claims with current code, release evidence, Decisions and user-facing behavior; mark unsupported claims stale or unverified instead of guessing.
5. Consolidate duplicates only after preserving unique knowledge and history.
6. Review parked ideas and the Ideas page. Propose removing lines whose problem has lapsed, in one batch; do not remove them silently.
7. Check each spec against [What a spec holds](../SKILL.md#what-a-spec-holds) and [Spec sections](documentation-model.md#spec-sections): a spec, section or bullet past its size, code blocks or source-code paths in prose, inline dates outside Known limits and Ideas, `###` subheadings in flat sections, lines the "Keep a line only if" rule rejects, vague unobservable promises, content that belongs elsewhere, duplicates, undecided points not marked `[open]`, and several elements without a subsection each. Prune under [the preservation rule](../SKILL.md#when-content-leaves-a-spec-or-an-architecture-map), and test whether an oversized spec splits at a capability boundary ([Product Spec](documentation-model.md#product-spec)). Check the Architecture Map against [its rule](documentation-model.md#architecture-map) the same way: lines that belong elsewhere, and its length.
8. Create or reuse one bounded [documentation-debt Task](documentation-model.md#documentation-debt-task) for related missing evidence, unresolved conflicts, or substantial rewrites.
9. Report repairs, remaining uncertainty, and the evidence needed to resolve it.

