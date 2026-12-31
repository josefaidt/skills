---
name: opening-pull-requests
description: Take a branch to a reviewed pull request that merges itself. Use when opening or pushing to a pull request, writing its title or body, fixing its CI, answering review threads, turning on auto-merge, or resolving conflicts.
---

# Opening pull requests

A pull request should reach `main` already reviewed, already consistent with the rest of the tree, and short to read. This skill takes a branch from its last edit to a merge. It works the same for a branch with an issue and one without.

Read `AGENTS.md` first. Its `Issues and sessions` section, when there is one, names the checks, the owner documents, and how pull requests merge. The rules in `AGENTS.md` win over this skill, and a repository's own pull request skill wins too.

Talk to GitHub through `gh api` and its REST endpoints, which work wherever `gh` is signed in, including cloud sessions that refuse `gh pr`, `gh issue`, and GraphQL. [references/commands.md](references/commands.md) has the call for each step below, and the three steps REST cannot do.

## Procedure

1. **Reread the diff.** Run `git fetch origin`, rebase onto `origin/main`, and read `git diff origin/main...HEAD` whole.
2. **Leave nothing describing the old tree.** For each thing the diff removes, renames, moves, or changes the behavior of, run `git grep` over the whole tree for its name and for the words prose uses for it. Fix each doc, comment, and test title that is now false. Report an owner document or shared doc instead of editing it, when the repository reserves those.
3. **Run the checks** `AGENTS.md` names, in order. Without a list, run what CI runs. Fix the cause of a failure, and never skip, disable, or loosen a check.
4. **Commit and push.** Follow the repository's commit rules. When it has a commit hook, join the two with `git commit … && git push`, since a push after a refused commit sends the old tip. Never bypass a hook.
5. **Open a draft** against the default branch, so it can't merge before its review. Write the body to a scratch file and pass it as `-F body=@<file>`. Where the harness tracks pull requests, register it there and let the harness report CI. Never poll CI yourself.
6. **Confirm the issue link.** Read the body back from GitHub and check that each issue it closes follows a closing keyword, as `Closes #12`, outside any code span. A keyword that is missing, misspelled, or inside backticks closes nothing.
7. **Review it in this session.** Run the harness's code review against `origin/main`, such as `/code-review <pr>` in Claude Code. When the repository has written standards, such as a `CODING_STANDARDS.md`, check the diff against those too. Read the whole diff before reporting a finding. When the review's output is cut short, read the file it was saved to. Fix each finding that holds, with a test where the fix changes behavior, or answer why it does not apply. Rerun the checks and push.
8. **See the real app.** When the diff changes what a user sees, such as a layout, a style, or a screen's text, look at the real app on its real platform before you call the change done. Tests alone do not show it, and a headless test platform can pass a layout that breaks on the real one. Use the tool that the `See the app` line in `AGENTS.md` names, such as Playwright for a web app or the scenario captures for a native one. Without that line, ask the user which tool to use, and keep the pull request a draft. Compare each picture with what the change should look like, fix what is wrong, and link the pictures in the body.
9. **Mark it ready**, as its own command.
10. **Turn on auto-merge**, as the next section describes.
11. **Report** the pull request's URL and head commit, the issue it closes, each check by name and what it concluded, what the review found and what changed, the pictures you read, and anything you could not check. Say whether auto-merge is on.

## Merging

Every pull request merges by auto-merge, and the session that opened it turns it on, whether or not a coordinator started that session. Never ask anyone to merge.

1. Check that CI is required, through branch protection or a ruleset. When neither names a check, auto-merge merges at once with nothing tested, or GitHub refuses it. Leave the pull request ready instead, and tell the user that the repository needs a required check. Offer to set one up.
2. Turn on squash auto-merge, as its own command. When GitHub refuses because the required check has already passed, merge it now with the REST merge call, passing the head commit so a late push can't slip in. Where the repository forbids merging by hand, its rule wins: leave the pull request ready and report it instead. Delete the branch after only when the repository doesn't delete merged branches itself.
3. Retarget each pull request stacked on this branch to the default branch before this one merges, since deleting the branch closes them. After the merge, rebase each with `git rebase --onto origin/main <old base> <branch>`.

Keep the pull request a draft, with auto-merge off, while any of these holds:

- It changes an owner document, such as an RFC's behavior, and the wording is not yet approved, by the owner or by a standing approval in `AGENTS.md` that the session has committed.
- A finding from its review is open.
- It needs a check only a person can make before the change is safe on `main`.
- It changes what a user sees, and nobody has looked at the real app yet.

**After auto-merge is on, push nothing more.** A commit pushed after the squash merge never reaches `main`. For a finding that arrives late, check the pull request's state first. When it is still open, turn auto-merge off, confirm that it is still open, fix the finding, push, and turn auto-merge on again. When it has merged, fix it in a new pull request, or report the finding when a coordinator started this session.

A pull request that stays open with every check green is usually behind `main`, in a repository that requires an up-to-date branch. Auto-merge does not update a branch. Update the branch once, and CI runs again.

## Title and body

The title becomes the squash commit's header, with ` (#<number>)` after it, so it follows the repository's commit rules with that suffix counted toward any length limit. No git hook sees a title, so CI may check it. Check it before opening to save a CI cycle. Say what the change does in the imperative.

The body is a briefing. Use the repository's template when it has one.

1. `Closes #<n>` for each issue it finishes, with the keyword once per issue, and `Part of #<n>` for one it only partly addresses. Any form of close, fix, or resolve right before a number closes that issue, even in "does not fix #12", so write "leaves #12 open".
2. Two or three sentences: the outcome for the person it serves, the approach, and the behavior IDs or decision it implements.
3. At most three notes on what a reviewer would otherwise miss, such as a departure from the issue, a risk, or a decision they might question.
4. What it leaves out, each with the issue that tracks it.
5. Which checks ran and what each reported, the pictures of the real app for a change a user sees, and what you could not check.

When a later commit changes something the body says, rewrite those lines after the push.

## CI failures

Read only the failing steps: list the head commit's check runs to find the failed job, then read that job's log. Reproduce the failure with the same command and fix the cause. A failure that does not reproduce and touches nothing in the diff gets one rerun, once it is on record. Search the open issues for the test's name and its error first. File one with the run's link when none covers it, and add the link when one does. A second failure is real, on this pull request or any other, so find its cause. Report CI by check name, since one passing check says nothing about another.

## Review threads and conflicts

Answer every thread on a pull request you work on, as [references/review-threads.md](references/review-threads.md) sets out. Resolve conflicts as [references/conflicts.md](references/conflicts.md) does, by rebasing and never by merging `main` in unless the repository says to.
