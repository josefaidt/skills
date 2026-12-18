# Inbox

The owner may run several projects, each with its own coordinator, and a separate assistant that reads across them. The inbox is the hand-off between them: a durable queue the owner's assistant reads, holding what needs the owner and what one project learned that the others could use. Each coordinator writes to it. The owner can still talk to any coordinator directly, so the inbox adds a path and replaces none.

Write to the inbox the owner set up, such as a file, an issue tracker, or a shared memory folder, named in the project's instructions or `AGENTS.md`. When none is set up, raise items in the coordinator's own chat only, and keep them in GitHub as [issues.md](issues.md) sets out.

## A decision item

The inbox replaces the owner's email for decisions, so each item stands on its own. The owner reads what needs them and why, decides, and moves on. A link is there for depth they may want, never for context they need: if they would have to open the thread to decide, the item is not finished.

```markdown
### <project>: <the decision, as a question the owner answers>

- **Kind:** decision
- **Status:** open
- **Needs you because:** <which kind from the list in SKILL.md, and why no session can make this call>
- **Background:** <three to five plain sentences: what the work is, what happened, and what forced the question. No IDs without a few words beside them>
- **Options:**
  1. <option>: <what it leads to for users, what it costs, and what is hard to undo>
  2. <option>: <the same>
- **Recommendation:** <option>, because <the reason in one or two sentences>
- **If you wait:** <what is blocked, what keeps moving, and by when the answer matters>
- **Today and proposed:** <for an owner document, today's line beside the proposed line; otherwise leave out>
- **How to answer:** <the reply that settles it, such as "take 1", and where: here or the coordinator's chat>
- **Depth:** <links to the thread, issue, or pull request, for optional reading>
```

Before posting, read the item as the owner would, cold, with no thread open. Rewrite any line that needs the thread to make sense.

Mark an item `answered` with the owner's words quoted once they answer, in the inbox or in the coordinator's chat, and act on it there. Never act on an answer nobody quoted. When the question changes or goes away, update the item or mark it `withdrawn` with a line saying why, so the owner never decides something stale.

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
