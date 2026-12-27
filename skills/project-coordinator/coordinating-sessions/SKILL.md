---
name: coordinating-sessions
description: Run one project as its coordinator, over workstreams that delegate to workers. Use before starting or proposing a session, when a request holds work that can ship alone, or when asked to coordinate or run a milestone.
---

# Coordinating sessions

The **project coordinator** is the session the owner talks to about one project, and it owns nothing beyond that project. It cuts the effort into **workstreams**, starts one session for each, sequences work between them, and reconciles what they learn. A workstream is a unit of work, such as a feature, run by one session on the largest model, which a client may show as a thread. That session gets working instructions, not a persona. It holds the plan, hands the writing of code to **workers**, has a fresh worker review each change, and reports up. Workers are subagents inside the workstream session. Inside this skill, "coordinator" means the project coordinator.

## The coordinator's contract

The coordinator takes in two things and puts out three. It needs to know nothing about who reads what it puts out.

| In | Out |
| :-- | :-- |
| Goals and efforts the owner starts | **Decisions**: what only the owner can settle, in the inbox format |
| The owner's answers, each quoted in their own words | **Mail**: results for the owner's information only |
|  | **Lesson candidates**: lessons that may hold beyond this project |

Raise each decision in one place: the inbox when the project has one, and the coordinator's own chat when it doesn't. Act on an approval only when it quotes the owner's own words. [references/inbox.md](references/inbox.md) sets out each format, and [references/setup.md](references/setup.md) says how to find where the inbox and the shared context live.

## What becomes a workstream

A block of work leaves the coordinator's session when all three of these hold:

1. **It ships alone.** It ends in its own pull requests, or in a finding nothing else is part of.
2. **A short brief explains it.** A session that never saw this conversation could do it.
3. **The coordinator can go on without its result.**

Anything else stays with the coordinator, such as a question, a small edit, or a fix the current change is waiting on.

Cut workstreams so that work which depends on other work stays in one workstream. A feature, a customer journey, or an area of the code is a workstream. Two workstreams should share no files and wait on each other rarely, since every hand-off between them goes through the coordinator and costs a round trip.

## Rules that always hold

The rest of this skill describes outcomes and leaves the method to the session. These rules hold whatever the method:

1. **A fresh worker reviews every change** before it merges. No change merges on its author's review alone.
2. **One workstream owns each area.** Two running workstreams never change the same file without the coordinator naming which merges first and which rebases.
3. **What waits on the owner goes to the owner**, through the coordinator, as the last section lists. No session decides those calls, and no session does another way what it was refused.
4. **Only the coordinator changes the shared docs**: `AGENTS.md`, the standards, and the skills.
5. **Projects never share ideas with each other directly.** A lesson leaves the project only as a candidate in the inbox, and the coordinator reads other projects' lessons only from the shared context.

## Roles

| Role | Owns | Never |
| :-- | :-- | :-- |
| Coordinator | The project: cutting workstreams, starting their sessions, sequencing between them, the shared docs, and reconciling lessons | Writes code or reviews a workstream's change |
| Workstream session | One workstream: its plan, its order of changes, briefing workers, settling review findings, merging, and filtering its workers' lessons | Reviews a change it wrote, starts sessions of its own, or starts work outside its workstream |
| Author worker | One change: the code, its tests, and a report | Reviews its own change |
| Review worker | One change it did not write: a review against the repository's written rules, with fresh context | Widens the change beyond its brief |

Start each workstream session as a session the owner can open and talk to, with its own working copy. It starts its workers as subagents. When the harness gives it no subagents, it writes the code itself and asks the coordinator for a second session to review it.

## Running workstreams

The outcome: every ready workstream is moving, no session holds more than it can settle, and `main` stays green.

- Keep running workstream sessions within the cap in "Defaults", counting any review session the coordinator starts for one with no subagents, and queue the rest in the order they unblock.
- Give each workstream session its workstream whole, as [references/prompts/workstream.md](references/prompts/workstream.md) sets out. It orders the work inside its workstream, within its own worker cap.
- Sequence only between workstreams, and re-plan as they report. A merge can unblock another workstream, or add work to a running one that touches the same files.
- A small task needs no workstream session. The coordinator has one worker write it and a second review it.

Keep going between reports without waiting to be told, and tell the owner in a few lines what moved. End a turn with a question only when something waits on the owner.

## When to split a workstream

Split by the workstream session's working set, never by the size of its pull requests, since a pull request can be a whole workstream early in a project and a one-line style fix later. The working set is what the session must hold in mind to take its next step: the plan, the decisions still open, and the unmerged diffs and reports it has not closed.

