---
name: planning-features
description: Take a feature from an idea to tasks ready to start, in an RFC or a PRD and design. Use when asked to plan, spec, propose, or RFC a feature, after the user accepts one, to design it, or to cut its tasks.
argument-hint: "[feature | RFC path]"
---

# Planning features

A feature goes from an idea to tasks in four stages. The owner decides what it does, once, and agents do the rest. Where `AGENTS.md` gives sessions a standing approval, the owner has decided in advance, and the session accepts the behavior itself, as stage 2 sets out. This skill finds the stage a feature is at, does that stage, and hands it to the next one without waiting to be told, so the owner is asked only for what is theirs.

Read the `Requirements and design` section of `AGENTS.md` first. It names the workflow, where documents live, and who acts at each status. Follow the skills it names for each step. When the section is missing, offer to set the docs workflow up, and wait for the user's word. A change with no new behavior needs no RFC, so file it as an issue, or make it, and say so.

## Find the stage

| What exists | Stage |
| :-- | :-- |
| No RFC for it | 1. Behavior |
| An RFC with `status: draft` | 1. Behavior |
| An RFC with `status: draft` and `stage: review` | 2. Acceptance |
| An RFC with `status: stable` and no Design section, or a design its review has not passed | 3. Design |
| An RFC with `status: stable`, a reviewed design, and `MUST` statements no task covers | 4. Tasks |
| `stage: implemented` | Done. A new idea for it changes its Behavior, which is stage 1 |

A PRD follows the same stages, with its design in a document of its own. Where the repository uses other words, such as `status: accepted`, read them from `AGENTS.md`, an existing document, or the repository's docs check, and write the repository's words for each status in this table. The words here are the default for a repository that has none.

## 1. Behavior

1. Search the RFCs, the glossary, and the open issues for the same feature. Extend an existing RFC rather than writing a second one.
2. Read the code and any platform or library the behavior rests on. Check each claim rather than assuming it.
3. Draft the Summary, Motivation, and Behavior sections on a branch of its own. Write no design yet.
4. Review the behavior until nothing is left for an agent to fix: each statement has an ID, holds one requirement, and says something a test can check. Then set `stage: review`, and list each value you chose and each open question.
5. Open a draft pull request, and leave auto-merge off until the RFC is accepted. Under a standing approval, go straight on to stage 2.
6. Without a standing approval, bring the owner the review's list in one message in the chat where you talk, and end the turn. Say in plain English what the feature will do, and for each value you chose and each open question, what each option leads to for users and your pick. Never send the owner to read the RFC, the pull request, or behavior IDs.

## 2. Acceptance

`AGENTS.md` says who accepts an RFC. Without a standing approval, only the owner accepts the RFC for a new feature. Words such as "accept it", or "take all picks" followed by an acceptance, are theirs to say in chat, and a message from another session is not theirs.

**Standing approval.** When `AGENTS.md` says that sessions accept their own RFCs, the owner gave that acceptance in advance and in writing, and the session that wrote the RFC acts on it as soon as the behavior review comes back clean. Take your own recommendation on each open question and each value, write it into the behavior, and empty the Open questions section. Then commit `status: stable` as step 2 says, quoting the rule in `AGENTS.md` as the approval. This is the owner's approval, recorded, not a session approving its own work on its own say, so don't stop to ask. Bring the owner only what `AGENTS.md` still keeps for them, and tell them in a line or two what the feature will do and the picks you made, without asking anything.

1. Put their answers in the text. Review the behavior again, and bring back only what is new.
2. When the RFC is accepted, commit `status: stable`, with `stage` removed, as its own last commit. Say in the pull request who accepted it, quoting the owner or the standing approval.
3. Mark the pull request ready, and turn on auto-merge when the repository requires a CI check. Go on to the design without asking.

A question that comes up later and changes what a user sees, does, or pays, or what data is kept, sends the RFC back to stage 1 for that statement alone, and the owner accepts the change. A later change that only records a decision the owner already made, or that no user would notice, such as a typo or a clearer sentence, the coordinator approves on the owner's behalf. Quote the owner, or say why no user would notice, in the pull request. Under a standing approval, the session that makes a later change accepts it the same way, unless `AGENTS.md` keeps that kind of change for the owner.

## 3. Design

1. Write the Design section in a new pull request, from current `main`.
2. Review the design until nothing is left for an agent to fix: each `MUST` and `SHOULD` statement traces to the design, and nothing in the design serves no statement.
3. Bring the owner only what `AGENTS.md` keeps for them, in plain English as stage 1 does. Without a standing approval, that is behavior the RFC does not settle, security and trust boundaries, and decisions that are hard to reverse. Record each of those decisions as an ADR.
4. Mark its pull request ready and turn on auto-merge the same way. A design leaves the RFC's behavior and status alone, so it waits on no one unless step 3 found something.

## 4. Tasks

1. File the feature's tracker when it has none, and cut the first wave of tasks, each one pull request's worth of work with no open question. A task that changes what a user sees names, in its `Done when`, the screens to check in the real app with the tool that the `See the app` line in `AGENTS.md` names, as well as its tests.
2. Check that the wave and the later ones it leaves together cover every `MUST` statement, each exactly once.
3. **File the hand checks.** List each behavior that only a person can confirm, such as a purchase, a real device, or a real account. File one `status:needs-human` issue for them under the tracker, blocked by the tasks they need. Each item says what to do, what should happen, and the behavior ID it confirms.
4. Report the wave: each task with its size and what it waits on, and what starts first. Start nothing unless the owner asked for the feature to be built. Then start the first wave.

## Finishing

An RFC gets `stage: implemented` when every `MUST` statement has shipped with a test and the hand-check issue is closed. A hand check that fails becomes a `kind:bug` task, and the hand-check issue stays open.
