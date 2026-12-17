# Rust

This step sets up the tooling that keeps a Rust repository formatted, linted, and tested the same way on every machine: a pinned toolchain, three checks in CI, one place for house rules, and a setup script for cloud sessions. Write each file for the repository, with its crate names and current versions, rather than pasting the examples whole.

## 1. Pin the toolchain

Write `rust-toolchain.toml` at the root with one exact version, never `stable`:

```toml
[toolchain]
channel = "<version>"
components = ["rustfmt", "clippy"]
```

A new Rust release brings new clippy lints, so a laptop, a CI runner, and a cloud session on different versions disagree about the same branch. rustup reads this file for every `cargo` command in the tree, so CI installs the toolchain from it and names no version of its own. Raise the version in a pull request of its own, and fix what the new clippy reports there.

## 2. Lints in `Cargo.toml`

Set the lint levels in `[workspace.lints]`, and give each crate `[lints] workspace = true`, so every crate shares them:

```toml
[workspace.lints.rust]
unsafe_op_in_unsafe_fn = "deny"

[workspace.lints.clippy]
allow_attributes = "deny"
allow_attributes_without_reason = "deny"
undocumented_unsafe_blocks = "deny"
```

- `allow_attributes` and `allow_attributes_without_reason` turn `#[allow]` into `#[expect(…, reason = "…")]`, which fails once the lint stops firing, so a stale suppression cannot stay.
- `undocumented_unsafe_blocks` fails an `unsafe` block with no `// SAFETY:` comment above it.

Add a lint here when a correction keeps coming up and clippy already has a lint for it.

## 3. House rules in `clippy.toml`

`clippy.toml` at the root is where a repository bans a function or a macro it owns a rule about, with the reason clippy prints beside each violation:

```toml
disallowed-methods = [
  { path = "std::thread::sleep", reason = "Wait for a condition, or use tokio::time in async code" },
]
disallowed-macros = [
  { path = "std::eprintln", reason = "Log through tracing, so the message reaches the log file" },
]
```

Clippy matches a path and nothing else, so it cannot ban a call by its arguments, such as a `px()` call with a bare number. Check that kind of pattern with a test that reads the source, in `tests/source_rules.rs`. The test walks `src/`, matches each line against the pattern, skips the files the rule allows, and fails with every file and line it found, so one run lists every violation.

## 4. CI

One job runs every check on each pull request and each push to `main`, with each step run even after an earlier one fails, so a push reports every failure at once:

```sh
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --all-features
```

`--all-targets` lints test code, examples, and benches too, which `cargo clippy` alone skips. `-D warnings` makes every warning a failure, so a warning never piles up on `main`. Use the feature flags the crate ships with in place of `--all-features` when two features cannot build together. Follow [github.md](github.md) for the required check.

When the app runs only on macOS, run the job on a macOS runner, since a Linux runner cannot build what is behind `cfg(target_os = "macos")`. Cache `~/.cargo` and `target/` keyed on `Cargo.lock` and `rust-toolchain.toml`.

## 5. A setup script for Linux sessions

A cloud session runs on Linux, so a GUI crate for macOS fails to build there unless the session installs what its framework needs. Write `scripts/setup-linux.sh`, make it executable, and name it as the environment's setup script:

```bash
#!/usr/bin/env bash
# Installs what a Linux cloud session needs to run cargo check, clippy, and the tests
# that do not need macOS. Safe to run twice.
set -euo pipefail

cd "$(dirname "$0")/.."

sudo apt-get update
sudo apt-get install -y <the system packages the GUI framework's Linux build needs>

# with no arguments, rustup installs the version rust-toolchain.toml names
rustup toolchain install
cargo fetch
```

Take the package list from the framework's own Linux setup, such as the script that installs GPUI's dependencies in its repository, and keep only what `cargo check` asks for. Run `cargo clippy --all-targets -- -D warnings` and `cargo test` in a fresh Linux container to prove the script is complete.

On Linux, the code behind `cfg(target_os = "macos")` is not compiled, so a session there checks less than CI on macOS does. Say so in `AGENTS.md`, and let CI's run on macOS decide.

## 6. `AGENTS.md`

Add the three checks to the `Issues and sessions` section from [github.md](github.md), with `House rules: clippy.toml, and tests/source_rules.rs for patterns clippy cannot match`. Add `See the app` when the crate has a UI.

## Verify

Run the three CI commands, then break one house rule on purpose, such as an `eprintln!` in `src/`, and check that clippy or `tests/source_rules.rs` fails on it. Undo the break before you report.
