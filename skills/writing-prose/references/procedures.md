# Procedures

A procedure is a set of steps someone must follow exactly, such as a runbook, a recovery guide, or a standard operating procedure. Its reader acts on each line before reading the next one, often under pressure, so a sentence with two readings can do harm. These rules follow Simplified Technical English (STE), the controlled language of aerospace maintenance manuals, whose standard is ASD-STE100. Use them too when someone asks for STE or controlled language in any text.

Where these rules differ from `SKILL.md`, they win inside the steps. Do not vary sentence length or choose a richer word there.

## Limits

| What                                  | Limit                                        |
| :------------------------------------ | :------------------------------------------- |
| Sentence that tells the reader to act | 20 words                                     |
| Sentence that describes               | 25 words                                     |
| Paragraph                             | One topic, at most six sentences             |
| Commands in a step                    | One, unless two actions must happen together |
| Nouns in a row                        | Three                                        |

Break a limit only when the shorter text would be wrong, and tell the user which sentence broke it.

## Steps

- Number the steps in the order the reader does them. Open each with its command.
- Give the condition, then the command: "If the build fails, delete the cache." In the other order, the reader may delete the cache before reaching the "if".
- Put a warning above the step it guards. Lead with the command and follow with the danger: "Do not stop the worker. You lose the queue if it stops."
- Say what the reader should see when a step could fail without a sign.
- When the source leaves out a value, such as how long to wait, mark the gap: `[time not given]`.

## Words

- One word has one meaning and one part of speech. When "log" names the file, "log" is not also a verb.
- One thing has one name.
- Choose the plain verb, such as "start" over "initiate" or "remove" over "eliminate". Technical names stay as they are.
- Keep every subject, verb, and article: "the files that are not backed up", not "files not backed up".

## Verbs

- Commands, the infinitive, and the simple present, past, and future cover almost every sentence.
- Use the simple past for a finished action: "the job failed", not "the job has failed".
- Use a past participle only to describe a noun: "the failed job".
- Use an "-ing" word only inside a name, such as "operating temperature". Write "before you commit", not "before committing".
- Say who acts. The passive is for a description whose actor nobody knows.

## Example

Before:

> To rotate the key you'll want to generate a new one in the dashboard and update the secrets manager, making sure to redeploy any services using it, then revoke the old one after waiting a bit, unless something's still using it.

After:

> **Warning:** Do not revoke the old key while a service uses it.
>
> 1. Generate a new key in the dashboard.
> 2. Store the new key in the secrets manager.
> 3. Redeploy each service that uses the key.
> 4. Wait `[time not given]`.
> 5. If no service uses the old key, revoke the old key.

## Final check

1. Count the words in each long sentence.
2. Split each step that holds two commands.
3. Move each condition in front of its command.
4. List every name in the text. Where two names mean one thing, remove one.
5. Compare the steps with the source, so that no fact is lost and no number, result, or step is invented.

## Claims about the standard

Never say that a text complies with ASD-STE100. Compliance means checking each word against the standard's dictionary, which this file does not include. For a document that must comply, send the user to [asd-ste100.org](https://www.asd-ste100.org).

ASD-STE100 and Simplified Technical English belong to ASD, Brussels.
