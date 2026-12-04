# TypeScript and JavaScript tests

These rules assume Vitest. Use the repository's runner when it has another.

## Layout

A module's unit tests sit beside it in `lib/`, as `writing-typescript` lays out. Integration and end-to-end suites go in `tests/` beside `package.json`, with end-to-end suites in `tests/e2e/`, named `*.e2e.ts` so Vitest's default include never runs them with the unit tests.

Run the suite with the `package.json` script, such as `bun run test`. `bun test` starts Bun's own runner instead, which reads neither the Vitest config nor its projects.

Give each workspace a `test` script that runs once (`vitest run`). `vitest` alone watches, and never ends in CI.

## Naming

The ID opens the title. A test that checks two behaviors lists both.

```ts
it("RESET-3.2 rejects a used link", async () => {})
it("RESET-3.1 RESET-3.2 expires a link after one use or 30 minutes", async () => {})
```

Keep the format the repository already uses, such as a colon after the ID. The coverage script that `setup-docs-workflow` installs reads the ID from anywhere in a `*.test.*`, `*.spec.*`, or `*.e2e.*` file, so a comment or a skipped test counts too. Never leave an ID in either.

## Environments

- Code that runs in a worker runtime is tested in it, such as workerd through Vitest's Cloudflare plugin, with real local bindings.
- A DOM test uses Testing Library, and finds an element by role and name, label, text, or test id, never by a styling class. A simulated DOM has no layout and ignores cascade layers, so a test of either runs in a real browser.
- Replace time with fake timers, and put real ones back after each test.

## Ways a test passes without testing

| Mistake | Instead |
| :-- | :-- |
| A promise assertion with no `await`, such as `expect(run()).rejects.toThrow()` | `await` it |
| An assertion inside a `catch` or a callback that may never run | `expect.assertions(n)`, or `await expect(run()).rejects` |
| `it.only` or `it.skip` left in | Remove it before the commit |
| A `.test.ts` file no project's `include` matches | Run the file by path, and check that its tests are counted |
| A snapshot written on its first run | Read the snapshot, and assert the part that matters |
| `JSON.stringify` on a value that may be an error | Read the error's fields, since it prints `{}` |
