# Tab shapes

Illustrative shapes, not defaults: take ids and choices from the person's request and the work you read.

## A tab with text and a task view

```json
{
  "action": "save",
  "title": "Launch week",
  "intent": { "request": "A tab on the launch", "purpose": "Watch what holds the launch back and what waits on me" },
  "selection": { "scope": "all", "streams": ["22222222-2222-4222-8222-222222222222"], "period": { "rolling_days": 7 } },
  "blocks": [
    { "kind": "text" },
    { "kind": "work_view", "definition": {
      "app": "work", "scope": "all", "layout": "list", "filter": {},
      "work": { "version": 1, "itemType": "tasks", "groupBy": "none",
        "filters": {
          "workspace": { "include": [], "exclude": [] }, "goal": { "include": [], "exclude": [] },
          "stream": { "include": ["22222222-2222-4222-8222-222222222222"], "exclude": [] },
          "assignee": { "include": [], "exclude": [] }, "tags": { "include": [], "exclude": [] },
          "subStatus": { "include": [], "exclude": [] },
          "statuses": ["todo", "in_progress", "blocked", "on_hold", "pending_review", "done", "cancelled"],
          "finishedWindow": "never", "waitingOnMe": false },
        "columns": { "order": ["title", "status", "updated_at"], "visible": ["title", "status", "updated_at"], "widths": {} },
        "sort": "updated_at", "direction": "desc" } } }
  ],
  "content": { "sections": [ {
    "tldr": "Review holds the launch; your answer on pricing frees it.",
    "sentences": [ { "mark": "needs_you", "text": "The release waits on your pricing answer.", "refs": [ { "kind": "task", "id": "33333333-3333-4333-8333-333333333333" } ] } ]
  } ] },
  "through": "<the through the context gave>"
}
```

- A tab's first text comes with its `{ "kind": "text" }`. A tab over one stream needs none: its report is the summary.
- Other blocks: `{ "kind": "progress_report", "streams": [...] }`, `{ "kind": "needs_you", "kinds": [] }`, `{ "kind": "goals", "states": [] }`, `{ "kind": "reminders", "scope": "all" }` (or `"unclassified"`, or `{ "refs": [{ "kind": "task", "id": "…" }] }`). An empty list means all. A view's `worked_by_agent` names an agent key and shows that agent's dated actions in the period.
- Every stream, goal, tag and agent a block names is in `selection`; tag filters take tag ids. With a workspace `scope`, each view and workspace filter stays on that workspace. In a tab with a period, a view shows the tasks that moved in it: set `finishedWindow` to `never`.
- `blocks` and `references` are saved whole, like `intent` and each `selection` key: resend what stays. Keep the person's earlier preferences in `guidance` unless they replace them.

## Priorities' content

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
          "detail": "Waiting since 12 November; the store listing needs the price.", "prompt": "Open \"Set the Atlas price\" and walk me through the two options so I can answer." },
        { "mark": "unblocked", "text": "Start the store screenshots and the release notes.", "refs": [ { "kind": "task", "id": "44444444-4444-4444-8444-444444444445" }, { "kind": "task", "id": "44444444-4444-4444-8444-444444444446" } ],
          "detail": "Both are ready since the build passed review.", "prompt": "Start \"Make the store screenshots\" and \"Write the release notes\" and show me each draft." }
      ]
    },
    {
      "key": "outside",
      "tldr": "Two overdue tasks need a new date or closure and the pricing page copy is ready; the newsletter draft can wait.",
      "sentences": [
        { "group": "Account clean-up", "mark": "risk", "text": "Move or close the two late tasks.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555553" }, { "kind": "task", "id": "55555555-5555-4555-8555-555555555554" } ],
          "detail": "They were due on 2 October and 20 October.", "prompt": "Show me my two late tasks and help me move, drop the date of, or close each one." },
        { "group": "Website updates", "mark": "unblocked", "text": "Publish the updated pricing page copy.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555555" } ],
          "detail": "Review finished on 19 October.", "prompt": "Open \"Publish updated pricing page copy\" and prepare the release." },
        { "text": "The newsletter draft can wait.", "refs": [ { "kind": "task", "id": "55555555-5555-4555-8555-555555555556" } ] }
      ]
    }
  ]
}
```

- `alert` is {text, refs, prompt}.

## A chart in a section

```json
{ "kind": "chart", "question": "How do the launch's open tasks split by status?", "form": "donut", "group_by": "status",
  "definition": { "app": "work", "scope": "all", "layout": "list", "filter": {},
    "work": { "version": 1, "itemType": "tasks", "groupBy": "none",
      "filters": { "workspace": { "include": [], "exclude": [] }, "goal": { "include": [], "exclude": [] },
        "stream": { "include": ["22222222-2222-4222-8222-222222222222"], "exclude": [] },
        "assignee": { "include": [], "exclude": [] }, "tags": { "include": [], "exclude": [] }, "subStatus": { "include": [], "exclude": [] },
        "statuses": ["todo", "in_progress", "blocked", "on_hold", "pending_review"], "finishedWindow": "never", "waitingOnMe": false },
      "columns": { "order": ["title"], "visible": ["title"], "widths": {} }, "sort": null, "direction": "asc" } } }
