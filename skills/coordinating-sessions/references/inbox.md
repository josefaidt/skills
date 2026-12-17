# Inbox

The owner may run several projects, each with its own coordinator, and a separate assistant that reads across them. The inbox is the hand-off between them: a durable queue the owner's assistant reads, holding what needs the owner and what one project learned that the others could use. Each coordinator writes to it. The owner can still talk to any coordinator directly, so the inbox adds a path and replaces none.

Write to the inbox the owner set up, such as a file, an issue tracker, or a shared memory folder, named in the project's instructions or `AGENTS.md`. When none is set up, raise items in the coordinator's own chat only, and keep them in GitHub as [issues.md](issues.md) sets out.

## A decision item

Write each decision so the owner can act on it without opening the thread it came from.

```markdown
### <project>: <the choice, in a few words>

- **Kind:** decision
- **Status:** open
- **Blocks:** <what waits on it, or "nothing yet">
- **Choice:** <what has to be decided, in one or two plain sentences>
- **Options:**
  1. <option>: <what it leads to for users>
  2. <option>: <what it leads to for users>
- **Recommendation:** <option>, because <reason in one sentence>
- **Today and proposed:** <for an owner document, today's line beside the proposed line>
- **Where to talk:** <link to the coordinator's chat>
- **Record:** <links to the issue or pull request that holds it>
```

Mark an item `answered` with the owner's words quoted once they answer, in the inbox or in the coordinator's chat, and act on it there. Never act on an answer nobody quoted.

## A shared-context lesson

The shared context is what every project draws on: shared skills, standards, and reference notes. Lessons move one way: up from a project into the shared context, then down to the projects that read it. A coordinator never sends a lesson to another project, never acts on another project's lesson before it reaches the shared context, and never edits the shared context directly.

### Where a lesson starts

Every lesson starts in the project's own memory or docs, where the coordinator reconciled it. It becomes a candidate for the shared context only when it passes this check: **state the lesson without the project's names, paths, or domain terms.** A lesson that can't be stated that way stays local and is never posted.

### Posting a candidate

```markdown
### <the lesson, in a few words, with no project names>

- **Kind:** lesson
- **Status:** candidate
- **Project:** <the project that saw it>
- **Failure:** <what went wrong, stated generally>
- **Fix:** <what fixed it, stated generally>
- **Cost:** <what the miss cost, and how many workstreams hit it>
- **Proposed change:** <the file in the shared context, and the exact wording or check>
- **Applies to:** <language, platform, harness, and kind of work where it held>
- **Posted:** <date>
```

The project field is for the assistant, which never passes it on to another project.

### How a candidate becomes shared

One project's lesson is an anecdote, and two is a pattern. The assistant matches candidates on a weekly pass:

1. **Promote on a second project.** When a second project independently posts the same failure with the same fix, the assistant merges the two into one proposal for the owner. Same failure with a different fix is a choice for the owner, with both fixes.
2. **Tag what it applies to.** A promoted lesson carries the tags both projects share: language, platform, harness, and kind of work. A project loads only the lessons whose tags match it.
3. **Expire the rest.** A candidate no second project matches within about eight weeks expires. It stays in its own project's memory.

The owner approves each promotion, as a batch with the other proposals, before the assistant changes the shared context.
