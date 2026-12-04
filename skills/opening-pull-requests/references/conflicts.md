# Conflicts

1. Run `git fetch origin`, then `git rebase origin/main`.
2. Resolve each conflict by keeping the intent of both sides, never by taking one side whole. Then trace what the other change added through this branch's new code, since two changes can break each other where git sees no conflict.
3. Run the checks for every area the conflicts touched, and push with `git push --force-with-lease`.
4. Report which files conflicted and how you resolved each.

During a rebase, `--ours` is `main` and `--theirs` is this branch's commit.

Never resolve a generated file by hand. Take `main`'s copy and generate it again.

| File | Resolution |
| :-- | :-- |
| `bun.lock` | `git checkout --ours bun.lock`, then `bun install` |
| `Cargo.lock` | `git checkout --ours Cargo.lock`, then `cargo check`, which adds only what `Cargo.toml` now needs. Never `cargo update`, which also upgrades everything else |
| Any other lockfile | Take `main`'s copy, then run the package manager's plain install |
| A generated database migration | Keep `main`'s files and journal, delete this branch's migration, and generate it again. Read the new SQL before you commit it |
| Other generated code | Take `main`'s copy, and run the repository's generate script |
| A module list or an import block | Keep both sides' lines in the order the formatter wants. In Rust this is usually a `mod` or `use` list |
