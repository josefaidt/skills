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

The shared context is what every project draws on: shared skills, standards, and reference notes. A coordinator sends a lesson here when it holds beyond its own project, and keeps a project-only lesson in that project's docs. Lessons move one way: up from a project into the shared context, then down to the projects that read it. A coordinator never sends a lesson to another project, and never acts on another project's lesson before it reaches the shared context.

```markdown
### <project>: <the lesson, in a few words>

- **Kind:** lesson
- **Status:** open
- **What happened:** <the miss, and what it cost>
- **Evidence:** <how many workstreams hit it, with links>
- **Proposed change:** <the file in the shared context, and the exact wording or check>
- **Scope:** <why it holds beyond this project, written without names, data, or decisions private to it>
```

The assistant reconciles lessons from every project into one proposal per shared file, and brings the owner that batch. A coordinator never edits the shared context directly.
