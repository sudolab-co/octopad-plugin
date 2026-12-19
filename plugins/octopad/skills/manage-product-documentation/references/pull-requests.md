# Pull requests

## Pull request and delivery sync

The PR body rules, `No documentation impact` receipt and step 3 (`pending_review` and **Linked tasks**) live in [Pull requests](../SKILL.md#pull-requests) and [Stop before writing](../SKILL.md#stop-before-writing).

1. Determine documentation impact: `No documentation impact`, existing-system change, new system, or technical-only. Record it on the PR in the repository's normal way, naming affected documents or carrying the proven negative receipt. `technical-only` does not imply `No documentation impact` when durable architecture or an Engineering Reference changed.
2. Link the existing Task to the PR through the `Octopad-Task:` line of its body, and a stream through the repository's normal fields; the spec's Direction links that Task or stream when it serves an accepted direction. To link an open pull request to its task, or to fix its line, edit the body (for example `gh pr edit`): where the repository is linked to the workspace through Octopad's GitHub App, Octopad reads the line again whenever the body changes.
3. Set the task `pending_review` and check its **Linked tasks** as [Pull requests](../SKILL.md#pull-requests) says.
4. Record exact head and base revisions on the pull request or Task. Re-check after material drift.
5. Change the Architecture Map only under [its rule](documentation-model.md#architecture-map).
6. Verify coverage as [Work from product intent](../SKILL.md#work-from-product-intent) says, using code, tests and the actual diff rather than the PR description alone.
7. Draft pre-release user documentation or release notes when useful, as [Downstream documents](lifecycle-playbooks.md#downstream-documents) says.
8. When evidence remains missing, mark the update stale or unverified and create or reuse documentation-debt work.

Follow repository review and merge controls. This skill grants no merge authority and creates no separate approval system.
