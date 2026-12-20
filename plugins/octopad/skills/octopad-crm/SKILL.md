---
name: octopad-crm
description: "Use when the user wants the CRM on, or where the CRM is on: when a customer's contact, company or deal comes up; what a customer did or said is to be recorded; drafts, proposals or quarantined identities wait for a decision; an octobot is launched or followed; an approved draft is sent or its reply comes in; the distill is read or changed; or records are imported or synced. Not for competitors or market-wide customer voice (manage-market-intelligence)."
---
Version: 3.2.0

# Before anything

- The CRM exists only in a workspace where it is switched on and the user is a member:
  - to find a CRM workspace, look for the `_(CRM)_` mark that `list_workspaces` puts after its name;
  - to know whether the CRM is on in a workspace, and which octobot features the organization has, call `crm_status`: its answer settles it, even where the mark is missing.
- When a CRM tool refuses, or is not offered, outside such a workspace, treat that as the answer, not as a fault to work around.
- When the user wants the CRM on, send them to the workspace's Settings, under Modules (on the desktop: Settings, General, Modules), where an owner or admin of the organization turns it on: no tool does it. Once on, it cannot be turned off.
- After it is turned on, each person reconnects their AI to see the CRM tools.
- Never report the CRM as on until `crm_status` says so.
- When you set up the CRM, switch Deals off with `crm_pipeline_stages` `set_deals_enabled` for a team that follows no sales discussions through stages to won or lost, such as a product tracking its own users or a network of contacts with no sales to follow.
- The CRM tools come in three sets:
  - record tools, in every CRM workspace: `crm_contacts`, `crm_companies`, `crm_deals`, `crm_search`, `crm_segments`, `crm_pipeline_stages`, `crm_fields`, `crm_contact_companies`, `crm_record` and `crm_status`;
  - octobot tools, once Octopad opens them to the organization: `crm_runs`, `crm_outreach`, `crm_actions` and `crm_signals`;
  - more octobot features, for some organizations only: `crm_status` lists the ones this organization has.
- When a tool or action is missing or refused, use the fallback this skill names, say once that the rest is not available to this organization, and never report the absence as an error.

# Reading a customer

- Read a contact's card (its current AI summary) first, then its brief and recent entries.
- Read a company's or deal's brief and latest hand-off: they have no card.
- Read them with `build_context` in contact, company or opportunity mode; read the whole brief with `crm_record` `get_brief` and the recent entries with `list_entries`.
- Read a campaign or list in one batch (`build_context` with `ids`, up to 200 records), never one record at a time.
- When you report what a contact's card says, say how fresh it is: its `**Card:**` line gives the date it was distilled, and an `**Out of date:**` line says why it may no longer hold.
- Report a stale or missing card as such; never pass it off as current understanding.
- When a read returns nothing, reaches a record you cannot open, or fails for part of a batch, say so plainly; none of them means the customer does not exist.

# Writing about a customer

Put each kind of fact in its one home:

- When something happened, such as a reply, a meeting or an event in another system, write it as a signal with `crm_signals`. Without `crm_signals`, append an entry of type `activity` with `crm_record` `append_entry`.
- Write a note, a finding or a hand-off as an entry with `crm_record` `append_entry`.
- To correct an entry, append a new one.
- On a hand-off, set `handoff_to`.
- Write what the team now understands about the customer, its strategy or the next action in the brief, with `crm_record` `upsert_brief`.
- Change the brief only when that understanding really changed; put routine events in fields and signals.
- Write a field on the record with `crm_contacts`, `crm_companies` or `crm_deals`: `update` for one record, `batch_update` for many in one call.
- When a customer's own words come up that someone outside this conversation will need, keep them on their record in the same turn, without asking: append an entry of type `note` that quotes the words that matter, with who said them, where and when (unknown if you do not know). A personal or sensitive remark is the exception: record only what the work needs, such as a new date. When the customer's words change what the team understands, update the brief too.
- When their words establish something beyond that customer, record that too, citing the customer and the date: open the `octopad-knowledge-evidence` skill, section "Where knowledge is written".
- When a customer you hear about has no record, search for it with `crm_search` first; when it finds none, create the record without asking (`crm_contacts` or `crm_companies` `create`), file what the customer said or did on it, and say so in your recap at the end of the exchange.

# Who owns a value

