# Merging

The workstream session merges each pull request in its workstream. The coordinator keeps `main` green across workstreams, and merges a small task it runs without a workstream session. Every call here uses the GitHub REST API through `gh api`, which works wherever `gh` is signed in.

## Reading a pull request

1. Read its state, head, draft flag, and mergeability with `gh api repos/<owner>/<repo>/pulls/<pr> --jq '{state, draft, mergeable, mergeable_state, auto_merge, head: .head.ref, sha: .head.sha}'`, and its files with `gh api 'repos/<owner>/<repo>/pulls/<pr>/files?per_page=100' --jq '.[].filename'`.
2. Skim the diff for anything outside the issue's outcome and the brief, such as a dependency upgrade, a new committed key, or a change to an owner document. Send an owner-document change to the coordinator.
3. Check the behavior IDs the pull request claims are tested, with the repository's coverage check when it has one.
4. When a report and its pull request disagree, ask the worker before telling anyone else.

## Safe to merge

A pull request is safe to merge when:

1. **A review worker or a second session reviewed it**, and every finding is fixed or answered.
2. **CI is required and passes.** A repository with no required check gets one before the first workstream session starts.
3. **It merges cleanly.** A conflict in a shared line, such as a module list or an import, is the workstream session's to resolve on the branch. Anything larger goes back to an author worker to rebase.
4. **It changes no owner document**, or the coordinator approved the wording.

Merge by auto-merge once all four hold. When one stops holding, turn auto-merge off before anything else. Auto-merge has no REST endpoint on GitHub itself, so use the route the harness offers, or `gh pr merge <pr> --auto --squash` and `gh pr merge <pr> --disable-auto` where `gh` porcelain works. When neither works, squash-merge directly with `gh api -X PUT repos/<owner>/<repo>/pulls/<pr>/merge -f merge_method=squash -f sha=<head sha>` once checks pass, passing the head so a late push can't slip in.

## Keeping `main` green

At each report, the coordinator reads the last CI run on `main`. When it failed, every workstream session turns off auto-merge on its open pull requests and `main` gets fixed first, since two changes that passed alone can break it together.

Where branch protection requires an up-to-date branch, each merge leaves the other pull requests behind, and auto-merge never updates them. Update the branch of the oldest one that is `behind` with auto-merge on, with `gh api -X PUT repos/<owner>/<repo>/pulls/<pr>/update-branch`, one at a time across all workstreams. The coordinator names the order when two workstream sessions wait at once.

## After a merge

1. Confirm the merge commit, and fast-forward the base branch to the remote `main`.
2. **Catch late commits.** Run `git log --oneline origin/main..origin/<head>`. A worker can push after its pull request merged, and a squash merge never takes those commits. Carry any that hold into a new pull request from `main`.
3. Rebase any open change in the workstream whose files the merge touched. The coordinator tells other workstream sessions whose files it touched.
4. Report the merge to the coordinator, with what it unblocks.
