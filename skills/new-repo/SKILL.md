---
name: new-repo
description: Set up a new repository, or check that one is fully set up. Use when asked to create, bootstrap, or scaffold a repo, project, or monorepo, or to add CI, labels, or a docs workflow to one, or when a skill finds its setup missing.
argument-hint: "[check | typescript | rust | github | docs]"
---

# New repository

This skill works out what a repository has, shows what is missing, and runs the steps the user picks.

## Find what is set up

Read the repository and print this table with a status for each row: done, partly done, or missing. Change nothing yet.

| Piece | How to tell | Set up by |
| :-- | :-- | :-- |
| Tooling, TypeScript | `package.json` with workspaces, a lint config, and a formatter config | [references/typescript-monorepo.md](references/typescript-monorepo.md) |
| Tooling, Rust | `Cargo.toml`, a `rust-toolchain.toml` with one exact version, a `clippy.toml`, and CI that runs `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, and `cargo test` | [references/rust.md](references/rust.md) |
| Tooling, another language | The language's formatter, linter, and tests in CI, and a pinned toolchain | No reference. Map the TypeScript or Rust reference onto the language's own tools, and record each choice in `AGENTS.md` |
| CI | A workflow that runs every check on each pull request and each push to `main` | The tooling step, or [references/github.md](references/github.md) |
| **Required check** | `gh api repos/<owner>/<repo>/branches/main --jq .protection.required_status_checks.contexts`, or a ruleset from `gh api repos/<owner>/<repo>/rules/branches/main` | [references/github.md](references/github.md) |
| Merge settings and labels | `gh api repos/<owner>/<repo>` and `gh api 'repos/<owner>/<repo>/labels?per_page=100'` | [references/github.md](references/github.md) |
| Issues and sessions | That section in `AGENTS.md` | [references/github.md](references/github.md) |
| Feature docs | A `Requirements and design` section in `AGENTS.md` | [references/docs-workflow.md](references/docs-workflow.md) |

Leave out a row that does not apply, such as Rust in a repository with none.

## Run the steps

Ask once which missing pieces the user wants, with all of them as your pick, then run them in the table's order. Read the reference for each step and follow it. With `typescript`, `rust`, `github`, or `docs`, run that step alone, and still end with whether `main` has a required check. Each step shows what it will change outside the checkout and waits for the user's word, as its own file says.

**Never call the setup done while `main` has no required check.** Without one, auto-merge merges a pull request at once, before CI finishes. When the check can't be required yet, such as before CI's first run, or on a plan that has no branch protection, say so first in your report, with the one step that is left. A check can be required only after it has run once on GitHub.

## Check a repository

With `check`, or when the skills changed since the repository was set up, print the table and go one level deeper. For each piece that a step wrote, compare the repository's copy with what the step would write today, and list the differences in three groups:

1. **Broken.** A script, a CI step, or a skill reads something that no longer matches, such as a status word it does not know or a command that was renamed. Offer to fix these.
2. **Out of date.** The text differs and nothing reads it. Leave these, unless the user wants them.
3. **On purpose.** The repository chose differently. Leave these, and never list one twice: record the choice in `AGENTS.md` when it is not there.

Change only what the user approves.
