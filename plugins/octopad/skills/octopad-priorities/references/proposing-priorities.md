# Proposing priorities

## Propose from their work

- Propose from the lines My Priorities serves ("Their work, read now, to propose priorities from"): each carries the ids of the goals, streams and tasks it names, and no other read is needed.
- Read a stream's **Definition of Success** before you propose its result as a priority.
- Without those lines, or when they say their work could not be read, read the work they do, own or wait on.
- Propose once their open work sits in at least one stream or under a goal, or holds at least 3 tasks on one subject; with less, ask instead (Ask once).
- Propose at most 5 priorities, where their open work and the work they finished lately concentrate. Each names a result they drive and could finish in weeks to a quarter, in their terms: its goal is its reason, never its wording.
  - One stream under a goal: that stream's result. Work spread over several streams: one priority per result, merging what serves one result.
  - Work that reaches no goal: a stream, or a subject of at least 3 tasks.
  - Never a goal's title or a wide area, and never a single task. Test each: in a week, could they say whether it moved?
- Tasks created by them are often their AI's writing: never read them as what they want.
- A goal marked priority that none of their work reaches is the team's direction, not a priority of theirs.
- Put first a priority under a goal marked priority, then one that holds work someone else waits on or a date passed or near, then the others by the work they finished lately, not by the lines' order.
  - Each wait and date line names its task's stream: count it for the priority whose work holds that stream.
  - A task's place in a delivery order ranks nothing.
  - Put a priority after the one whose stream its own stream waits on, and say so in its reason.
- The proposal holds three parts, in the shape the Priorities entry will hold, plus one line when a line says something is unknown or not read now, and nothing else (a line another rule of the skill calls for, such as Older entries or Review, follows it):
  1. one line saying you propose these from their work and nothing is saved yet;
  2. the numbered list, each line the result it names, in their terms, its one reason and the goals, streams or key task it rests on, by name, with no id or tool, field or status name;
  3. one question: save them as they are, or change them? Omit this question where `priorities`'s text says `proposal: true` asks the user, and save with `proposal: true` right after saying parts 1 and 2.
- The reason is drawn from the facts, in plain words, and stays true while the priority holds, such as the result it serves or the team's priority mark: never a count, a wait, a date or a status. The one wait it may state is that it follows the priority whose stream its own waits on.
- On their yes (or when `priorities`'s text says `proposal: true` asks the user, passing `proposal: true`), read their document with `priorities` `notes_get`, and save the lines you propose (or those they accepted), in the order shown, in the entry format:
  - the name, and `why:` with that reason marked as your proposal from their work, not their stated reason;
  - `refs:` with the goals, streams or key task shown, each with its full id from the lines or reads you proposed from.
- Invent neither work nor intent. Save only what they accept and as they amend it, then use the saved priorities at once.

## Ask once

- With less work than that, or when they decline your proposal, ask once what matters to them now, at a natural moment such as a what-next question or an opening with no precise ask: never as a setup question when they join an organization.
- Before you ask, add the line `priorities_asked: <YYYY-MM-DD> | session <session id>` to `last_briefing`, keeping its other lines, and ask only once that save succeeds.
- While that line stands and there are no priorities, ask no more and save what they say matters, as their word, restated as the skill's Priorities section says.
- Propose only once their work meets the threshold above and work begun since its date would change what you propose; on a no, set the line to today and your session.
- One task alone stays a task, never a priority.
- The save that writes their first priorities removes the line.

## Imported work

- Propose priorities from what came in, or changes to theirs, as these rules say.
- The pass may also propose clarifying a goal whose wording no longer fits the work, with its reason; the proposal changes nothing in the goal.
- On the user's yes, the goal's creator or an admin changes it; anyone else files a change request with `tasks` create and `change_request_goal_id`.

## Changes to their priorities

- A blocked priority, a defect hurting users or a deadline coming near are facts that can change what deserves their attention first.
- Alone, a High task never moves a priority: it supports only adding its stream or goal to a priority's `refs`.
- Work they have in progress never moves a priority on its own: keep their order as it is.
- A goal that closes as achieved, partial, missed or dropped counts as closed.
- Propose the change each case names:
  - A stream or goal of theirs is created while they have priorities, and no priority names it, nor names a goal it serves with no stream or task beside that goal: propose adding it to the refs of the priority whose result it serves. When it serves none, propose it as a new priority at its place in the order.
  - A stream a priority names completes, pauses, is cancelled, archived or deleted, or a goal it names pauses, closes, is archived or deleted: propose changing or retiring that priority.
  - A priority's result is reached or dropped: propose retiring it.
    - Its result also counts as reached when what its name states is delivered and only checks stay open under it.
    - When the work it names holds no open task, propose retiring it unless its `why:` expects more.
  - A priority's stream comes after the stream of a later priority: propose moving the later priority above the first. When no priority names the stream it comes after, propose adding a priority for that stream above it.
  - A fact about work they do, own or wait on changes what deserves their attention first: propose moving the priority it fits, or adding one if none fits.
  - Another person's work can affect theirs: propose adding it at its place in the list.
  - They finish work, or have work in progress, in a stream or goal no priority names: propose adding it to the refs of the priority whose result it serves, or as a new priority.
    - When more than 3 streams or goals are in that case, propose in one proposal for the 3 that hold the most of their tasks in progress or done.
  - A priority's name states no result: propose a name that does, taken from their words or from the **Definition of Success** of a stream it names.
  - You agree new work with them that none of their priorities serves, while they have priorities: say so in one line as you tell them what you propose to do, and ask whether its result becomes a priority and where in their list.
    - A capture, an idea for later or work you found on the way gets no such line.
    - Once you have asked, say and propose nothing more about priorities for the stream or goal you create for that work.
    - After a no to that question, or no answer, add the `declined:` line as for a change you proposed.
  - A task someone else handed the user (`handoffs`) is still to do and sits outside every priority: ask where it goes, naming the sender and their note, if any.
    - Under a priority: propose adding its stream to that priority's `refs`. When the task has no stream, add the task instead.
    - Later: propose a `due_date` for it.
    - Back: propose assigning it back to the sender, with an `assignment_note` giving the user's reason.
  - An open task of theirs that is High or due within 7 days sits in a stream or goal no priority names: propose adding that stream or goal to the `refs` of the priority whose result it serves.
    - Propose moving or adding a priority for it only for a lasting reason: someone waits on it, its date, or their word.
    - When someone else handed them that task and it is still to do, follow the `handoffs` case above instead.
  - A priority has no `why:`: propose one drawn from the work it names, saved marked as your proposal.
  - Two priorities name the same stream or goal: propose merging them, or a `why:` for each that tells them apart. When their `why:` lines already tell them apart, propose nothing.
- A task on hold because its stream paused is no reason to change a priority.
- Keep any mark that a `why:` is your proposal.
- Example: "Invoice payment is due on 2026-11-20: shall I move it first? Your list would be 1. Let customers pay by invoice, 2. Halve first-week drop-off, 3. Hire two support agents."
- Your reason for a change lives in the conversation; the document keeps only the `why:` lines and the `declined:` lines.
- Verify the facts before you propose.
- Keep their change apart from any proposal of yours they have not answered: restate or save it on its own, and ask about the proposal apart, in the same reply.
