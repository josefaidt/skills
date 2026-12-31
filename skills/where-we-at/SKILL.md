---
name: where-we-at
description: 'Say what changed, what waits on the user, and what comes next. Use when asked "where are we at?", "where we at", "catch me up", "what''s next?", "what''s left?", or "anything else on our list?"'
---

# Where we at

Assume the user remembers their last message of substance and nothing after it. Tell them what changed since then, what waits on them, and what comes next, so they can decide from this reply alone. Notifications, subagent or session reports, and the question that loaded this skill are not messages of substance.

Keep this turn read-only. Do not change code, start anything, or post anything. Check the current state before you describe it, rather than answering from memory:

1. Each pull request, CI run, and session this chat touched.
2. In a repository with an `Issues and sessions` section in `AGENTS.md`, each open `status:needs-human` issue (`gh api 'repos/<owner>/<repo>/issues?labels=status:needs-human&state=open'`) and each open pull request.
3. The session's own list of what is left, such as a plan or a memory file.

Leave out a source the question does not reach, such as GitHub for a chat that never touched it.

## Voice

Use plain words and short sentences, with no jargon, as one person catching up another. Say what changed for the user, not how you did it, as in "the tests pass" rather than "CI is green". Leave out rule IDs, hashes, file paths, commands, and counts unless the user needs one to act. Call each pull request, branch, or session by a name the user would know.

## Shape

1. One sentence naming what waits on the user, or saying nothing does. If nothing happened, nothing waits, and nothing is left to do, say so and stop.
2. What happened, in under 100 words: one line per thing the user asked for, saying what came of it and whether it is done, running, failed, or unchecked. Never call something done that still waits on the user. Put a screenshot or a small diagram first when a picture explains a change faster than words, at most six boxes with a few words each, and only from facts you have.
3. The decisions. Each is a call only the user can make, such as an approval, a merge, a product choice, or access you lack. Work you can still do yourself is not one, and never invent one to fill the list. A change that the repository's rules let ship before the user is asked is not a decision either. Report it under what happened, with how to undo it. For each decision, give in about 30 words the call, your pick, what it changes for users, the evidence for your pick, and the risk, even when low. When several items share a call, state the call and your pick once, then one line per item, riskiest first. For a choice between options, give each option's gain and cost.
4. What comes next, in at most three lines: what is running, then what you would start and why it goes first. When the user asked what is left, list all of it instead, in the order you would do it, and say when nothing is.

Answer the question they asked first. For "what's next?", the fourth part leads.

Never drop a decision or shrink it to a count to save words. The reply grows with the number of decisions.
