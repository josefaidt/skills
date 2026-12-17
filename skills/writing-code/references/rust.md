# Rust

How the rules in the skill apply to Rust. A Rust repository with the usual setup turns on the clippy lints named here in `Cargo.toml`, so a violation fails `cargo clippy` before a reviewer sees it.

## Suppressions

Write `#[expect(<lint>, reason = "…")]`, never `#[allow]`. An `expect` fails with `unfulfilled_lint_expectations` once the lint stops firing, so a suppression goes when the code it excused goes. The `reason` takes the place of the comment the skill asks for above a directive, in a form the compiler keeps. clippy's `allow_attributes` and `allow_attributes_without_reason` enforce both.

```rust
#[expect(clippy::cast_possible_truncation, reason = "a frame index fits in u32 for any real recording")]
let index = frame as u32;
```

When a lint fires under one configuration and not another, a plain `expect` fails in the configuration where it stays silent. Scope it with `cfg_attr` to the configuration that needs it. The common case is code that only the binary calls, which is dead in the test build:

```rust
#[cfg_attr(test, expect(dead_code, reason = "called only from main"))]
fn install_menu_bar() {}
```

Scope a suppression to the smallest item that needs it. A macro from another crate that triggers a lint, such as `objc`'s `msg_send!`, which tests `cfg(feature = "cargo-clippy")` and so triggers `unexpected_cfgs`, gets an inner attribute at the top of the module that calls it, never at the crate root:

```rust
#![expect(unexpected_cfgs, reason = "objc's msg_send! checks cfg(feature = \"cargo-clippy\")")]
```

At the crate root it would also hide a mistyped `cfg` anywhere else in the crate.

## `unsafe`

Every `unsafe` block has a `// SAFETY:` comment directly above it. The comment says which invariant the block relies on and why it holds here, such as the pointer that is non-null because the caller checked it. clippy's `undocumented_unsafe_blocks` fails a block without one.

- An FFI or Objective-C call, such as `msg_send!`, counts as its own unsafe operation. When a block holds several, the comment covers each call, or the block splits so each call gets its own.
- An `unsafe fn` has a `# Safety` section in its doc comment that lists what a caller must guarantee. The `// SAFETY:` comment at each call site answers that list.
- A comment that says only "this is safe" is the excuse comment from the skill. Name the invariant, or the comment does not count.

```rust
// SAFETY: `window` is the NSWindow this view was created with, and AppKit keeps it alive while the
// view is on screen. `setTitle:` takes an NSString, which `title` is.
unsafe { msg_send![window, setTitle: title] };
```

## Comment syntax

`///` is for the API docs of the item below it, and `//!` for the module or crate it sits in. Everything else is a `//` line. Write no `/* */` blocks.
