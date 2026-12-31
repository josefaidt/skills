---
name: writing-tests
description: Rules for tests that fail when the behavior they name breaks, in TypeScript, JavaScript, or Rust. Use when writing, fixing, or reviewing a test, deciding where one belongs, naming it, or checking that it can fail.
---

# Writing tests

A test earns its place by failing when the behavior it names breaks. These rules hold in any language. Load the reference for the one you are writing in, since test layout, naming, and the ways a test passes without running all differ:

| Language                  | Reference                                            |
| :------------------------ | :--------------------------------------------------- |
| TypeScript and JavaScript | [references/typescript.md](references/typescript.md) |
| Rust                      | [references/rust.md](references/rust.md)             |

The repository's own test rules, in `AGENTS.md` or a skill of its own, win over this skill. They name its commands, helpers, and suites.

## Where a test belongs

- **At the layer that holds the behavior.** A test that two requests never share a session belongs where the per-request state lives, not in a component that renders no user.
- **Against the real thing when you can run it.** A test that needs a database, a queue, or a file system uses a real local one. A mock can't show that a link works only once or that a migration applies. Fake only what cannot run locally.
- **At the caller's side of the boundary.** Drive a server through its request handler and a library through its public interface.
- **On the real platform for what a user sees.** A headless test platform, such as jsdom or GPUI's no-op text system, does not lay out text as the real one does, so a layout test that passes there can break in the app. Back a layout fix with a picture of the real app, and say in the pull request that the test alone does not cover it.
- **Beside its own data.** Each test makes the rows, files, and IDs it uses, and shares none, so tests run in any order and in parallel.

Look for an existing helper before you write one.

When an issue's `Done when` names a test at the wrong layer, put it at the right one, and say so in the pull request.

## What a test asserts

- Assert what a caller or an attacker can observe: a status, a body, a message, a row left behind.
- For a security path, assert the negative too. A link fails its second use, and a token fails for another account.
- A test of an early return asserts that what it prevents is absent, the error log included.
- Wait for a condition, never for a fixed time.

## Naming

Where the repository gives behavior IDs such as `RESET-3.2`, a test names each behavior its assertions check, in the form its language's reference gives. Name an ID only in a pull request that delivers that behavior, since a coverage check counts any named ID as tested. A test of behavior no document states names none.

## See it fail

A test that passes against the broken code proves nothing, so watch each new test fail before you trust it.

1. **For a fix**, commit, restore the old source with `git checkout <base> -- <files>`, run the test, and put the fix back with `git checkout HEAD -- <files>`. Do this only when `git status --short` shows nothing for those files, since the second checkout discards uncommitted work.
2. **For new behavior**, delete only the lines that implement it, run the test, and put them back. Restoring a source that lacks a symbol the test uses fails for the wrong reason.
3. **Read the failure.** It must be the assertion you wrote. A compile error, a missing import, or a setup crash is not a test failing for the behavior.
4. **Check that the tests ran.** A filter that matches nothing can pass.

Break one thing at a time: each comparison, filter, sort key, guard, and limit the change adds. One that no test catches is a missing test. When a break changes nothing anyone can observe, say so in the pull request rather than writing a test that cannot fail.

Say plainly which of these you did not run.

## When a test fails

A failure in code the diff does not touch, with a different test each run, points at machine load. Check the load, then rerun only those files before you treat it as a bug. When it happens in CI, record it in an issue with the run's link before the rerun, since the same failure twice has a cause. Never fix a failure by loosening an assertion, adding a sleep or a retry, or skipping the test.
