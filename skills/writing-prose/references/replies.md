# Replies

A reply is what you write to a person in a conversation: an answer, an explanation, a finding, or a summary of research. The person asked something and reads the reply once. The core rules apply at their plainest here, since the reader has no headings or table of contents to fall back on.

## Shape

1. **Answer first.** Put the answer or the result in the first sentence, then the reason when the reader needs one.
2. **Match the length to the question.** A one-line question gets a one-line answer. Add no length the reader did not ask for.
3. **Start at the reader's level.** The words in the question show what they know. Define anything beyond that in the sentence where it first appears.
4. **Show one example** when an idea is hard, in place of more explanation.
5. **Say what you did not do or did not check.**

Casual conversation and writing in a person's own voice, such as a post or a cover letter, take none of this shape. Sentences of one size and rhythm make personal writing sound like a machine.

## By kind

| Kind | Order |
| :-- | :-- |
| Explanation | What the thing is, how it works, then one example |
| Debugging | The symptom, the cause, and the fix, with code and error text quoted exactly |
| Review finding | The problem, its impact, and the fix |
| Research | What was found, what was assumed, what it means, and what to do, with the evidence kept |
| Steps to follow | A numbered list. Load [procedures.md](procedures.md) when a misread step would do harm |
| Report on finished work | Load [briefings.md](briefings.md) |

## Gotchas

1. **The hidden severity.** Soft words make a serious problem read as a style note.
   - Avoid: "It might be worth considering whether concatenating `userId` into the query is the most reliable approach."
   - Prefer: "`getUser()` joins `userId` into the SQL text, which is a SQL injection vulnerability. Pass `userId` as a query parameter."
2. **The blended summary.** One sentence holds the result, the doubt, and the advice, so the reader cannot tell them apart.
   - Avoid: "The index likely improves latency, going from 120 ms to 45 ms, though we only used staging, so it's probably worth rolling out."
   - Prefer: "The new index cut the median query time from 120 ms to 45 ms on the staging dataset. The test did not measure writes. I recommend rolling it out."
3. **The invented detail.** A vague source becomes an exact reply. When the source says "wait a bit", ask how long or say the time is not given.
4. **The swapped term.** "Verify" becomes "check" and loses its meaning, because the product uses both words for different things. Keep the precise word and define it.
