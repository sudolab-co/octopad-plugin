# Limited-tier features

These procedures apply only to organizations whose `crm_status` lists the corresponding octobot feature.

## Scout and Enrich

- Where the organization has Scout, an approved scout batch adds every candidate in it, unless you pass `candidate_ids`.
- Where the organization has Enrich, for an Enrich run on contacts that targets a segment, the spend `crm_runs` states counts `max_records` contacts. Run a `dry_run` first: its summary, read with `crm_runs` `get`, says how many contacts it would really enrich, often fewer. Email alone is often enough to buy.
- Where the organization has Scout and Enrich, on Octopad's FullEnrich access they bill Octopad credits: Scout per candidate it proposes, Enrich per value it finds (an email, a phone or a company's details), never for a value not found. A real launch there sets aside the most the run may spend before it starts. On the organization's own FullEnrich key they spend no Octopad credits.

## Octopad's own sending

- Octopad's own sending exists only for some organizations: `crm_outreach_send` (one approved draft or every approved draft of a run) and `crm_send_config`. It stays a rehearsal until a workspace admin makes the workspace live there.
  - Before such a send, say whether it will really go out.

## Source sync

- Where the organization has source sync, an organization owner or admin registers the source once with `crm_source_sync`, declaring the fields it owns. Ask the user for the type of each owned custom field the workspace lacks before declaring it in `custom_fields`.
  - Then send the full current state as a snapshot in parts; if a part is refused as too large, split it smaller.
  - Sync with `dry_run` first and show the user the plan.
- A customer's own software pushing on its own schedule: where the organization has source sync, an organization owner or admin sets the connection up in the app, and its token is shown to them once.
- Where the organization has source sync:
  - Two active sources of one workspace never own the same field of the same record kind, and registration refuses the overlap.
  - When registration refuses overlapping field ownership, leave the overlapping field out, or ask an owner or admin to disable the source that owns it.
  - When a source's value differs from a value a person set, the difference waits as a `crm_actions` proposal for a person's decision: tell the user it is there.
