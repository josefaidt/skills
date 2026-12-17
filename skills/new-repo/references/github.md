# GitHub repository

This step sets up the GitHub side of a repository: where `main` lives, how pull requests merge, the labels that sort and route issues, and the section of `AGENTS.md` that tells an agent how this repository runs its issues and sessions. Each step checks before it changes, so running it on a repository that is already set up changes nothing and reports that.

Every step is an outward change to the user's repository, so show the user the steps you will run and what each changes, and wait for their word before the first one. Their word covers the steps you listed and nothing later.

## Before you start

1. Resolve the repository: the one the user named, or the one `git remote get-url origin` names in the current checkout. Stop if `gh api user` fails or the user can't administer it, as `gh api repos/<owner>/<repo> --jq .permissions.admin` shows.
2. Read what exists: `gh api repos/<owner>/<repo>`, `gh api 'repos/<owner>/<repo>/labels?per_page=100'`, `gh api 'repos/<owner>/<repo>/milestones?state=all'`, and `git ls-remote --heads origin`. Report what differs from each step below before changing anything.

## Steps

### 1. `main` on GitHub, and the default branch

Check `git ls-remote --heads origin main`. When it prints nothing, `main` exists only locally, and every pull request has nothing to target. Push it with `git push origin main` once the user agrees, since it publishes whatever local `main` holds.

Then make `main` the default branch: `gh api -X PATCH repos/<owner>/<repo> -f default_branch=main`. GitHub reads `Closes #N` only on a pull request into the default branch, so with any other default, every merge leaves its issue open. A repository whose first push was a feature branch has that branch as its default, which is easy to miss. A clone made before the change keeps the old branch as `origin/HEAD`, so run `git remote set-head origin --auto` in it.

### 2. How pull requests merge

Set squash merges only, auto-merge on, and the head branch deleted after a merge:

```sh
gh api -X PATCH repos/<owner>/<repo> \
  -F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
  -F allow_auto_merge=true -F delete_branch_on_merge=true \
  -f squash_merge_commit_title=COMMIT_OR_PR_TITLE -f squash_merge_commit_message=COMMIT_MESSAGES
```

A squash keeps one commit per pull request on `main`, which is what a reviewer and `git log` read. Every pull request then merges by auto-merge, which waits for the checks the next step requires. Without a required check there is nothing to wait for, and auto-merge merges at once, so leave auto-merge unused until the next step is done.

### 3. CI and branch protection

Every check a pull request must pass runs in CI, and branch protection on `main` requires it, so no agent or person has to remember to run the checks before a merge. Write `.github/workflows/ci.yml` with one job that runs every check on each pull request and each push to `main`. Give each step after the first `if: ${{ !cancelled() }}`, so it runs even after an earlier one fails and one run reports every failure. A repository that already has CI keeps it, once it runs every check.

Pick the runner for what the build needs. GitHub-hosted Linux suits most repositories. A build that needs macOS on a private repository costs ten times as many minutes on a GitHub-hosted runner, so offer the user a self-hosted runner on their own Mac, which also keeps the build warm between runs. A self-hosted runner runs every pull request's code on that machine, so use one only for a private repository that runs no workflows from forks.

GitHub can require a job only after it has run once. Open the pull request that adds CI, let it run, then require it on `main`. This is what makes auto-merge safe, so never skip it quietly. When it can't be done yet, say so first in the report.

```sh
gh api -X PUT repos/<owner>/<repo>/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": false, "checks": [{ "context": "<job name>" }] },
  "enforce_admins": false,
  "required_pull_request_reviews": null,
  "restrictions": null
}
JSON
```

`strict: false` lets a branch merge when CI passed on it, even when `main` has moved since. With `true`, each merge leaves every other pull request out of date, and auto-merge stalls because it never updates a branch. The cost of `false` is that two pull requests that each pass alone can break `main` together, so CI also runs on each push to `main`, and a failure there is fixed before anything else merges. `enforce_admins: false` lets the owner push or merge past a failing check, so ask the user whether they want that bypass. Branch protection on a private repository needs a paid GitHub plan, and GitHub answers 403 without one.

### 4. Labels

Create the label set in [labels.md](labels.md) with the calls it gives, which update a label that already exists instead of creating a second. Leave every other label alone, and list any that overlap a label in the set, such as `bug` beside `kind:bug`, for the user to merge or delete.

The labels do three jobs: `kind:` says what an issue is, `priority:` orders it, and `size:` says how much reasoning it leaves its session, which picks the model a coordinator starts it on. `status:needs-human` marks work an agent must not pick up. Add `area:` labels only for the busiest folders, one per folder, from what `git log --stat` shows changes most, and ask the user before adding more than a few.

### 5. A first milestone

When the repository has no open milestone and the user has work in mind, create one named for what it delivers: `gh api repos/<owner>/<repo>/milestones -f title="<name>" -f description="<what it delivers>"`. Every open issue sits in exactly one milestone, so the issue skills need one to file into.

### 6. The `Issues and sessions` section of `AGENTS.md`

Write this section into `AGENTS.md`, filling each value from the repository. Issue and coordination skills read it for everything that differs between repositories, so a value left out is one each session has to guess.

```markdown
## Issues and sessions

- Repository: `<owner>/<repo>`. Issues use the labels `kind:`, `priority:`, `size:`, `status:needs-human`, and `area:<folder>` for <folders>.
- Checks, in order: `<name>`: `<command>`, one per check a pull request must pass, such as `fmt`: `cargo fmt --check`.
- CI: the `<job name>` job in `.github/workflows/ci.yml` runs these checks on each pull request and push to `main`, and branch protection requires it. A failure on `main` is fixed before anything else merges.
- Merging: every pull request merges by squash auto-merge, which its session turns on once the review is done and the pull request is ready. <Any exception, such as a breaking change that waits for the owner.>
- Owner documents: <VISION.md, an RFC's Behavior and status, ADRs, GLOSSARY.md>. The coordinator approves wording that only records the owner's decision, quoted in the pull request, or that no user would notice. The rest, and every change to <VISION.md>, waits on the owner, who hears each choice in plain English in chat.
- House rules: <where a correction becomes a check, such as a rule in `.oxlintrc.jsonc` for TypeScript, or `clippy.toml` and a source-scanning test for Rust>.
- See the app: <how a session looks at the real app after a change to what a user sees, such as `bunx playwright test --project=screens` for a web app, or the branch a native app's scenario captures are pushed to, such as `scenario-captures/pr-<n>`>. Leave this line out when the repository has no UI.
- Assignee for issues in flight: <a bot account, or none, in which case an open pull request alone marks an issue in flight>.
```

## Report

Start with whether `main` requires a check, since auto-merge waits for nothing without one. Then say what changed and what was already right, step by step, and any label the user should merge or delete. Leave nothing half set: when a step fails partway, say which commands ran.
