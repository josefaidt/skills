# Commands

Every call goes through `gh api` and GitHub's REST API, which works wherever `gh` is signed in. Some sessions, such as Claude Code's cloud sessions, refuse `gh pr`, `gh issue`, `gh run`, and GraphQL, so never reach for those first. `<owner>/<repo>` is the repository, `<n>` the pull request's number, and `<sha>` its head commit. Quote any path with a query string, since zsh globs `?`.

## Opening and reading

```sh
# Open a draft, with the body from a scratch file
gh api repos/<owner>/<repo>/pulls -f title='<title>' -f head='<branch>' -f base=main -F draft=true -F body=@<file>

# Rewrite the body after a push changed what it says
gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@<file>

# State, draft flag, mergeability, and head commit
gh api repos/<owner>/<repo>/pulls/<n> --jq '{state, draft, mergeable, mergeable_state, head: .head.sha}'

# The issues the body closes: each match must sit outside a code span
gh api repos/<owner>/<repo>/pulls/<n> --jq .body | grep -oiE '\b(close[sd]?|fix(e[sd])?|resolve[sd]?) #[0-9]+'

# After the merge, confirm each issue closed
gh api repos/<owner>/<repo>/issues/<issue> --jq .state
```

## Checks and CI

```sh
# Required checks, from branch protection and from rulesets; both empty means none
gh api repos/<owner>/<repo>/branches/main --jq .protection.required_status_checks.contexts
gh api repos/<owner>/<repo>/rules/branches/main --jq '.[] | select(.type == "required_status_checks") | .parameters.required_status_checks[].context'

# Each check on the head commit, with its id
gh api 'repos/<owner>/<repo>/commits/<sha>/check-runs?per_page=100' --jq '.check_runs[] | [.id, .name, .status, .conclusion] | @tsv'

# The log of a failed GitHub Actions job: its check run id is its job id
gh api repos/<owner>/<repo>/actions/jobs/<job id>/logs

# Rerun the failed jobs once: the run id is the number after /actions/runs/ in the check's details_url
gh api -X POST repos/<owner>/<repo>/actions/runs/<run id>/rerun-failed-jobs
```

## Merging

```sh
# Merge now, only if the head is still the commit the checks passed on
gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=squash -f sha=<sha>

# Bring a branch that is behind up to date
gh api -X PUT repos/<owner>/<repo>/pulls/<n>/update-branch

# Delete the branch, when the repository doesn't; a cloud session may refuse this, so leave the branch then
gh api -X DELETE repos/<owner>/<repo>/git/refs/heads/<branch>
```

## The three steps REST can't do

Marking a draft ready, turning auto-merge on or off, and resolving a review thread exist only in GraphQL. Use the session's own route for them when it has one, and the `gh` command otherwise.

| Step | Claude Code cloud session | Elsewhere |
| :-- | :-- | :-- |
| Mark ready | `gh api -X POST repos/<owner>/<repo>/pulls/<n>/ccr/ready_for_review` | `gh pr ready <n>` |
| Turn on squash auto-merge | `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/ccr/auto_merge -f merge_method=squash` | `gh pr merge <n> --auto --squash` |
| Turn auto-merge off | `gh api -X DELETE repos/<owner>/<repo>/pulls/<n>/ccr/auto_merge` | `gh pr merge <n> --disable-auto` |
| List review threads | `gh api repos/<owner>/<repo>/pulls/<n>/ccr/review_threads` | The GraphQL query in [review-threads.md](review-threads.md) |
| Resolve a thread | `gh api -X POST repos/<owner>/<repo>/pulls/<n>/ccr/comments/<comment id>/resolve` | The GraphQL mutation in [review-threads.md](review-threads.md) |

When a session refuses GraphQL, its error names the routes it offers instead. Read it rather than guessing.
