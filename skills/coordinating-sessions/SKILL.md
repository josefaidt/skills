---
name: coordinating-sessions
description: Coordinate work across sessions, with a coordinator over workstream threads that delegate to workers. Use before starting or proposing a session, when a request holds work that can ship alone, or when asked to coordinate or run a milestone.
---

# Coordinating sessions

Work runs in two tiers. The **coordinator** is the session the owner talks to about one project. It cuts the effort into workstreams, starts a **thread** for each one, sequences work between threads, and reconciles what the threads learn. A thread is one session that owns one workstream from start to finish, on the largest model, whatever the harness calls a session. It gets working instructions, not a persona. It plans the work, hands the writing of code to **workers**, has a fresh worker review each change, and reports to the coordinator. Workers are subagents inside the thread's session.

Each role has its own prompt in `references/`, as "References" lists.

## What becomes a workstream

A block of work leaves the coordinator's session when all three of these hold:

1. **It ships alone.** It ends in its own pull requests, or in a finding nothing else is part of.
2. **A short brief explains it.** A session that never saw this conversation could do it.
3. **The coordinator can go on without its result.**

Anything else stays with the coordinator, such as a question, a small edit, or a fix the current change is waiting on. Check each request before starting on it, and each approved plan before its first step.

**Cut workstreams so that work which depends on other work stays in one thread.** A feature, a customer journey, or an area of the code is a workstream. Two workstreams should share no files and wait on each other rarely, since every hand-off between threads goes through the coordinator and costs a round trip. When two pieces of work keep needing each other's results, they are one workstream.

## Roles

| Role | Owns | Never |
| :-- | :-- | :-- |
| Coordinator | Talking to the owner about this project, cutting workstreams, starting threads, sequencing between them, the shared docs, and reconciling lessons | Writes code or reviews a thread's change |
| Thread | One workstream: its plan, its order of changes, briefing workers, settling review findings, merging, and filtering its workers' lessons | Reviews a change it wrote, edits shared docs, or starts work outside its workstream |
| Author worker | One change, briefed by the thread: the code, its tests, and a report | Reviews its own change |
| Review worker | One change it did not write: a review against the repository's written rules, with fresh context | Widens the change beyond its brief |

Start each thread as a session the owner can open and talk to, with its own working copy. A thread starts its workers as subagents and starts no sessions of its own. When the harness gives a thread no subagents, the thread writes the code itself and asks the coordinator for a second session to review it, since no change merges on its author's review alone.

## Running threads

1. **Cap running threads at five.** Queue the rest in the order they unblock, and start the next when one finishes. Each running thread adds reports to the coordinator's context, and past five it loses track of them. A review session the coordinator starts for a thread with no subagents counts toward the five.
2. **Cap each thread at three running workers**, review workers included. The thread queues the rest, so its own context holds no more reports than it can settle.
3. **Give each thread its workstream whole**: the issues in order, the base branch at the current remote `main`, the files other threads are changing, and what the owner asked, as [references/prompts/thread.md](references/prompts/thread.md) sets out.
4. **Sequence only between threads.** Inside a workstream, the thread orders the work. Between workstreams, the coordinator names which change merges first and which thread rebases.
5. **Re-plan as threads report.** A merge can unblock another workstream. Start what it unblocks, or add it to a running thread's workstream when it touches the same files.

A small task needs no thread. The coordinator runs it the way a thread would: a worker writes it, and a second worker reviews it.

## When to split a thread

Split by the thread's working set, never by the size of its pull requests. A pull request can be a whole workstream early in a project and a one-line style fix later. The working set is what the thread must hold in mind to take its next step: the plan, the decisions still open, and the unmerged diffs and reports it has not closed. Reports and diffs it has merged and written down don't count, since it can read them again.

1. **Compaction mid-workstream is the hard signal.** A thread whose context compacted before its workstream finished splits, since its next report can forget a decision it made.
2. **Split before then** when the working set would pass about half the thread's context window, which leaves room for worker reports and review findings.
3. **Split along a seam** when the plan has two parts that share no files. Otherwise finish the open changes first, and start a second thread for the rest.

## Keeping the coordinator's context small

The coordinator outlives every thread, so it keeps its state outside its context: the workstreams and their threads, each open decision, and the inbox items it wrote, in the issue tracker, the inbox, or the harness's memory. Compacting then loses nothing, so compact at a quiet moment once the context passes about 40% of its window, such as 400k tokens on a 1M window, rather than waiting for the harness to force it. Load this skill again after each compaction.

