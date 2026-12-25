# Release sync, rollbacks and Product Facts

## Contents

- Release sync
- Downstream documents
- Rollbacks and history
- Product Facts

## Release sync

- Run one full pass per release, when changes actually reach users; end it with updated docs or named debt, never a silent skip.
- Keep one durable record per release, a release page or runbook entry: step 9 writes it, and step 2 reads the previous one.
- On the first pass ever, no previous record exists: bound on the oldest evidence you can verify, and say so.

1. Verify the repository's release policy, exact released revision, and included changes. If that policy explicitly proves that merge equals release, record the policy as evidence; otherwise keep merge and release separate.
2. Bound the release window. Read the boundary the previous release pass recorded: an exact revision, or failing that a date resolved to a revision. Collect every change between that boundary and this release's exact revision. Never bound on a moving branch head or a bare date; a date boundary silently drops same-day changes. When the boundary is imprecise, over-collect toward the older side and say so in the closing record: a duplicate is visible, a dropped change is not.
3. Consume each change's documentation-impact mark when the delivery workflow records one:
   - a mark that names a task for an edit waiting on this release: make the edit, then close that task;
   - a mark naming a maintained doc: put that doc on the update list, with the change as evidence;
   - an explicit `No documentation impact`: recheck it against the diff and its receipt;
   - a missing or wrong owner: adopt or create the smallest authorized owner when the evidence is sufficient; otherwise file documentation debt;
   - a mark naming another family's doc: a handoff, not an edit order.
4. Re-read each affected draft against released code and observed product behavior when available.
5. Edit a spec only as [the delivery rule](../SKILL.md#the-delivery-rule) allows, after opening the `manage-product-documentation` skill, section "Write for the reader": fold what the release settled into Choices or Promises and remove the Direction line once nothing in it is still ahead. Check the Architecture Map against the released changes under its update rule (the `manage-product-documentation` skill, its reference `documentation-model.md`, section "Architecture Map"), and edit it only where a component, a connection, a data store or external service, a code home or the release model changed; the release's history stays on its record (step 9).
6. Keep unverified claims out of shipped truth. Track them as documentation debt.
7. Resolve and open each existing product authority affected by the release, including the Product Map and any Product Facts whose dependencies moved. A Product Facts page is born only with the first substantiated public claim; its prior absence is normal. Create or adopt a missing ordinary owner when the released evidence and session authority support it, or record the exact gap. Only a document the product context explicitly marks as locked requires exact before/after approval before editing.
8. Reconcile pre-release user documentation or release notes against verified released evidence before removing their label. Draft or revise Product Facts here. Hand marketing claims and final marketing wording to `manage-product-marketing`. Preserve every review and publication gate.
9. Close the loop on the release record: the boundary covered and this release's exact revision (the next pass's lower bound), each doc updated with its evidence, the outcome for each product authority of step 7 (not needed, validated and applied, pending task, or escalated), and a link to the documentation-debt work.


## Downstream documents

For user docs, release notes, and Product Facts, plus handoffs to marketing:

1. Route marketing claims and final marketing wording to `manage-product-marketing` with the Product Facts as inputs.
2. Verify every capability, limit, outcome, compatibility statement, and metric.
3. Separate current behavior from future intent. Exclude internal implementation detail unless the audience needs it.
4. Before release, base a user-documentation or release-note draft on approved, implemented or merged evidence only when it stays clearly labeled pre-release and cites the exact source revision; never write it as shipped wording, a Product Fact or a marketing claim.
5. Draft the smallest audience-appropriate change and retain source links in the working artifact when possible.
6. Reconcile every pre-release draft after release, before it is published.

## Rollbacks and history

- When a rollback changes current truth for the affected product, revise or retire its current Product Facts, released behavior, user docs and release notes using the rollback evidence, while preserving the version history.
- Archive a whole page only when its owning question or product is obsolete; do not archive a still-current spec merely because one claim stopped being true.

## Product Facts

Evidence competent for a Fact, which the Product Fact rule ([Release notes, user docs and Product Facts](../SKILL.md#release-notes-user-docs-and-product-facts)) requires, retrieved or supplied:
- A claim of shipped or released behavior, or of software's current capabilities or availability, needs verified release evidence, whether or not its wording mentions a release.
- A fact about a non-software offer, service or physical specification needs the relevant authoritative decision, service record or technical evidence for its exact state; approval or validation alone proves neither availability nor launch.
- A named artifact, or an assurance that evidence is available, is a pointer, not proof.

- Give each Fact:
  - exact claimable wording;
  - dated evidence, verified state and product scope;
  - tier, region, platform, or other limits;
  - wording constraints;
  - owner;
  - re-review trigger;
  - status: `active`, `retired`, or `superseded`.
- Never put roadmap intent or `coming soon` in Product Facts.
- Give the Product Facts page a verification section, and keep published user documentation's in the release record: one line per group of claims checked together, naming scope, source and exact revision, date, method and limits. A new check replaces only the lines it covers.
- On correction or rollback, revise or retire current truth and preserve the version history, as [Rollbacks and history](#rollbacks-and-history) says.
