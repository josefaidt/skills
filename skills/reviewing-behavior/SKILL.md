---
name: reviewing-behavior
description: "Check an RFC's or PRD's behavior before the maintainer reads it. Use when one is ready for review, before setting `stage: review`, or when asked to check requirements."
---

# Reviewing behavior

The maintainer approves what a new feature does, and every later change a user would notice. A coordinator may approve, on the maintainer's behalf, a later change that only records the maintainer's decision or that no user would notice, and says which in the pull request. This review makes sure that when the maintainer reads an RFC's Motivation and Behavior sections, or a PRD's stories, the only question left is whether these are the right behaviors. Everything an agent can fix gets fixed first, and every decision the author made on the maintainer's behalf is put where the maintainer will see it.

Where `AGENTS.md` gives sessions a standing approval, the author accepts the behavior on the maintainer's behalf once this review is clean, so this review is the last check. Settle each check that would go to the maintainer with your recommendation, in the text, and list it in the report as a pick rather than a question.

Prose style is the author's own sweep under the writing guide, not this review's job. Where the repository's docs use other status words or document types, as an existing document or its docs check shows, write the repository's words for the ones this skill names.

## Inputs

1. The RFC or PRD, and the version on `main` when one exists.
2. The other RFCs and PRDs in the repository, to check that the key is unique and the behavior does not contradict them.
3. `GLOSSARY.md`, when it exists, for the names the statements should use.

## Checks an agent fixes

These have one right answer. Fix them in the document and rerun the review.

- **IDs.** The frontmatter has a `key` no other RFC or PRD uses. Every statement or criterion opens with a bold ID that starts with that key. No ID repeats, and no ID that exists on `main` has moved, been renumbered, or been reused for different text. A removed one is struck through, not deleted.
- **Keywords.** In an RFC, each statement holds one capitalized `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, or `MAY`, and the words never appear in lowercase anywhere in the Behavior section. In a PRD, each story heading carries a P0, P1, or P2 tag.
- **One requirement each.** A statement that joins two behaviors with "and" or "or" becomes two statements.
- **Observable.** Each statement describes what a user, a client, or a test sees: a value, a state, a message, a limit. Rewrite one that names a table, a module, a library, or an algorithm in terms of what it does, and move the mechanism to Design.
- **Specific.** Replace words a test cannot check, such as "quickly", "appropriate", "securely", or "user-friendly", with the value they stand for. When the value is not known, that is a maintainer decision, below.
- **Names.** Each statement uses the glossary's term for each concept, and one term per concept across the document.
- **Sources.** When a statement rests on a specification or a library, read the whole part that decides it, and say which part was not read.

## Checks that go to the maintainer

These need a call the author cannot make. Add each to the Open questions section with the author's recommendation, or to the report below, rather than settling it in the text.

- **Values the author chose.** Every number, limit, default, duration, and message the maintainer did not state, such as a 30-minute expiry. List each one with its ID, so the maintainer approves it knowingly instead of by not objecting.
- **Missing edges.** For each capability, ask what happens on invalid input, on a second attempt, on concurrent use, at a limit, and when a dependency fails. For anything shown, ask how long it stays. For anything saved about a past attempt, ask what makes it out of date. An edge with no statement and no obvious answer is a question.
- **Conflicts.** Two statements that cannot both hold, or a statement that contradicts another RFC or PRD.
- **Scope against motivation.** A capability the Motivation does not call for is scope to confirm or cut. A problem the Motivation names that no capability addresses is a gap.

## Report

When the agent-fixable checks pass, set `stage: review` on an RFC, which stays `status: draft`, in the same pull request and post this as a comment on it, so every session reads the decisions before the document:

```markdown
**Ready for review:** docs/rfcs/password-reset.md (`RESET`)

### Values I chose

- `RESET-3.1` (link lifetime): 30 minutes, the common default for reset links
- `RESET-4.2` (request limit): 5 per hour per account

### Open questions

- Should a reset sign out every other session? Recommendation: yes, since a reset usually follows a suspected compromise.

### Scope to confirm

- Capability 5 (reset by SMS) serves no problem in the Motivation. Cut it, or add the problem.
```

Leave out the fixes the agent made. The diff holds them. When nothing needs the maintainer beyond reading the behavior, say so in one line.

The comment is the record, not the message to the maintainer. Under a standing approval, tell the maintainer in a line or two what the feature will do and the picks you made, and ask nothing. Otherwise bring the maintainer the same decisions in plain English in the chat where you talk: what the feature will do, what each option leads to for users, and your pick, with no IDs and no link to read first.