- Treat a value a person entered or approved as theirs: replace it only on your member's explicit instruction, and say whose value it replaces.
- When your evidence disagrees with such a value, say so and let a person decide.
- Your confidence never authorizes a write.
- Never write a placeholder, a guess or a vendor's filler value as a record value.
- Fill a record from outside sources only when the user asks.

# Acting for the user

- When an octobot's proposal, an outreach draft or a quarantined identity waits for a decision, decide only as the member you act for tells you. One instruction can cover a whole queue.
- Approve or reject proposals with `crm_actions` `decide`. Where the organization has it, resolve quarantined identities with `crm_actions` `resolve_identity`.
- Approve or reject outreach drafts with `crm_outreach` `approve`, or `reject` with a `reason`, only as the member instructs.
- Before a bulk decision, list what is pending, and say what an approval does when it is not obvious:
  - an approved outreach batch approves its drafts, and Octopad sends none of them: send each as "Sending an approved draft" below says;
  - where the organization has Scout, an approved scout batch adds every candidate in it, unless you pass `candidate_ids`.
- A member's approval of a draft covers its send: send that exact draft once, without asking again; when the user approves it in this conversation, send it then. Leave unsent a draft the approval did not cover. Never send a draft whose contact was deleted.
- When a task's work produces a reply to a customer written by hand, submit it for member approval through that task's `tasks` `review_draft`, not `crm_outreach` `draft` (which launches a prospect run), and send it only after a member approves that exact draft.
- An agent key is not a person. A connection that uses an agent key:
  - may list drafts, read an approved one in full, send it with its own mail tool when its instruction asks it to, and record the send and the reply;
  - may not approve or reject a draft, decide a proposal, resolve a quarantined identity or switch a contact's AI summary, and never uses Octopad's own sending: those wait for the member, from their own connected AI or in the CRM screens.
- Archive a record only on explicit instruction.
- When a create or a sync is refused because the organization reached its record allowance, tell the user how to raise it, as the refusal says. Never delete or archive records to make room.

# Octobots, outreach, the distill and imports

- Get the user's confirmation before a paid octobot launch: `crm_runs` `launch` other than a dry run, or `crm_outreach` `draft`. When the call asks the user, their answer there is their confirmation; otherwise confirm in chat first, as the tool's `action` text says.
- Where the organization has Enrich, ask which values (`fields`) to buy when the user's request does not say.
- Make a change that adds model spend only when the user asks for it in chat, and tell them its cost: before the change when you propose it, otherwise with its result. These changes are:
  - turning the nightly distill on or raising its cap (`crm_runs` `set_schedule`);
  - saving or restoring directions (`crm_runs` `set_directions`, `restore_directions`);
  - a re-fold request (`crm_runs` `request_refold`) or switching a field's re-fold flag (`crm_fields` `set_refold`);
  - a distill preview (`crm_runs` `preview_distill`).
- Never ask for a sync token in chat, and never paste one anywhere.
- When a person asks not to be summarized, call `crm_contacts` `update` with `ai_summary_off: true`. The record's brief stays readable and embedded, so never restate the withheld summary there.
- Where the workspace's outreach privacy gate is on, never pick prospect contacts by a fact the gate withholds from outreach (the `crm_runs` and `crm_outreach` descriptions name them), the AI-summary switch or a distill answer:
  - a prospect run on a segment that filters on them is refused, dry runs included;
  - never launch on the contacts the same filter returns through `crm_search`, `crm_contacts` `list` or `crm_segments` `run`, or pick outreach contacts by those facts another way.

## Running octobots

- Start a run with `crm_runs` `launch`, or with `crm_outreach` `draft`, which creates the same prospect run. Rehearse a real run first with `dry_run`, which calls no model, writes nothing and takes nothing from the daily budget.
- Where the organization has Enrich, for an Enrich run on contacts that targets a segment, the spend `crm_runs` states counts `max_records` contacts. Run a `dry_run` first: its summary, read with `crm_runs` `get`, says how many contacts it would really enrich, often fewer. Email alone is often enough to buy.
- Cost:
  - Distill and Prospect make one model call per contact folded or drafted, counted against the organization's daily budget, with Octopad's model spend shown as an estimate (not a charge to the organization).
  - Where the organization has Scout and Enrich, on Octopad's FullEnrich access they bill Octopad credits: Scout per candidate it proposes, Enrich per value it finds (an email, a phone or a company's details), never for a value not found. A real launch there sets aside the most the run may spend before it starts. On the organization's own FullEnrich key they spend no Octopad credits.
