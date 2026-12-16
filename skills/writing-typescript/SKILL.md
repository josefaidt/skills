---
name: writing-typescript
description: Rules for TypeScript source and a package's file layout. Use when writing or reviewing a .ts or .tsx file, parsing external data, reading env or config, or editing a tsconfig or package.json script.
user-invocable: false
---

# Writing TypeScript

Make the compiler reject what the code cannot handle, and make every package look the same so a reader finds things without searching.

When the repository has a `CODING_STANDARDS.md`, read it first. Its rules win where they differ, and it sets how strictly a review enforces each rule here. This skill covers what it leaves out. Each rule's ID is `ts/` and its name in lowercase kebab case, with code font and punctuation dropped, such as `ts/no-any` and `ts/derive-dont-copy`, and a review cites that ID. Renaming a rule changes its ID, so rename one only when retiring the old ID is acceptable. Examples for each rule are in [references/patterns.md](references/patterns.md).

Several rules have an oxlint rule that checks them on every edit. When the repository's `.oxlintrc` turns one on, trust the linter for it: never restate it in a review, and fix what it reports instead of suppressing it.

| Rule | oxlint rule |
| :-- | :-- |
| No `any` | `typescript/no-explicit-any` |
| No `as` on unchecked data, for object literals | `typescript/consistent-type-assertions` with `objectLiteralTypeAssertions: "never"` |
| Strengthen only to remove a lie, for `!` | `typescript/no-non-null-assertion` |
| Long-form modifiers | `typescript/explicit-member-accessibility` |
| Imports, for `import type` | `import/consistent-type-specifier-style` |
| Kebab-case files | `unicorn/filename-case` |
| Imports, for barrel files | `oxc/no-barrel-file` |

## Types

| Rule | Summary |
| :-- | :-- |
| No `any` | Write the real type. External data and caught errors are `unknown` until narrowed. |
| Parse at the boundary | Run data that crosses in, such as a response body, env, CLI args, a database row, or a file, through a schema and derive its type from the schema. Use the schema library the repository already uses. A new project uses Effect Schema, and reads env and config through Effect `Config`. When a third-party SDK publishes Zod schemas, derive its types from them rather than copying them. Never keep a schema, an interface, and a guard that can drift apart. |
| Trust types inside | Past the parse, never check the same data again. `Record<string, unknown>` ends at the parse, and transport or framework types stay out of a module's exports. |
| No `as` on unchecked data | A cast asserts a shape nothing checked. Use `satisfies` to check a literal without widening it. To remove a cast, find why inference fails: a missing tag, a source type that is too wide, or an unparsed boundary. |
| Narrowing order | Discriminant switch, then `in`, then `typeof` or `instanceof`, then a type guard, then `as` only after validation. |
| Honest type guards | A guard named `isX` or `hasX` checks every part of what it claims. A guard that lies is worse than a cast. |
| Unions over optional bags | Model states as a union with a literal tag, so contradictory combinations cannot be written. A second boolean that must stay in step with the first is the sign you need one. |
| One tag name | Pick one discriminant name, such as `status` or `kind`, and use it in every union. |
| Exhaustive switches | End a switch over a union with `const unhandled: never = value`, so a new member breaks the build where it must be handled. |
| Brand IDs | When two values share a primitive but mean different things, such as a tenant ID and a user ID, brand them. Only a parse function creates a branded value. |
| Build bad values out | Choose a shape where the bad value cannot be written, rather than a check every caller repeats: `[T, ...T[]]` for a non-empty list, `[T, T][]` for pairs, a start plus a duration for a range. |
| Strengthen only to remove a lie | Keep `T[]` while every use works on an empty list. Switch to `NonEmpty<T>` when the loose type forces a `!`, a cast, or a "can't happen" throw. |
| Derive, don't copy | Get types from their source: the schema, as `typeof UserSchema.Type` in Effect or `z.infer` in Zod, `typeof` an `as const` value, `Pick`, `Omit`, `ReturnType`. |
| `as const` for fixed data | Lookup tables and fixed lists are `as const`, which keeps literal types and blocks mutation. |

