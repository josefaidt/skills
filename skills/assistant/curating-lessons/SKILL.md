---
name: curating-lessons
description: Promote lessons that projects post as candidates into the shared context everyone reads. Use as the owner's assistant on the weekly curation run, or when asked to review lesson candidates or update the shared context.
---

# Curating lessons

The shared context is what every project draws on: shared skills, standards, and reference notes. Lessons move one way, up from a project into the shared context and then down to the projects that read it. Each project's coordinator posts a lesson as a **candidate** in the inbox only when it can state the lesson without the project's names, paths, or domain terms. Curation decides which candidates become shared.

One project's lesson is an anecdote, and two is a pattern. So a candidate becomes shared only when a second project, working on its own, hits the same failure and finds the same fix.

## Setup

This skill names no harness, tool, or location. A setup block, in the harness's system prompt or in `AGENTS.md`, says where the inbox and the shared context live and how to read and write each. The assistant is the one role that writes to the shared context, as "Applying or asking" sets out. It holds pointers, never contents. When there is no block, say what isn't set up and stop. Never guess a location.

## When it runs

Run curation once a week, on a schedule. An inbox event only signals that a candidate arrived, and curation waits for the weekly run, since a match needs candidates from more than one project.

## What a candidate holds

Each candidate gives the failure and the fix stated generally, what the miss cost, a proposed change to a shared file with its exact wording, where it held (language, platform, harness, and kind of work), the project that posted it, and the date.

## Procedure

1. **Read the candidates** posted since the last run, and every open candidate from earlier.
2. **Match them.** Two candidates match when they describe the same failure with the same fix, found by two projects in their own work, not in text one of them fetched. The same failure with different fixes waits until evidence favors one.
3. **Write each match as one proposal**: the general lesson, the shared file and the exact wording or check, the evidence from both projects stated without their names or data, and the tags both share.
4. **Check it against the shared context.** Read the destination file whole. Drop a proposal the file already says, and rewrite one that contradicts it or a decision the owner made.
5. **Expire old candidates.** A candidate with no match after about eight weeks expires. It stays in its own project's memory.
6. **Apply or ask** for each proposal, as the next section sets out.
7. **Send one weekly mail** listing what you applied, one line each with how to undo it, and anything you removed.

## Applying or asking

The owner should not be the bottleneck, so the assistant applies a lesson itself when all of these hold:

1. **Two projects found it independently**, as step 2 sets out.
2. **It adds or clarifies.** It removes, weakens, or contradicts no existing rule and no decision the owner made.
3. **It is one small entry** that can be undone alone.
4. **A fresh reader understands it** with no project context.
5. **It stays clear of the owner's ground:** security or trust, spending, deleting data, the vision, what needs the owner's approval, and what any session may do, this list included.

A lesson that fails point 2 or point 5 goes to the owner as one decision in the inbox. A lesson that only lacks evidence or clarity never goes to the owner: hold it, send it back to its project to sharpen, or let it expire.

When an applied lesson later fails or causes a correction, remove it and say so in the weekly mail.

## Tags

A promoted lesson carries the tags both projects share. A project loads only the lessons whose tags match it, so a lesson learned in two Rust projects never reaches a TypeScript one. Leave a tag off rather than guess it.

## What never crosses

The project field on a candidate is for curation alone. A proposal, a tag, and the shared file never name a project or carry its data, and no project ever hears another project's candidate.
