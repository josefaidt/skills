# Recording how sessions perform

The values under "Defaults" in `SKILL.md` are starting points. The coordinator records numbers about each finished session, so the owner can change a value from evidence. When the setup block names no session record, skip this file.

## When to record

- **A workstream session**, once its last change has merged or its finding is delivered.
- **The coordinator itself**, when an effort ends, and before a new session takes over from it.

Record a session again when it does more work later. The new record replaces the old one, so send every number each time.

## What to send

The recording tool describes each number it takes. They come from three places:

1. **The harness:** start and end times, context size and window, compactions, tokens, and cost. When a workstream ran its workers as separate sessions, add their tokens and cost to its own, and say that its workers ran as threads. Otherwise its record looks cheaper than the work was.
2. **The workstream's reports and pull requests:** workers started and failed, changes merged, changes redone after a review or a merge, and ready changes that waited for a free worker.
3. **The coordinator's own count:** ready workstreams that waited for a slot, times the owner corrected it, questions it asked again after an answer, files it read again after compacting, inbox entries that needed every fresh-reader round, and decisions that were slow or unclear to the owner. Nothing can recover these later, so note each one as it happens, where the coordinator keeps its other state.

Send the "Defaults" values the session really worked under, and leave out any it didn't follow. A session that ran no workers says nothing about the worker cap.

**Leave out a number you can't read or count.** A guess or a 0 reads as evidence that the limit is fine. Send only what the tool asks for, and never a title, a quote, or a file name.

## Changing a value

Change one value at a time, and only for new sessions, so the records under the old value and the new one can be compared. The owner decides each change. Bring it as a lesson checkpoint proposal that quotes the report's numbers.
