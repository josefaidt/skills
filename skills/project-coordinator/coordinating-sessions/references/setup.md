# Setup block

This skill names no harness, tool, or location for the inbox or the shared context. It says only what each is for and what a session may do with it. A short setup block says what each one is in this setup. The harness supplies it in its system prompt, or `AGENTS.md` holds it where there is no custom harness.

## What the block holds

- **Pointers, never contents.** Say where each thing lives and how to read and write it. Lessons load on demand, by matching their tags against the project.
- **Only what this role uses.** A project coordinator reads the shared context and posts to the inbox. The cross-project assistant's block also says how to write to the shared context, where it applies the lessons that pass its safety check and asks the owner about the rest. Workstream sessions and workers get what they need from their brief, so their block names neither.

## Template

```markdown
## Shared setup

- **Inbox:** <where it lives>. Post decisions, mail, and lesson candidates with <how to write>.
- **Shared context:** <where it lives>. Read lessons tagged <this project's tags> with <how to read>. Read only.
```

For example:

```markdown
## Shared setup

- **Inbox:** the `inbox` MCP server. Post with its `post_entry` tool.
- **Shared context:** the `context` MCP server. Read lessons tagged `rust`, `desktop-app` with its `find_lessons` tool. Read only.
```

## With no block

When a session finds no setup block, it says that the inbox or the shared context isn't set up, raises decisions in its own chat, and keeps every lesson in the project. It never guesses a location.
