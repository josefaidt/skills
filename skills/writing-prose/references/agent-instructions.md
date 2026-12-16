# Agent instructions

Agent instructions are text an agent acts on: a skill, an `AGENTS.md`, a subagent or output style, a prompt, or a brief that starts a session. The reader has no memory of the conversation that produced the text, follows it literally, and pays for every line in context. Write for that reader first, and for the person who maintains the file second.

## Shape

1. **Say when it applies.** The agent picks a skill from its description alone, so the description names the situations that call for it, in the words a user would type. Every session loads every description, so keep each one under 250 characters.
2. **State the outcome and its check.** "Every MUST behavior has a test that names its ID" can be checked. "Ensure good coverage" cannot.
3. **Give the rule, then its reason in a clause.** An agent that knows the reason applies the rule to the case nobody listed.
4. **Name the real thing.** Give the path, command, flag, or symbol, and check that it exists.
5. **Say where to stop.** Name what the agent must leave alone, and the point where it asks a person.
6. **Say what it needs.** Name the tools a step depends on, such as a shell, the GitHub REST API, a browser, or a desktop app, and what to do when one is missing. A cloud session may have no hooks, no GraphQL, and no `gh pr`.

## By kind

| Kind | Holds |
| :-- | :-- |
| Skill | One kind of task. `SKILL.md` has what every run needs, and `references/` has what only some runs need, with a link that says when to load each file |
| `AGENTS.md` or `CLAUDE.md` | What every session in the repository needs and cannot read from the code, and pointers to the rest. It loads each time, so cut hardest here |
| Output style | How every reply reads. It holds no project facts and no steps for one task |
| Subagent or brief | The goal, the files to read, what is already ruled out, the limits, and what the answer must contain. It is the only context that agent gets |

## Rules

- State a rule once, in the file where the agent needs it. Two copies drift apart, and the agent follows whichever it read last.
- Never copy a fact a source file declares, such as a worker, a binding, a port, a table, a route, a script, or a model ID. Name the file that declares it, or a command that prints it. When a reader needs the table, generate it, and fail CI when the copy is stale.
- Prefer what to do over what to avoid. Keep a "never" for a mistake that does harm or that agents keep making, and give the right move beside it.
- Use capitals and "IMPORTANT" for nothing. When two rules compete, say which wins.
- Show one short example when a rule can be read two ways. Choose one the agent will not copy as content.
- Leave out what any capable agent does unprompted, such as "write clean code".
- Write what is true now. An issue number, a date, or the story of how the rule came about goes stale.
- Move what a machine can check into a lint rule, a script, or a hook.

## Final check

1. Read the text as an agent with no other context. Mark each "it", "the usual way", and unnamed file, and replace it.
2. For each line, ask what the agent would do differently without it. Cut the line when the answer is nothing.
3. Run one real task with the text, and fix what the agent misread.
