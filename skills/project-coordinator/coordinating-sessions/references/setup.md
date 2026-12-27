# Setup block

This skill names no harness, tool, or location for the inbox, the shared context, or the session record. It says only what each is for and what a session may do with it. A short setup block says what each one is in this setup. The harness supplies it in its system prompt, or `AGENTS.md` holds it where there is no custom harness.

## What the block holds

- **Pointers, never contents.** Say where each thing lives and how to read and write it. Lessons load on demand, by matching their tags against the project.
- **Only what this role uses.** A project coordinator reads the shared context, posts to the inbox, and records finished sessions. The cross-project assistant's block also says how to write to the shared context, where it applies the lessons that pass its safety check and asks the owner about the rest. Workstream sessions and workers get what they need from their brief, so their block names neither.

## Template

```markdown
## Shared setup

- **Inbox:** <where it lives>. Post decisions, mail, and lesson candidates with <how to write>.
- **Shared context:** <where it lives>. Read lessons tagged <this project's tags> with <how to read>. Read only.
- **Session record:** <where it lives>. Record each finished session with <how to write>, and read the results with <how to read>.
```

For example:

```markdown
## Shared setup

- **Inbox:** the `inbox` MCP server. Post with its `post_entry` tool.
- **Shared context:** the `context` MCP server. Read lessons tagged `rust`, `desktop-app` with its `find_lessons` tool. Read only.
- **Session record:** the `metrics` MCP server. Record with its `record_session` tool, and read the results with `coordination_report`.
```

## With no block

When a session finds no setup block, it says that the inbox or the shared context isn't set up, raises decisions in its own chat, and keeps every lesson in the project. With no session record, it records nothing. It never guesses a location.
