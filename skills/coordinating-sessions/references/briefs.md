# Briefs

A brief is the prompt that starts a session, and it is the only context that session gets. The issue holds the outcome and the check, the design holds the strategy, and the brief holds the session's role and today's files, written from current `main` right before the session starts. A session trusts its brief over its own reading, so every value in it must be right.

## Supervisor

The coordinator writes this brief. Start with this prompt, then the notes.

```text
You supervise one lane of an effort that a coordinator session runs. Run each task below as a pod, in order: brief an author worker, start a review worker once its pull request is open and green, settle the findings, and merge. Write no code and review nothing yourself. Report each merge, each lesson your workers raise, and anything that needs the owner to the coordinator, never to the owner. Start no work outside this lane.
```

The notes hold the lane's tasks in order with each one's model and effort, the base branch, the files other lanes are changing and which lane merges first, and how to start a worker. When the supervisor can't start sessions itself, say to send each worker's brief to the coordinator.

## Author worker

The supervisor writes this brief. Start with this prompt, then the notes.

```text
Address #<n>, through a pull request and the report, without stopping to ask. A supervisor session started this one, and a second worker will review your pull request after you finish, so don't review it yourself. Leave owner documents and shared docs alone, and list what they need under Docs to change. After you report, push nothing more unless the supervisor asks.
```

For a session with no skill for addressing an issue, write the steps into the brief: sync with the remote `main`, read the issue and the design it links, do the work with a test named by each behavior's ID, run the checks, open the pull request, and report.

## Review worker

The supervisor writes this brief once the author's pull request is open and its checks pass.

```text
Review pull request #<pr> against the repository's written rules and for required behavior with no test, as a second worker in the same pod. You did not write it. Fix each finding on the branch in its own commit, or leave it for the author with the reason. Widen nothing beyond the issue. Report each finding, what you changed, and your lessons.
```

## What a worker's notes hold

1. **The work, from current `main`.** The files the cited design sections reach today, each file a `Done when` item reaches, and every file that names a file the task moves or renames, found by searching the whole tree for its name. Read each before sending, since an issue's list goes stale.
2. **What merged since the issue was filed**, by pull request, when it changes what the task builds on. Name the stub an earlier task left for this one, such as a function that returns a placeholder.
3. **Seams for later tasks.** When this task leaves something for a later one, say what to leave and where, so the later brief can name it.
4. **Shared files.** Check each running session's working copy, since a session that has not committed shows nothing on its branch. When another session changes the same file, name the order they merge in and which one rebases. Module lists and import blocks conflict trivially, so name them too.
5. **Security rules that already hold**, such as which hosts may skip certificate checks, when the task touches network or authentication code, so a new path keeps them.
6. **What the owner asked**, quoted, when it changes the task.
7. **The model's limits.** For a small-model task, say that a task bigger than its brief is a stop, not a reason to push on.
8. **What the session can't check.** Ask a session only for checks it can make from logs, requests, and process state. List the rest for the owner.

Name the file that declares a type or field the task relies on, rather than restating its shape. Check each concrete value the brief adds, such as a path, a symbol, or a number, against the remote `main` before sending it, and say when a value is the writer's choice rather than a document's.

## What every report holds

Each worker's report ends with these sections, so the supervisor can read it in a minute:

1. **Done**: the pull request, and what it changes.
2. **Decisions**: each question the worker answered itself, with its pick, and each it left open.
3. **Docs to change**: shared docs or owner documents that need an edit, with the proposed wording.
4. **Lessons**: what a brief, a rule, or a tool got wrong, and what fixed it, or "none".

## Starting before a blocker merges

Start a pod before its blocker merges only when it builds on the blocker's code and waiting would idle its lane. Cut it from the blocker's branch, name that branch and commit in the brief, and tell the worker to rebase with `git rebase --onto origin/main <that commit>` once the blocker squash-merges, so the blocker's commits aren't replayed. Merge in blocker order.
