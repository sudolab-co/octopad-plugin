# Content shapes

## Contents

- A save
- The content
- Sources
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

## Sources

Outside sources read for this update, listed in `sources`:

```json
"sources": [ { "name": "Gmail", "kind": "mail", "read": "Receipts and invoices since January", "date": "2026-12-07" } ]
```

## A reference

An external item (`gmail`, `slack`, `drive`, `google-calendar`, `outlook`, `teams`, `onedrive` or `sharepoint`) the content cites:

```json
{ "id": "delivery-thread", "provider": "gmail", "label": "Delivery thread",
  "url": "https://mail.google.com/mail/u/0/#all/18c2f0a1b2c3d4e5" }
```

A reference goes in `references`, and a sentence or table cell links it inline as `[Delivery thread](ref:external:delivery-thread)`. Its `url` is the item's own address from the tool that read it; the server derives `native_id` from `url`.