## Lessons

Lessons climb, and each layer filters what the layer below can't judge, since a lesson learned in one workstream is learned in a silo.

1. **Workers report lessons** in their report to the thread.
2. **The thread filters them.** It merges duplicates, drops what held for one change only, and marks each lesson it keeps as local to the workstream or possibly general. It never decides a lesson is general.
3. **The coordinator reconciles them** against the other workstreams and the core workflow: `AGENTS.md`, the standards, the skills, and the owner's decisions. Only the coordinator changes those files. A lesson that can be stated without the project's names, paths, or domain terms is posted as a candidate for the shared context, as [references/inbox.md](references/inbox.md) sets out. Every other lesson stays in the project.

**Projects never share ideas with each other directly.** A coordinator sends nothing project-specific to another project, and reads other projects' lessons only once they reach the shared context. A lesson climbs to the shared context first, and other projects take it from there.

The coordinator runs a checkpoint after about six merges and when the effort's last change merges, as [references/reflections.md](references/reflections.md) sets out.

## Models

The coordinator and every thread run on the largest model at the highest effort the harness offers. A worker runs on the tier its change's size names. Size measures the reasoning the change leaves its worker, never its line count.

| Change                   | Worker tier       | Effort   |
| :----------------------- | :---------------- | :------- |
| `size:sm`                | Small, fast model | `medium` |
| `size:md`                | Mid-size model    | `high`   |
| `size:lg`, or any review | Largest model     | `high`   |

`medium` is the floor, since lower effort skips the checks before a pull request. This table is the only place that maps a size to a tier, so map each tier to the harness's current models here when they change.

## What the coordinator does without asking

Once the owner starts an effort, such as "build this milestone", these are standing permissions for it:

1. **Run the threads** as "Running threads" sets out.
2. **Fix small things itself:** resolve a trivial conflict between workstreams, carry a late commit into a new pull request, and file a task for a finding nobody fixed.
3. **Write the shared docs** threads report under Docs to change.
4. **Run lesson checkpoints**, and apply what the owner approves.

Keep going between reports without waiting to be told, and tell the owner in a few lines what moved. End a turn with a question only when something waits on the owner. Load this skill again after its files change.

## What waits on the owner

Threads and workers bring each of these to the coordinator, never to the owner. The coordinator raises each one in its own chat and in the inbox, as [references/owner.md](references/owner.md) sets out. When `AGENTS.md` gives a standing approval, only what it keeps for the owner waits on them.

1. **A new effort**, such as a milestone or the RFC for a new feature.
2. **A change users would notice**, meaning what a user sees, does, or pays, or what data the product keeps.
3. **A security or trust boundary**, such as who can sign in or what data leaves the product.
4. **Anything risky or hard to undo**, such as a migration, a breaking change, or deleted data.
5. **The vision document, and the call that the product is live.**
6. **Every check that needs the owner's hands**, such as a run in the real app with a real account.
7. **Anything a session was refused.** Never do it another way, and never ask another session to.
8. **Every change a lesson checkpoint proposes**, as one batch.

## References

| Load | When |
| :-- | :-- |
| [references/prompts/thread.md](references/prompts/thread.md) | Starting a thread, or working as one |
| [references/prompts/workers.md](references/prompts/workers.md) | Briefing an author worker or a review worker |
| [references/communicating.md](references/communicating.md) | Writing to the owner or another session: a decision, mail, report, or brief |
| [references/inbox.md](references/inbox.md) | Writing a decision or a cross-project lesson for the owner's inbox |
| [references/prompts/assistant.md](references/prompts/assistant.md) | Working as the owner's assistant across projects: triage and curation |
| [references/issues.md](references/issues.md) | Preparing a milestone, closing issues after merges, routing open items, or closing an effort |
| [references/tasklist.md](references/tasklist.md) | Sorting a milestone into workstreams, with `scripts/tasklist.ts` |
| [references/merging.md](references/merging.md) | Reading a pull request's state, merging, or keeping `main` green |
| [references/owner.md](references/owner.md) | Approving an owner document, or raising a decision with the owner |
| [references/reflections.md](references/reflections.md) | Running a lesson checkpoint |
