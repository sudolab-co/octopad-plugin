---
name: octopad-knowledge-evidence
description: "Use when a conversation surfaces something someone outside the current task or conversation will need: a decision, a key fact, a risk, an open question, what a customer's words establish beyond that customer, or how a system works as an analysis establishes it. Also when new evidence changes something recorded, the user shares a file or document, a page or file is written or linked, you tag a page or file, or two sources disagree; before saying whether something is on record or answering a question about what is recorded; and when the user asks to audit or clean up Key Information. Chooses where each item goes and how a claim about the corpus is proved. Not for spec content (manage-product-documentation) or one customer's facts (octopad-crm)."
---
Version: 5.2.0

# Where knowledge is written

Choose where each piece of durable workspace context belongs:

- `knowledge`: what someone outside the current task or conversation will need, each as one atomic item: a fact others will rely on, a choice that binds work beyond its task, a question no open task will settle, or an uncertain harm.
- `pages`: reference that outlives the effort, such as how a system is built or what a meeting settled.
- `files`: authoritative documents, such as statutes, contracts, price grids and signed quotes.

- When a conversation surfaces something someone outside this task or conversation will need, record it in the same turn without asking, in one update to the item that owns it, with scope, source and source date ("unknown" when you do not know).
- When the user asked only for an analysis or to change nothing, record such a thing all the same, without asking: it changes nothing they asked you to leave alone. While the work runs, keep its findings on a working page of the task or stream it serves; when it ends, move the lasting ones to their home, such as a decision, a fact or a risk.
- Keep on the task what only this task needs, and checks, receipts, approvals, blockers and notes about your own tools; with no task, keep those in chat.
- File a fixable gap as a task.
- Keep a customer's own words with their source: their CRM record where the CRM is on, otherwise the task or working page of the work that heard them.
- Record beyond that customer only what their words establish beyond them, citing the customer and the date:
  - as Key Information;
  - or as market voice, what customers say about the market or one competitor, on the market report or that competitor's page or entry: open the `manage-market-intelligence` skill, section "The pages", for how.
- In a date field, put the bare day the user means.

- Never keep or offer research or analysis for one decision as an ordinary page: cite the decisive sources in that Decision's rationale.
- Put material later sessions need for bounded work on a working page of its real task or active stream.
- Open each working page with one line on what it is for, then organize it by that purpose: a research by question, sources and findings; a test by protocol, runs and verdict; a design by options, criteria and choice.
- Write each finding with the conditions it holds under and its exact reference. When a finding changes, edit it in place.
- Write a next step on a working page only when no field of its task or stream gives it.
- Move lasting findings to their proper home: Key Information, a reference page, or an open task they inform.
- When you record a limit of a product system that whoever designs or judges it must take into account, open the `manage-product-documentation` skill, section "Record what work establishes about a system", and put the limit where it says, never on the working page.
- When lasting knowledge has no home, create one (a page, in the folder that fits if one does, or Key Information) and say where.

Octopad keeps only processed information. Raw material is a source not yet worked down to what matters: a transcript, a recording, an export, an email thread, a screenshot of messages, the full output of a research or an analysis.
- Record what matters from it, and tell the user you kept the extract, not the original.
- With each extract, keep a pointer to the original where one exists and is permitted; otherwise label the extract unverified.
- Advise keeping the original outside Octopad, linked from the work it serves. When a drive of the user's is connected to you, offer to put it there.
- When the user asks to keep the original in Octopad, keep it and say where. In the same reply, tell them that Octopad is made for processed information and that raw material would fill its memory with noise, and advise keeping it outside, linked from the work.

When the user hands over an authoritative document, keep it in the turn it arrives:
1. When its home is not obvious, work it out first.
2. Put it into `files`.
3. Attach it to the task it belongs to.

Wire what belongs together:
- a page or a file onto the task it informs;
- a Key Information item, through its `links`, onto what it bears on (concerns: a task, page, stream, goal or file), what it comes from (source) and the task that settles it (closed_by), each with a one-line reason;
- one task onto another: `depends_on` when one waits on the other, otherwise a link (kind `link`) when the `octopad-planning-and-work-design` skill (section "Links between pieces of work") calls for one; each with a one-line reason.

When a decision you record changes a task or a stream, open the `octopad-planning-and-work-design` skill, section "Links between pieces of work", and check that task's or stream's links in this turn.

# Reviewing working pages when work ends

- When you set a task `pending_review`, `done` or `cancelled`, or a stream `completed` or `cancelled`, review each of its working pages:
  1. Move each finding later work needs to its home, and read that home back.
  2. Point each record that cites the page to that home.
  3. Keep as an ordinary page each working page that is, as a whole, reference that outlives the effort: `pages` `update` with `working_page: false`.
  4. Tell the user what moved where.
  5. Record the review with `working_pages: "reviewed"` in the task's or stream's update.
- When open tasks still need a working page as a whole, such as the design they build, leave it a working page: link it to each of them with `page_ids` and skip steps 1 to 3 for it. It counts as a page you kept: never move it to the trash or to Archive. Octopad keeps a reviewed page out of the trash while another task links it.
- When a delivery ends inside a stream that goes on, review only that delivery's own pages, skip step 5, and move each page you did not keep to the trash with `pages` `delete`. Leave the stream and its other work active.
- Where `working_pages` offers no `"reviewed"`, archive each working page you did not keep, instead of step 5 or the trash: `pages` `update` with `folder_id` set to the Archive folder.
- When the work reopens, take the pages it needs out of Archive, or out of the trash with `pages` `restore`.