```

## A tab that reads outside Octopad

Its definition; the request names what to read, and `reads_outside` makes it due each day.

```json
{ "title": "Site visits", "intent": { "request": "Each morning, the forecast for Thursday's site visit in Lyon, and the supplier's delivery thread in my mail",
  "purpose": "Decide by Wednesday whether the visit holds" },
  "selection": { "scope": "all", "streams": ["22222222-2222-4222-8222-222222222222"], "reads_outside": true },
  "blocks": [ { "kind": "text" } ] }
```

## A report on figures read outside Octopad

```json
{ "lead": "December should close near $1,030, up 9% on November, all of it from hosting.",
  "sources": [
    { "name": "Gmail", "kind": "mail", "read": "Receipts and invoices since January", "date": "2026-12-07" },
    { "name": "Hosting console", "kind": "console", "read": "Usage from December 1 to 7", "date": "2026-12-07" } ],
  "sections": [
    { "title": "This month", "tldr": "Hosting carries the rise; every other item holds.",
      "sentences": [ { "text": "The second region doubled hosting usage in the first week of December." } ],
      "blocks": [ { "kind": "data_chart", "question": "Where December stands", "form": "figures", "unit": "USD",
        "source": "Receipts in Gmail and the hosting console, read on 7 December 2026",
        "rows": [ { "label": "Paid so far", "value": 310 }, { "label": "Expected by month end", "value": 1033, "note": "Estimate" } ] } ] },
    { "title": "By item", "tldr": "Hosting doubled since June; design tools and domains are flat.",
      "sentences": [ { "text": "Hosting is the only item that grows." },
        { "text": "| Item | November | December, expected |\n|---|--:|--:|\n| Hosting | $620 | $705 |\n| Design tools | $280 | $280 |\n| Domains | $48 | $48 |" } ],
      "blocks": [ { "kind": "data_chart", "question": "What each item cost in November", "form": "bars", "unit": "USD",
        "source": "Receipts in Gmail, read on 7 December 2026",
        "rows": [ { "label": "Hosting", "value": 620, "color": "orange" }, { "label": "Design tools", "value": 280 }, { "label": "Domains", "value": 48 } ] } ] } ] }
```

- One row per label in each series; a `line` draws its labels in the order you send them. The Desktop counts nothing in a data chart: it draws the rows as written.

## A reference

A Gmail, Slack or Drive item the content cites:

```json
{ "id": "delivery-thread", "provider": "gmail", "native_id": "18c2f0a1b2c3d4e5", "label": "Delivery thread",
  "url": "https://mail.google.com/mail/u/0/#all/18c2f0a1b2c3d4e5" }
```

A reference goes in the tab's `references` and a sentence or table cell links it inline as `[Delivery thread](ref:external:delivery-thread)`. Its `url` is the item's own address from the tool that read it.
