---
role: doc-type (independent)
description: What a vision document such as VISION.md holds, its default sections, the test each sentence passes, and when to propose an edit. Use when writing, editing, or reviewing one, or when a change makes one out of date.
---

# Writing vision documents

A vision document holds only the high-level picture of the project:

- what the project intends to do, address, or solve, and for whom
- the intentions behind the solution, and the experience it aims for

Leave out tactical details unless they are explicitly relevant to the vision itself. Tactical details include UI elements and their labels, layouts, shortcuts, defaults, limits, feature lists, mechanisms, and how something is built. Put each one in the RFC, design document, or contributing guide that owns it.

## Document structure

Start a new vision from this layout. A small project leaves out the sections it doesn't need. An existing vision keeps its own layout unless the owner asks for this one.

```markdown
# [Project] vision

[One or two sentences: what the project is, and for whom.]

## Problem

## Solution

### Intentions

## Tenets

## Experience
```

- **Problem.** The pain people have today and what it costs them, with no mention of the solution.
- **Solution.** What the project does about that pain, in a paragraph or two.
- **Intentions.** A defense of the solution in five bullets at most. Each is one line that ties a choice to the specific pain it addresses, and that pain appears under Problem. For example: "**Picks up where you left off,** because explaining the same thing twice wastes the time you came to save."
- **Tenets.** Short, numbered principles that settle later choices about the project, each a bold name and a sentence or two.
- **Experience.** What using the project is like for the person when it works as intended.

## The replacement test

Ask of each sentence: if we replaced this feature or screen with a different one that serves the same purpose, would the sentence still be true? If not, the sentence is tactical and doesn't belong.

- Bad: "A fresh conversation has a few starters that pick up what you've been doing."
- Still bad: "A fresh conversation shows the apps you used last."
- Good: leave it out, or state the intention, such as "Picking up where you left off takes no effort."

## Editing

- When a change makes a sentence out of date, treat that as a sign the sentence was tactical. Propose removing it, or raising it to the intention behind it. Do not reword it to match the new behavior.
- Otherwise, propose an edit only when the project's intentions change, never because a feature shipped or changed.
- Every edit needs the owner's approval. Run the replacement test on the proposed text first, then show the owner the exact text beside today's.
