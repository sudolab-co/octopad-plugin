# Content shapes

## Contents

- A save
- The content
- A chart in a section
- Other live blocks
- A data chart from figures read outside Octopad
- A reference

Illustrative shapes, not defaults: take ids and choices from the person's request and the work you read.

## A save

Incremental update on a non-first write (preferred):

```json
{
  "action": "save",
  "expected_revision": 12,
  "patch": {
    "sections": [
      {
        "key": "theme:3f9a1c27",
        "stands": {
          "upsert": [ { "id": "s1", "text": "Build passed review; store assets are next.", "add_refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444445" } ] } ]
        },
        "sentences": { "remove": [ "n2" ] }
      }
    ]
  },
  "through": "<the through the context gave>"
}
```

First write or full rewrite:

```json
{ "action": "save", "expected_revision": 12, "content": { "sections": [ … ] }, "through": "<the through the context gave>" }
```

An instruction the person sets, here with a read outside Octopad:

```json
{ "action": "save", "expected_revision": 12,
  "intent": { "guidance": "Each morning, read the supplier's delivery thread in my mail and say whether Thursday's site visit holds." },
  "selection": { "reads_outside": true } }
```

## The content

```json
{
  "sections": [
    {
      "key": "theme:3f9a1c27",
      "title": "Atlas launch",
      "stands": [
        { "text": "App passed build review and is ready for store submission.", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444441" } ] }
      ],
      "remains": [
        { "text": "Set Atlas pricing, then deliver store screenshots and release notes.", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444444" }, { "kind": "task", "id": "44444444-4444-4444-8444-444444444445" }, { "kind": "task", "id": "44444444-4444-4444-8444-444444444446" } ] }
      ],
      "waiting_on": [
        { "label": "Waiting on Maya (legal sign-off)", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444447" } ] }
      ],
      "watch": "Pricing decision holds the store submission since 12 November.",
      "sentences": [
        { "mark": "needs_you", "text": "Answer the pricing question so the store listing can go out.", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444444" } ],
          "detail": "Waiting since 12 November; the store listing needs the price." },
        { "mark": "unblocked", "text": "Start the store screenshots and the release notes.", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444445" }, { "kind": "task", "id": "44444444-4444-4444-8444-444444444446" } ],
          "detail": "Both are ready since the build passed review." }
      ]
    },
    {
      "key": "outside",
      "sentences": [
        { "group": "To close or move", "mark": "risk", "text": "Move or close the two late tasks.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555553" }, { "kind": "task", "id": "55555555-5555-4555-8555-555555555554" } ],
          "detail": "They were due on 2 October and 20 October." },
        { "group": "To publish", "mark": "unblocked", "text": "Publish the updated pricing page copy.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555555" } ],
          "detail": "Review finished on 19 October." },
        { "text": "The newsletter draft can wait.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555556" } ] }
      ]
    }
  ]
}
```

- `alert` is {text, refs, prompt}.

## A chart in a section

It counts what its section's priority follows, so its stream, goal and tag filters stay empty.

```json
{ "kind": "chart", "question": "How do the launch's open tasks split by status?", "form": "donut", "group_by": "status",
  "definition": { "app": "work", "scope": "all", "layout": "list", "filter": {},
    "work": { "version": 1, "itemType": "tasks", "groupBy": "none",
      "filters": { "workspace": { "include": [], "exclude": [] }, "goal": { "include": [], "exclude": [] },
        "stream": { "include": [], "exclude": [] },
        "assignee": { "include": [], "exclude": [] }, "tags": { "include": [], "exclude": [] }, "subStatus": { "include": [], "exclude": [] },
        "statuses": ["todo", "in_progress", "blocked", "on_hold", "pending_review"], "finishedWindow": "never", "waitingOnMe": false },
      "columns": { "order": ["title"], "visible": ["title"], "widths": {} }, "sort": null, "direction": "asc" } } }
```

## Other live blocks

- `{ "kind": "work_view", "definition": {…} }` takes a `definition` of the chart's form; its tag filters take tag ids.
- `{ "kind": "progress_report", "streams": [...] }`, `{ "kind": "needs_you", "kinds": [] }`, `{ "kind": "goals", "states": [] }`, `{ "kind": "reminders", "scope": "all" }` (or `"unclassified"`, or `{ "refs": [{ "kind": "task", "id": "…" }] }`). An empty `kinds` or `states` means all.

## A data chart from figures read outside Octopad

In a section's `blocks`, with the source also listed in the content's `sources`:

```json
{ "kind": "data_chart", "question": "What each item cost in November", "form": "bars", "unit": "USD",
  "source": "Receipts in Gmail, read on 7 December 2026",
  "rows": [ { "label": "Hosting", "value": 620, "color": "orange" }, { "label": "Design tools", "value": 280 }, { "label": "Domains", "value": 48 } ] }
```

```json
"sources": [ { "name": "Gmail", "kind": "mail", "read": "Receipts and invoices since January", "date": "2026-12-07" } ]
```

## A reference

A Gmail, Slack or Drive item the content cites:

```json
{ "id": "delivery-thread", "provider": "gmail", "native_id": "18c2f0a1b2c3d4e5", "label": "Delivery thread",
  "url": "https://mail.google.com/mail/u/0/#all/18c2f0a1b2c3d4e5" }
```

A reference goes in `references`, and a sentence or table cell links it inline as `[Delivery thread](ref:external:delivery-thread)`. Its `url` is the item's own address from the tool that read it.
