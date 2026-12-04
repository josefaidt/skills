---
name: working-with-issues
description: 'Work with GitHub issues, reading or writing. Use when asked to "address #N" or work on an issue, given an issue URL, or when filing, editing, sizing, or closing issues, cutting tasks, grooming a milestone, or sorting a finding you won''t fix now.'
argument-hint: "[issue number | #N | issue URL]"
---

# Working with issues

An issue exists so a session with no memory of the project can carry it to a merged pull request without a call a person would want to review.

Read the `Issues and sessions` section of `AGENTS.md` first. It names the repository, its labels, its checks, and its owner documents. When it is missing, load `new-repo`, or ask the user, rather than guessing a label. Then read the reference for what you are doing, before you do anything else:

| You are | Read |
| :-- | :-- |
| Addressing an issue, or given only a number or URL | [references/addressing.md](references/addressing.md) |
| Filing, editing, closing, or auditing issues, or cutting tasks from a design | [references/filing.md](references/filing.md) |
| Only answering a question about an issue | Neither. Read the issue and its comments, and answer |

The rest of this file holds for all of them.

## Sizing

Size measures the reasoning an issue leaves its session, never the files or lines it touches, and it picks the model and effort the session starts on. This table is the only place that maps a size to a model. When a newer model ships, change it here.

| Label | Scope | Model | Effort |
| :-- | :-- | :-- | :-- |
| `size:sm` | The design settles every choice: a move, a rename, a store with a given shape, a setting with its default, a fix the finding spells out, a docs-only change | Haiku | `medium` |
| `size:md` | The default. The design bounds the approach, and the session reasons through edge cases, ordering, concurrency, UI, tests, or callers that change | Sonnet | `high` |
| `size:lg` | Crosses modules, or its shape depends on what the session finds, and still fits one reviewable pull request | Opus | `high` |
| Any, or none | A design or its review, a recommendation for the owner, a new trust boundary such as authentication (which takes `size:lg`), a task that fails the bar below, or splitting work bigger than `size:lg` | Opus | `xhigh` |

`medium` is the floor for Haiku, since `low` skips the checks before a pull request. A session's effort can't exceed its coordinator's.

Size `md` unless the design settles every choice or the task is plainly large. A small model that needs a longer brief and more follow-ups costs more than the larger model it saved. Never size `lg` because a task feels important.

Every issue costs the same overhead whatever its size: a brief, the session's reading before it starts, a review, a report, and a merge. So file fewer, larger issues. Work one session carries in one reviewable pull request is one issue, and small work in the files a task already changes joins that task rather than standing alone. Split only where the split buys something: a part that must land first, a part that needs a different model, a part that needs the owner's hands, or a diff too large to read in one sitting. Work bigger than `size:lg` is a parent with sized sub-issues.

## The bar

The session that picks up a task reads `AGENTS.md`, the skills, the issue and its comments, the RFC statements and design subsections it links, and its coordinator's brief, which names today's files. A task meets the bar when it has:

1. no open question, because every choice is settled in the body or the design, or split into a blocking decision
2. a link to each RFC statement and design subsection it builds, by ID and heading
3. the decisions it rests on, linked to where they were made
4. a `Done when` of outcomes a reviewer confirms from the diff or by running the code
5. a size of `size:lg` or smaller

A task that fails the bar goes to Opus or a person, whatever its size.

## Follow-ups

Sort each finding the work turns up before writing it down anywhere, without asking the user.

1. Fix it in this pull request when the issue's statements or `Done when` need it, or when it sits in a file the pull request already changes and fits the task's size.
2. When it shows that an RFC or the issue is wrong or silent, file one decision issue, with `status:needs-human` only when the answer is behavior. When the gap blocks the `Done when`, stop instead.
3. File anything else outside the scope yourself, under the effort it belongs to, including a security fix a review turns up in merged code. When an open task that no session has started changes the same files, add the finding to that task's body rather than filing a new one. Ask first only when it adds behavior no RFC asks for.
4. Drop a nit that changes no behavior.

Search for an existing issue before filing. Writing "follow-up", "for later", or "TODO" in a pull request, a comment, or a doc is not a record, so link the issue from each place the gap is written.
