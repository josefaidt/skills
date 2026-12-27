# Issues

GitHub issues are the record every session reads. This file covers keeping them right over an effort: the repository's setup, the milestone, issues that close or need filing, and anything that waits on the owner. The coordinator does all of this, and no other session edits issues it was not given.

## Before the first wave

1. **Check the repository.** `main` exists on GitHub and is the default branch, since GitHub reads `Closes #N` only on a pull request into the default branch. The labels exist. CI runs every check the `Issues and sessions` section of `AGENTS.md` lists, and branch protection on `main` requires them. When a repository fails any of these, offer to fix that first.
2. **Groom the milestone.** Look for duplicates, work already merged, dependencies stated only in prose, and tasks with no size. Fold small tasks that change the same files into one before any session starts. Each task folded saves a brief, a session's start-up reading, a review, and a report.
3. **Make the tasklist** with [tasklist.md](tasklist.md): sort the milestone, order the ready tasks, and group them into workstreams. Each workstream gets one session.

Re-run the tasklist after several merges, and whenever a workstream session reports a merge that unblocks another workstream.

## After each merge

1. Confirm the issue closed, and close it with a comment naming the pull request when it didn't.
2. File a task for each finding a report or review left open, as the next section sets out.

## Routing what a report leaves open

Each question under Decisions and each review finding a session skipped becomes one of these:

1. An owner question, raised in the coordinator's chat and the inbox, as [owner.md](owner.md) sets out.
2. A filed issue, in the milestone when it blocks the effort, and without one when it doesn't.
3. An item you drop, named to the owner with the reason.

An open item in none of these is lost once its session is archived.

## Keeping track

Anything that waits on the owner past the turn that raised it goes in GitHub, where every session can read it, never only in chat or memory:

- A behavior question is a `kind:decision` issue with `status:needs-human`, and your pick in its body. Under a standing approval, the session takes its pick and records it in the RFC, and no issue waits on the owner.
- A hand check is an item in the feature's `status:needs-human` hand-check issue, with what to do and what should happen. File that issue when the feature has none. Close it when the owner reports each item done.
- An approval the owner owes is a comment on its pull request with the proposed text, for sessions to read. The owner hears about it in chat, never through the comment.

When the owner asks what is left, read that list again rather than answering from memory.

## Closing an effort

When the last task merges, report the calls the effort leaves for the owner, such as open behavior questions, hard-to-reverse decisions, and required behavior with no test, and hold each one until they answer. Set `stage: implemented` on an RFC only after its owner-hands checks ran.