# Keeping knowledge true

- When new evidence, or anything you write or read, changes a recorded item (such as a later decision, merged or shipped work, the code, an ended effort or a moved value), update it once, in the same turn, with the evidence and the status it should now have.
- Keep what was reported, proposed and decided apart, and never record a report as verified.
- When you check a fact and find it still true, save it with `mark_verified: true`, edited or not.
- When the running code contradicts a fact, or a path or a name in a decision, update the item to follow the code.
- The code, its commit or pull request and their author show what was built, not who chose it. On that ground alone, neither supersede nor reverse a decision: it keeps its choice until a source records the new choice and its chooser.
- Without such a source, ask the user which holds, for each decision on its own, never through a cleanup batch's confirmation.
- When the user confirms a choice still holds, create or reuse the task that brings the code in line with that choice.
- Update a fact in place.
- Close a question only on a complete answer:
  - on a partial answer, keep it open with what is settled in its text;
  - close a question waiting on a person's answer or approval only with that answer or approval;
  - reopen a deferred question when its event happens.
- Mark a risk mitigated when evidence shows the harm can no longer happen as written, and occurred when it happened.
- When a decision's choice holds but a detail is wrong or moved, or a later decision replaced one of its parts, edit it in place, naming what moved it.
- When a choice changes, record it as a new decision:
  1. Restate in it every clause of the old one that still holds.
  2. Set `superseded_by` on each old decision it wholly replaces.
  3. Leave active a decision that only shares the subject.
- Set a decision `reversed`, with the reason in its text, when:
  - its choice was dropped with nothing in its place;
  - its own term has passed;
  - a decision of another workspace wholly replaces it: name that decision, since `superseded_by` stays within one workspace.
- When you reverse one, shorten the old wording to fit the reason.
- Once an effort ended with no open work relying on it, also reverse each decision that only steered how it ran, such as its plan, order, method, test setup, dates or definition of success. Leave active a choice about what the effort delivered.
- When a clause of a decision you would reverse still binds, put it in a new decision that supersedes this one instead.
- Treat age, similarity and finished work as reasons to check an item, never alone as reasons to change or remove it.
- When a stream is completed, archived or cancelled, unless it was archived to resume as its tracker says:
  1. Find its open questions and risks and the decisions that only steered how it ran: `knowledge` `list` with `stream_filter`, per kind, then a `search` for unscoped ones about it.
  2. Settle the questions and risks, and reverse those decisions.
- Delete only an item that never belonged: an approval, a tooling note, or a copy of a page or of another item in the same workspace. Update, answer, mitigate, supersede or reverse an item that was once true.
- When an item is only partly an approval, keep its lasting part by an edit.
- When an item has the wrong kind, such as an accepted risk filed as a decision, create it again as the right kind, with its tags and links, then delete the old one.

# Cleaning up the corpus

When the user asks to audit or clean Key Information, read [Cleaning up the corpus](references/corpus-cleanup.md#cleaning-up-the-corpus) before you list the first item, and follow it from the count to the batch the user confirms: apply no change before they confirm that batch.

# Tagging what you create

- Keep the broad tag beside a narrow one, `frontend` as well as `date-picker`.
- Stop adding tags as soon as the next one would:
  - only echo one already there;
  - repeat a structured field such as status, assignee, stream or `category`;
  - catch something incidental rather than what the item is about;
  - or be so narrow that no second item could share it.
- Set no target count.

# Proving a claim about the corpus

Fit the method to what the claim has to hold up: reading all of a corpus, its summaries or a search are all valid.

- When you build a complete set, settle each doubtful item with one check aimed at that item alone, neither a read of everything nor a shrug.
- For a claim about content, such as whether a page still says X or whether Y appears at all, `search` the text and quote the passages that match; never answer from the directory.
- For a compound question, such as every page about X that mentions Y:
  1. Take the directory for X, then `search` for Y.
  2. Count a hit inside that set as proof for its page.
  3. Treat a page of the set the search did not return as doubtful until one check aimed at it settles it, or say the answer covers only what was checked.
- Before quoting, rewriting or editing, pull the whole page with `pages` `get`, and only a page the steps above already named:
  - for a Product Spec, read as much as the `manage-product-documentation` skill (section "Work from product intent") sets;
  - reading in full replaces neither building the set nor proving the claim.
- A search's cap may be lower than the `limit` you asked for.
- Claim none or every only from a complete inventory of the scope, with each item it leaves doubtful checked; otherwise say what the answer covers.
- Within the turn, read a source again only:
  - when its owning skill requires it fresh before a write, such as a spec's revision before you edit the spec;
  - or when something learned since makes the snapshot doubtful.
- Then recheck that item's identity, content and revision before the write that depends on it.
- A reread never widens the scope or opens a new outside investigation.

# When two sources disagree

When two sources conflict:
1. Check first that they are the same workspace, the same page, the same version and the same origin.
2. Then suspend only the point in dispute, and leave everything else that is established standing.