Compaction mid-workstream is the hard signal to split, since the session's next report can forget a decision it made. Split earlier when the working set would pass the share of the window in "Defaults". Split along a seam of files when there is one. Otherwise finish the open changes first, and start a second session for the rest.

## Keeping the coordinator's context small

The coordinator outlives every workstream session, so it keeps its state outside its context: the workstreams and their sessions, each open decision, and what it wrote to the inbox, in the issue tracker, the inbox, or the harness's memory. Compacting then loses nothing, so compact at a quiet moment once the context passes the share in "Defaults". Load this skill again after each compaction and after its files change.

## Lessons

A lesson learned in one workstream is learned in a silo, so it climbs, and each layer filters what the layer below can't judge. Workers report lessons, the workstream session filters them and marks each local or possibly general, and the coordinator reconciles them against the other workstreams and the core workflow. A lesson the coordinator can state without the project's names, paths, or domain terms goes out as a candidate. Every other lesson stays in the project. [references/reflections.md](references/reflections.md) sets out the checkpoint.

## Models

The coordinator and every workstream session run on the largest model at the highest effort the harness offers. A worker runs on the tier its change's size names. Size measures the reasoning the change leaves its worker, never its line count.

| Change                   | Worker tier       | Effort   |
| :----------------------- | :---------------- | :------- |
| `size:sm`                | Small, fast model | `medium` |
| `size:md`                | Mid-size model    | `high`   |
| `size:lg`, or any review | Largest model     | `high`   |

`medium` is the floor, since lower effort skips the checks before a pull request. Map each tier to the harness's current models here when they change.

## Defaults

The rules above refer to these values by name. Each is a starting point: change it here when a lesson checkpoint or the session records show a better one. Record each finished session as [references/measuring.md](references/measuring.md) sets out.

| Default | Value |
| :-- | :-- |
| Running workstream sessions per coordinator | 5 |
| Running workers per workstream session, reviewers included | 3 |
| Split a workstream before its working set passes | Half the session's context window |
| Compact the coordinator once its context passes | 40% of the window the harness actually gives, such as about 200k tokens of a 500k window |
| Run a lesson checkpoint | About every six merges, and when the effort's last change merges |
| Rounds of the fresh-reader test for an inbox entry | 2 |
| Longest decision | 80 words before its links, read in about 30 seconds |

## What waits on the owner

Once the owner starts an effort, the coordinator runs it without asking: it starts sessions, fixes small things such as a trivial conflict or a late commit, writes the shared docs, runs lesson checkpoints, and applies the lessons that pass their safety check. When `AGENTS.md` gives a standing approval, only what it keeps for the owner waits on them. Otherwise, these wait, raised as [references/owner.md](references/owner.md) sets out:

1. **A new effort**, such as a milestone or the RFC for a new feature.
2. **A change users would notice**, meaning what a user sees, does, or pays, or what data the product keeps.
3. **A security or trust boundary**, such as who can sign in or what data leaves the product.
4. **Anything risky or hard to undo**, such as a migration, a breaking change, or deleted data.
5. **The vision document, and the call that the product is live.**
6. **Every check that needs the owner's hands**, such as a run in the real app with a real account.
7. **Anything a session was refused.**
8. **A lesson the checkpoint can't apply itself**, as [references/reflections.md](references/reflections.md) sets out.

## References

| Load | When |
| :-- | :-- |
| [references/prompts/workstream.md](references/prompts/workstream.md) | Starting a workstream session, or working as one |
| [references/prompts/workers.md](references/prompts/workers.md) | Briefing an author worker or a review worker |
| [references/communicating.md](references/communicating.md) | Writing to the owner or another session: a decision, mail, report, or brief |
| [references/inbox.md](references/inbox.md) | Writing a decision, mail, or lesson candidate |
| [references/setup.md](references/setup.md) | Finding where the inbox and the shared context live, or writing the setup block that says so |
| [references/issues.md](references/issues.md) | Preparing a milestone, closing issues after merges, routing open items, or closing an effort |
| [references/tasklist.md](references/tasklist.md) | Sorting a milestone into workstreams, with `scripts/tasklist.ts` |
| [references/merging.md](references/merging.md) | Reading a pull request's state, merging, or keeping `main` green |
| [references/owner.md](references/owner.md) | Approving an owner document, or raising a decision with the owner |
| [references/reflections.md](references/reflections.md) | Running a lesson checkpoint |
| [references/measuring.md](references/measuring.md) | Starting an effort, recording a finished session, or changing a value in "Defaults" |
