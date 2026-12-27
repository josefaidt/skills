# Inbox

The owner may run several projects, each with its own project coordinator, and a separate assistant that reads across them. The inbox is the hand-off between them: a durable queue the owner's assistant reads, holding what needs the owner and what one project learned that the others could use. Each project coordinator writes to it. The owner can still talk to any project coordinator directly, so the inbox adds a path and replaces none.

Write to the inbox the owner set up, such as a file, an issue tracker, or a shared memory folder, named in the project's instructions or `AGENTS.md`. When none is set up, raise items in the coordinator's own chat only, and keep them in GitHub as [issues.md](issues.md) sets out.

## Two kinds of entry

The inbox holds two kinds of entry, so the owner can tell at a glance what needs them:

- **Decision**: something only the owner can settle. It is the one kind that interrupts them.
- **Mail**: for the owner's information only, such as a weekly digest, a finished result, or a lesson batch already approved. Mail never interrupts, and the owner reads it in batches.

When an entry fits neither, it stays in the project's own chat. Write every entry in plain English: short full sentences, everyday words, no jargon, no bare IDs, and no arrows.

## A decision

A decision reads in about 30 seconds, in 80 words or fewer before its links. It is a blend of an email and an issue that actually needs the owner, so they decide without opening a thread or switching context.

```markdown
### <project>: <the question the owner answers>

<Two or three sentences: why it needs you, and what happened.>

1. <Option>: <what it leads to, in one line.>
2. <Option>: <what it leads to, in one line.>

I recommend <option>, because <one sentence>. It matters by <when, or what waits on it>.

Go deeper:

- <link>: <what it holds, such as the pull request with the diff>
- <link>: <what it holds, such as the thread where it came up>
```

Every decision ends with one to three links for going deeper, each saying what it holds: the pull request, issue, document, or thread where the detail lives. The links are for depth only, never for context the owner needs to decide.

Before posting, test it on a fresh reader as [communicating.md](communicating.md) sets out, and rewrite any sentence that needs the thread to make sense. Mark it answered with the owner's words quoted once they reply, in the inbox or in the coordinator's chat, and act on it there. Never act on an answer nobody quoted. When the question changes or goes away, update it or withdraw it with a line saying why, so the owner never decides something stale.

## Mail

Mail is shorter still: a title and one to three sentences of what happened and what it means for the owner, with a link to the full result. A sender that already emits events, such as a digest server, writes mail to the inbox instead of a chat message.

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

One project's lesson is an anecdote, and two is a pattern. The assistant promotes a candidate only once a second project independently reports the same failure with the same fix, tags it by where it applies, and expires candidates no project matches, as [prompts/assistant.md](prompts/assistant.md) sets out under "Curation". The owner approves each promotion before the shared context changes.
