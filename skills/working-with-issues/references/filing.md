# Filing, editing, closing, and auditing issues

Keep issues few, thin, and linked, so the owner's attention goes to decisions rather than triage. Sizing, the bar, and how to sort a finding are in `SKILL.md`. An issue is a briefing, so a body says the problem, the outcome that ends it, and how someone checks that. [issue-body.md](issue-body.md) has the body format and how to write a `Done when`, and [commands.md](commands.md) has the `gh` commands.

## Hierarchy

Milestones are releases or efforts, and every open issue sits in exactly one.

| Kind | Holds | Label | Title |
| :-- | :-- | :-- | :-- |
| Tracker | The parent for one feature, linking its RFC or PRD | `kind:tracker` | A noun phrase: `Password reset` |
| Task | One pull request's worth of work | `kind:task`, or `kind:bug` or `kind:security` for a defect | An imperative: `Expire reset links after 30 minutes` |
| Decision | A question answered before tasks can proceed | `kind:decision`, plus `status:needs-human` on a behavior question | Starts with `Decide` |

A tracker links its RFC and holds no requirements. A task with sub-issues is a parent: it keeps its kind, drops its size, and takes a noun phrase. GitHub's sub-issue links form the tree. A behavior question, meaning one about what a user sees, does, or pays, or what data the product keeps, belongs to the owner, unless `AGENTS.md` gives sessions a standing approval. Then the session that hits it answers it with its recommendation in the RFC, and files no decision. A design question belongs to an agent, and the session that hits one answers it in the design.

## Labels and titles

Use only labels that exist, read with the labels call in [commands.md](commands.md). Never create, rename, or delete one unless the user asks. When none fits, name the label you would add and why.

| Prefix | Rule |
| :-- | :-- |
| `kind:` | Exactly one, from the hierarchy |
| `priority:` | Exactly one, `0` most urgent to `3` |
| `size:` | Exactly one on every task and decision that is not a parent |
| `status:needs-human` | On a behavior decision, or work that needs a person's hands, such as a real device, an account, or a key |
| `area:` | One per labeled folder whose behavior the issue changes |

| Priority | The issue |
| :-- | :-- |
| `priority:0` | Is on the critical path to the milestone, or fixes a security defect in shipped code |
| `priority:1` | Is needed for the milestone |
| `priority:2` | Belongs in the milestone, which holds without it |
| `priority:3` | Waits for spare capacity, and nothing depends on it |

Choose the priority, milestone, and size yourself and name them in your report. A value the user sets stands. Titles use sentence case and never name the kind.

## Relationships

A blocked-by relationship means the issue cannot start or finish until the other closes. A sub-issue link means it is part of a parent or tracker. Record both in GitHub, never as a label or a body line. Two tasks that only share files need no relationship, since the coordinator settles overlap in each wave's briefs.

Fix these yourself and name them in your report:

1. **Priority inversion.** A blocker is never less urgent than anything it blocks, directly or through a chain.
2. **Milestone inversion.** A blocker sits in the same milestone as what it blocks, or an earlier one.
3. **Cycles.** The usual cause is a `Done when` that needs work the issue itself blocks. Move that check into the blocked issue.

## Procedures

**Filing.** Search open and closed issues as its own command, with the search call in [commands.md](commands.md), and read each hit, since same-day duplicates from parallel sessions are the most common clutter. Choose labels and milestone, check the design and decisions that already answer part of it, write the body to a scratch file, check it against the bar, create it, then add its relationships and sub-issue link and check priorities across every edge you added.

**Cutting tasks from a design.** File one wave at a time, when it is ready to start, so each `Done when` is written against the tree that builds it. Cut as few tasks as reviewable pull requests allow, grouping the work by the files it changes, so small work rides with the task that touches the same code. Check that the wave's tasks together cover every `MUST` statement they claim, each exactly once, and that their blocked-by edges match the order the design needs.

**Editing.** Fetch the body to a file right before editing, since other sessions edit the same issues. An open pull request that closes the issue builds against the copy its author read, so comment on it with what changed.

**Closing.** A merged pull request closes its issue only when it targets the default branch. After a merge, check the issue closed, and close it yourself with a comment naming the pull request when it didn't. Otherwise close an issue yourself only as a duplicate, superseded, or a decision answered elsewhere, each with a comment saying why. Ask before closing for any other reason.

**Auditing a milestone.** Run the audit query, record as relationships the dependencies bodies state in prose, check each issue against merged work since it was filed, look for duplicates, and check the gotchas under "Relationships" and for tasks missing a size or parent. Fold small tasks no session has started into the task that changes the same files: move their `Done when` items and links into its body, size it again, and close each as superseded, naming the task it joined.
