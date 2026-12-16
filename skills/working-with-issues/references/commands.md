# Commands

`<owner>/<repo>` is the repository the `Issues and sessions` section of `AGENTS.md` names. Every call goes through `gh api` and GitHub's REST API, which works wherever `gh` is signed in, including sessions that refuse `gh issue`, `gh pr`, and GraphQL. Quote any path with a query string, since zsh globs `?`. The issues endpoints also return pull requests, which carry a `pull_request` key, so filter them out where it matters.

```sh
# Search before filing, as its own command
gh api -X GET search/issues -f q='repo:<owner>/<repo> is:issue <terms>' --jq '.items[] | [.number, .state, .title] | @tsv'

# Labels and milestones
gh api 'repos/<owner>/<repo>/labels?per_page=100' --jq '.[].name'
gh api 'repos/<owner>/<repo>/milestones?state=all' --jq '.[] | "\(.number)\t\(.title)\t\(.state)"'

# Create: labels repeat, and the milestone is its number, not its title
gh api repos/<owner>/<repo>/issues -f title='<title>' -f 'labels[]=kind:task' -f 'labels[]=priority:2' -f 'labels[]=size:md' -F milestone=<milestone number> -F body=@<file>

# The REST id that relationship calls take, which differs from the issue number
gh api repos/<owner>/<repo>/issues/<number> --jq .id

# Blocked by
gh api -X POST repos/<owner>/<repo>/issues/<blocked>/dependencies/blocked_by -F issue_id=<blocker id>
gh api -X DELETE repos/<owner>/<repo>/issues/<blocked>/dependencies/blocked_by/<blocker id>

# Sub-issue
gh api -X POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child id>

# Swap a priority
gh api -X DELETE repos/<owner>/<repo>/issues/<n>/labels/priority:2
gh api repos/<owner>/<repo>/issues/<n>/labels -f 'labels[]=priority:1'

# Comment
gh api repos/<owner>/<repo>/issues/<n>/comments -F body=@<file>

# Open pull requests that mention an issue you edited
gh api -X GET search/issues -f q='repo:<owner>/<repo> is:pr is:open <n>' --jq '.items[] | [.number, .title] | @tsv'
```

## Closing

Comment first, then close with the reason, as two calls.

| Case | Comment | Close |
| :-- | :-- | :-- |
| Merged, but the issue stayed open | `Done in #<pr>.` | `gh api -X PATCH repos/<owner>/<repo>/issues/<n> -f state=closed -f state_reason=completed` |
| Duplicate | `Duplicate of #<original>. <why>` | `gh api -X PATCH repos/<owner>/<repo>/issues/<n> -f state=closed -f state_reason=duplicate` |
| Superseded by other work | What superseded it | `gh api -X PATCH repos/<owner>/<repo>/issues/<n> -f state=closed -f state_reason=not_planned` |
| Decision answered elsewhere | Where the decision is recorded | `gh api -X PATCH repos/<owner>/<repo>/issues/<n> -f state=closed -f state_reason=completed` |

## Auditing a milestone

List its open issues, then read each one's relationships. Each relationship call returns the linked issues with their `number` and `state`.

```sh
gh api 'repos/<owner>/<repo>/issues?milestone=<milestone number>&state=open&per_page=100' --jq '.[] | select(.pull_request | not) | [.number, ([.labels[].name] | join(",")), .title] | @tsv'

gh api repos/<owner>/<repo>/issues/<n>/dependencies/blocked_by --jq '.[] | [.number, .state] | @tsv'
gh api repos/<owner>/<repo>/issues/<n>/dependencies/blocking --jq '.[] | [.number, .state] | @tsv'
gh api repos/<owner>/<repo>/issues/<n>/sub_issues --jq '.[] | [.number, .state] | @tsv'
# 404 means it has no parent
gh api repos/<owner>/<repo>/issues/<n>/parent --jq .number
```
