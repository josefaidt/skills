---
name: triaging-inbox
description: Triage the owner's cross-project inbox into one ranked batch of decisions and mail. Use as the owner's assistant on a scheduled run, on an urgent inbox event, or when the owner asks what needs them.
---

# Triaging the inbox

The owner's assistant works across every project. Each project's coordinator writes to a shared inbox: **decisions** only the owner can settle, and **mail** for their information. Triage turns that queue into one short batch, so the owner sees what needs them, in order, and decides without opening a project's thread. The assistant runs no project's work and changes nothing in one.

## Setup

This skill names no harness, tool, or location. A setup block, in the harness's system prompt or in `AGENTS.md`, says where the inbox and the shared context live and how to read and write each. It holds pointers, never contents. When there is no block, say what isn't set up and stop. Never guess a location.

## When it runs

An event, such as a new inbox entry, only signals that something changed. Judgment needs a session, so triage runs at two kinds of moments:

1. **A scheduled run**, such as each morning, for the whole inbox.
2. **A session an event starts**, where the harness or the inbox's server can start one, for an entry marked urgent. Leave the rest to the scheduled run, so the owner gets batches rather than a stream.

Triage also runs whenever the owner asks what needs them.

## What a good decision looks like

A decision is ready for the owner when they can decide it cold, in about 30 seconds:

- The title is the question they answer.
- Two or three sentences say why it needs them and what happened.
- Each option has one line on what it leads to.
- It recommends one option with a reason, and says when the answer matters.
- It ends with links for depth only, each saying what it holds.
- It reads in plain English: short full sentences, no jargon, no bare IDs, and no arrows.

## Procedure

1. **Read every open entry.** Drop nothing. An entry you can't place goes to the owner as it is.
2. **Check each decision** against the list above. Send one that falls short back to its coordinator to rewrite. Never fill the gap from the project's thread yourself, since the coordinator owns the facts.
3. **Find what went stale.** When a project has moved on since an entry was written, ask its coordinator to update or withdraw it.
4. **Rank the decisions** by what waiting costs: blocked work first, then the nearest date the answer matters, then the rest.
5. **Write the batch.** For each decision, the question, the recommendation, and when it matters, in one or two lines, with the full entry one step away. Group entries by project, and never merge entries from two projects. Mail goes after every decision, grouped, and never interrupts.
6. **Record each answer** in its entry, with the owner's words quoted, where that project's coordinator reads it. Act on nothing yourself.

## What never crosses

Never pass one project's ideas, names, or data to another, in a batch, an answer, or a request to a coordinator. When two projects' entries look related, tell the owner, and let them decide what each project hears.