- Daily budget: each organization has a daily budget for Distill and Prospect model calls, counted in contacts per UTC day, 200 unless Octopad set another.
  - A distill or prospect launch reserves its contacts as `crm_runs` `max_records` states, a preview reserves 3, and the nightly distill takes from the same budget. Nothing is refunded when a run does less than it reserved.
  - Past the budget, a launch or preview is refused and nothing is created or spent.
- Before you report a run that did nothing, read its summary with `crm_runs` `get`:
  - `pending` means it waits for Octopad's runner: check again later.
  - A distill run folds only the contacts that are due. "No contact target due a fold" means each was up to date, had nothing to summarize yet, had its AI summary off or was no longer a live contact.

## Sending an approved draft

1. With a separately authorized mail tool, read the approved draft in full with `crm_outreach` `get`, send exactly its subject and body to its recipient, then record the send with `mark_sent` and the message id the mail tool returned.
2. Without a mail tool of your own, give the user the text to send from their own mailbox; once it went out, they mark it sent on the CRM Outreach page, or give you the message id to record with `mark_sent`.

- A reply comes back to the mailbox that sent the email, never to Octopad. When the user's mail shows one, record it with `crm_outreach` `record_reply`.
- A reply to an email that has no draft is a signal or an entry.
- A message sent outside a draft is recorded afterwards:
  - where the organization has `crm_interventions`, record it there; a reply to a recorded intervention is its `responded` phase, which already writes the signal;
  - elsewhere, write it as a signal or an entry;
  - a call or a message on another channel is a signal or an entry.
- Octopad's own sending exists only for some organizations: `crm_outreach_send` (one approved draft or every approved draft of a run) and `crm_send_config`. It stays a rehearsal until a workspace admin makes the workspace live there.
  - Before such a send, say whether it will really go out.

## Running the distill

The distill writes each contact's card: its summary and the answers to the workspace's questions. Run its settings for the user through these tools rather than sending them to the settings page.

- Directions and questions: read them with `crm_runs` `get_directions`. Before saving a change, offer to try it with `preview_distill`. Save with `set_directions` on the user's instruction, the directions and every question in one save. Restore an earlier version with `restore_directions`, at the cost of a save.
- While the nightly switch (`crm_runs` `get_schedule`) is off, nothing is folded on a schedule, so a requested re-fold waits.
- Which field changes re-fold a summary: `crm_fields` `set_refold`.
- Re-fold later or now: `crm_runs` `request_refold` queues a re-fold of the chosen contacts for the nightly job; `crm_runs` `launch` with kind `distill` folds now and draws from the daily budget at once. Leave anything that can wait to the nightly job.

## Bringing records in from another system

- A handful of records: create or update them with `crm_contacts`, `crm_companies` or `crm_deals`; `batch_update` covers many at once.
- A larger import, or a system kept in step over time:
  - Where the organization has source sync, an organization owner or admin registers the source once with `crm_source_sync`, declaring the fields it owns. Ask the user for the type of each owned custom field the workspace lacks before declaring it in `custom_fields`.
    - Then send the full current state as a snapshot in parts; if a part is refused as too large, split it smaller.
    - Sync with `dry_run` first and show the user the plan.
  - Without source sync, use the record tools.
- A customer's own software pushing on its own schedule: where the organization has source sync, an organization owner or admin sets the connection up in the app, and its token is shown to them once.
- Where the organization has source sync:
  - Two active sources of one workspace never own the same field of the same record kind, and registration refuses the overlap.
  - When registration refuses overlapping field ownership, leave the overlapping field out, or ask an owner or admin to disable the source that owns it.
  - When a source's value differs from a value a person set, the difference waits as a `crm_actions` proposal for a person's decision: tell the user it is there.

# Linking customers to work

- When a customer raises an issue, create a task for it in the workspace that owns that work.
- Name the record in the task, and append an entry on the record that names the task.
- Move the specific item into the task, never access to the CRM.
- Put customer data into the task only as far as the work needs it.
- Send a reply to the customer that comes out of that work as "Acting for the user" says.