## Code

| Rule | Summary |
| :-- | :-- |
| Pure logic, thin shell | Business logic lives in pure functions with no framework imports. The handler, route, or command parses input, calls them, and writes the result. |
| Stored and wire data | Persisted JSON carries a version and is parsed where it is read. A wire format ignores unknown fields, so an older reader survives a newer writer. |
| Object arguments | Pass an object when a function takes more than two parameters or two of the same type, so a swap fails to compile. Skip on hot paths. |
| Schema errors name the fix | A validation message names the field as its reader knows it, such as the env variable, and how to correct it, not the type that failed. |
| Throw or return the failure | Throw where a bad value should stop the process, as Effect's `Schema.decodeUnknownSync` or Zod's `parse` does. Return the failure where it becomes a response, as `Schema.decodeUnknownEffect` or Zod's `safeParse` does. |
| Real tests | Never mock what you can run. Use the platform's real test runtime, and mock only a system you cannot run locally. |
| Structured logs | Shipped code logs through a structured logger with the IDs needed to debug from a report, never a bare `console.log`. |
| Long-form modifiers | `public`, `private`, and `protected` on every class member, never `#`. Members are `private` unless something outside calls them. |
| Imports | `import type` for types. Order: types, `node:` and `bun:` built-ins, `react` and `react-dom`, other packages, relative. No blank lines between them, no file extensions, no barrel files. |
| Types first | A module's top-level statements go in four tiers: type imports, runtime imports, types (type re-exports and type declarations, exported or not), then runtime code. A type export never sits among runtime exports. oxfmt sorts only imports, so the rest is the author's and the reviewer's to keep, until a shared lint config enforces it. |
| JSDoc on exported types | Every exported type and each of its properties gets a multiline `/** */` saying what the name cannot: units, formats, defaults, invariants. |
| Comment syntax | `//` for one line. A longer comment is a plain `/* */` block, never stacked `//` lines and never `/**`, which is for API docs. A lint or compiler directive stays a `//` line with its reason on the line above. |

## Layout

| Rule | Summary |
| :-- | :-- |
| Kebab-case files | `parse-config.ts`, even for a file that exports one class or component. |
| Entrypoint at the root | A package's entrypoint is `<name>.ts` beside `package.json`, not `src/index.ts`. |
| Runnable apps use `bin/` | An app that starts a server or CLI has `bin/<name>.ts` with a `#!/usr/bin/env bun` shebang, a `bin` field, a `start` script, and no `exports`, unless the root infrastructure stack deploys it, in which case its one export is the `"./alchemy.stack"` subpath. |
| Modules in `lib/` | `lib/` holds only library code that the entrypoint or `bin/` reaches, grouped by concern, with each module's unit tests beside it. `lib/` has no index file. |
| Suites in `tests/` | End-to-end and integration suites, and the helpers only they use, live in `tests/` beside `package.json`, with end-to-end suites in `tests/e2e/`. A suite with no module of its own never goes in `lib/`. |
| Scripts in `scripts/` | Build, codegen, and one-off scripts go in `scripts/` and run through a `package.json` script. |
| One export for scoped packages | A `@scope/name` package exports only `"."`. Wanting a subpath means the code belongs in the entrypoint or in its own package. |
| Generated files | Never commit build output. The build or setup produces it into a gitignored directory, such as `dist/`. Commit a generated file only when its generator cannot run during setup or the build, and open that file with a comment naming the script that made it. A file another package generates comes through that package's export, never its path. |
| tsconfig | Packages extend a base config that is strict with `moduleResolution: "bundler"`, `verbatimModuleSyntax`, and `"types": []`. Each package lists its ambient types and depends on their `@types/*` packages. |
