# Rust tests

## Layout

| Test | Goes in | Because |
| :-- | :-- | :-- |
| Unit | An inline `#[cfg(test)] mod tests` in the module's file | It can reach private items |
| Integration | A file in `tests/` | It compiles as its own crate and sees only the public API |
| Doc | A `///` example in a library | It shows the public API, and `cargo test` runs it |
| Binary, end to end | A file in `tests/` that runs `env!("CARGO_BIN_EXE_<name>")` | A test crate can't import a binary crate |

Shared helpers for integration tests go in `tests/common/mod.rs`. A file directly in `tests/`, such as `tests/common.rs`, is built as a test crate of its own. Each file in `tests/` links separately, so a few larger files build faster than many small ones.

Put logic in `lib.rs` and its modules, and keep `main.rs` thin, so tests can import it.

## Naming

The ID opens the function name in snake_case. A second behavior goes in the test's own doc comment, in the ID's normal form.

```rust
/// Also covers RESET-3.3.
#[test]
fn reset_3_2_rejects_a_used_link() {}
```

A coverage script such as `criteria-coverage.ts` reads functions marked `#[test]`, or by a path that ends in `::test`, such as `#[tokio::test]`. It counts a test marked `#[ignore]` too, so give an ignored test no ID.

## Shared state

`cargo test` runs the tests of one binary on threads of one process.

- Environment variables and the current directory belong to the whole process. Pass them in as arguments instead. `std::env::set_var` is `unsafe` from the 2024 edition on.
- Give each test its own temporary directory, port `0`, and database.
- A `static` keeps its value from one test to the next.

## Async and time

Use the runtime's test attribute, such as `#[tokio::test]`. Control time with `#[tokio::test(start_paused = true)]`, which needs tokio's `test-util` feature and the current-thread runtime, instead of sleeping.

Pause the clock only in a test with no real I/O. A paused clock jumps to the next timer whenever every task waits, so a timeout around a socket, a file, a child process, or a channel fed by another thread fires at once, before the I/O can finish. Give such a test the real clock and a timeout long enough for a loaded machine.

Check a timeout before you await it. Call `tokio::time::timeout` with the duration you mean, and when the test needs the timeout to fire, assert that the result is `Err(Elapsed)`. A test that awaits the inner future alone hangs on the bug it should catch.

## Results and panics

Return `Result` from a test and use `?` for setup. Use `assert_eq!` so a failure prints both values, and `assert!(matches!(…))` with a message for an enum. Give `#[should_panic]` an `expected = "…"`, since any panic passes without it. Prefer asserting on an `Err` value to catching a panic.

## Ways a test passes without testing

| Mistake | Instead |
| :-- | :-- |
| `cargo test <filter>` matches nothing, and prints `0 passed` with a success code | Read the count on each `test result:` line |
| A filter reaches the wrong binary | Add `--test <file>`, `--lib`, or `-p <crate>` |
| An assertion in a spawned thread or task | Join the thread or `await` the handle, and unwrap its result |
| `#[ignore]` left in | Remove it before the commit. `cargo test -- --ignored` runs those |
| A test behind a feature that is off | Run `cargo test` with the features CI uses |
| `cargo nextest` is green | It runs no doc tests, so run `cargo test --doc` as well |

When you restore old source to see a test fail, a compile error is not a failure of the test. Change the body of a function and keep its signature, so the test still builds. `cargo check` and `clippy` without `--all-targets` skip test code.
