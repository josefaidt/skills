# Workers

A worker is a subagent a workstream session starts for one change: an author worker writes it, and a review worker reviews it. The workstream session writes each worker's brief, and the brief is the only context that worker gets.

## Author worker

Start with this prompt, then the notes.

```text
Make the change below through a pull request and a report, without stopping to ask. A workstream session started you, and a second worker will review your pull request after you finish, so don't review it yourself. Leave shared docs and owner documents alone, and list what they need under Docs to change. Stop and say so when the change turns out bigger than this brief.
```

For a worker with no skill for addressing an issue, write the steps into the brief: sync with the remote `main`, read the issue and the design it links, do the work with a test named by each behavior's ID, run the checks, open the pull request, and report.

## Review worker

Start it once the author's pull request is open and its checks pass.

```text
Review pull request #<pr> against the repository's written rules and for required behavior with no test. You did not write it, and you have no context from writing it. Fix each finding on the branch in its own commit, or leave it for the workstream session with the reason. Widen nothing beyond the change. Report each finding, what you changed, and your lessons.
```

## What an author worker's notes hold

1. **The change, from current `main`.** The files the cited design sections reach today, each file a `Done when` item reaches, and every file that names a file the change moves or renames, found by searching the whole tree for its name. Read each before sending, since an issue's list goes stale.
2. **Stubs and seams.** Name the stub an earlier change left for this one, and say what this change leaves for a later one and where.
3. **Shared files.** Name each file another worker or workstream session is changing, and the order the changes merge in.
4. **The model's limits.** For a small-model worker, say that a change bigger than its brief is a stop, not a reason to push on.

Name the file that declares a type or field the change relies on, rather than restating its shape. Check each concrete value the brief adds, such as a path, a symbol, or a number, against the remote `main` before sending it.

## What a worker's report holds

1. **Done**: the pull request, and what it changes.
2. **Decisions**: each question the worker answered itself, with its pick, and each it left open.
3. **Docs to change**: shared docs or owner documents that need an edit, with the proposed wording.
4. **Lessons**: what the brief, a rule, or a tool got wrong, and what fixed it, or "none".
