---
name: building-with-effect
description: Set up and structure a TypeScript project that uses Effect, with services and layers, a vendored copy of Effect's source, and module guides. Use when adding Effect to a project, starting an Effect app, or auditing how one uses Effect.
---

# Building with Effect

How a project that uses [Effect](https://effect.website/) is set up so that people and agents write it the same way. Every dependency is a service, layers wire the services together in one place, and one runner per entrypoint runs the program. Agents learn Effect's API from Effect's own source at the version the project installs, never from memory, because Effect 4 renamed and moved much of what Effect 3 taught.

When the repository has a `CODING_STANDARDS.md` or an Effect standards document, its rules win where they differ. This skill covers what they leave out, and the setup they assume.

## Reference files

| File | Use when |
| :-- | :-- |
| [references/agent-context.md](references/agent-context.md) | Vendoring Effect's source into `repos/effect/`, or writing or regenerating the module guides in `.guides/` |
| [references/resources.md](references/resources.md) | Looking for a real example to copy a pattern from: Effect's docs, example repositories, starters, talks, and other skills |

## Version

Use Effect 4, where `Schema`, `Config`, and `Context` ship in the core `effect` package. Read the installed version from `node_modules/effect/package.json` before you write code, and read its declarations when an API in this skill or in your memory does not compile. The installed declarations win over every example, this skill's included. Use only exports that Effect does not mark `@stability unstable` or `@stability experimental`, since those change in a minor release.

A worker or any other bundle that ships to users imports by module path, such as `import * as Effect from "effect/Effect"`, since the `"effect"` barrel pulls every module into the bundle. A script or a server that nobody downloads may import from the barrel.

## Agent context

Set these up once per repository, before the first Effect code. [references/agent-context.md](references/agent-context.md) has the steps.

1. **Effect's source in `repos/effect/`.** A shallow clone of [Effect-TS/effect](https://github.com/Effect-TS/effect) at the tag of the installed version, such as `effect@4.1.4`, that a `prepare` script keeps in step with the lockfile. It is read-only reference: an agent reads `repos/effect/LLMS.md`, the topic guides in `repos/effect/ai-docs/src/`, and a module's source and tests before it guesses an API, and code never imports from it.
2. **Module guides in `.guides/`.** One short file per Effect module the project uses, such as `.guides/layer.md` or `.guides/stream.md`, that an agent writes from the vendored source and tests. Each guide records the version it was written from, and an Effect upgrade regenerates every guide.
3. **A pointer in `AGENTS.md`.** Two lines: read `repos/effect/` and the matching guide in `.guides/` before writing Effect code, and never import from `repos/`.

## Services and layers

| Rule | Summary |
| :-- | :-- |
| Every dependency is a service | A database, a cache, an SDK client, a queue, a clock that a test controls, and the current request each sit behind a `Context.Service` class. Code reaches them with `yield* Service`, so the `R` channel of every function names what it needs. |
| No module-scope clients | Never build a client at module scope or pass a binding down as a parameter. The service's layer builds it, so a test swaps it with another layer. |
| Layers live on the service | Put the production layer on the service class as `static readonly layer`, or as `static layerFrom(source)` when it needs a value only the entrypoint holds, such as a Cloudflare `env` binding. Build it with `Layer.effect(Service)(Effect.gen(...))` and return `Service.of({ ... })`, or with `Layer.sync` when building it cannot fail. |
| One composition root | Each entrypoint has one module that merges the app's layers, provides their dependencies with `Layer.provide`, and hands the result to its runner. `Layer.provide` hides a dependency, and `Layer.provideMerge` exposes it too, so use `provideMerge` only when a caller needs both. Never reach for `Layer.mergeAll` or `provideMerge` just to make the types compile. |
| Service IDs name their package | Give each service an ID of `"@scope/package/Name"`, so two services with the same class name never collide. |
| `Context.Reference` for defaults only | Use a `Context.Reference` for a value with a safe default, such as a feature flag. Never hide a credential, a database, or another real dependency behind a default, because a missing layer then fails silently instead of at compile time. |

```typescript
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"

export class Mailer extends Context.Service<
  Mailer,
  { readonly send: (message: Message) => Effect.Effect<void, MailerUnavailable> }
>()("@acme/mail/Mailer") {
  public static readonly layer = Layer.effect(Mailer)(
    Effect.gen(function* () {
      const apiKey = yield* MailerConfig
      const client = new MailClient({ apiKey })
      return Mailer.of({
        send: Effect.fn("Mailer.send")(function* (message) {
          yield* Effect.tryPromise({
            try: () => client.send(message),
            catch: (cause) => new MailerUnavailable({ cause }),
          })
        }),
      })
    }),
  )
}
```

## Request context is a service, never AsyncLocalStorage

What a request establishes, such as the tenant its hostname resolves to, the signed-in user, or a request ID, is a service that the runner provides for that one request with `Effect.provideService` or a per-request layer. An operation reads it with `yield* SignedInUser`, never from its input and never from `AsyncLocalStorage`.

- The type checker proves the value is there. An operation that needs `SignedInUser` does not compile until a caller provides it, where `AsyncLocalStorage.getStore()` returns `undefined` at run time.
- A test provides the context it wants with one layer and calls the operation directly, with no request and no store to set up.
- Effect's fibers carry their context across `yield*`, forks, and schedules, so nothing needs a runtime that supports async context.

A caller cannot choose the user or tenant it acts for when operations read them from a service, since only the middleware that verified the request provides it. Keep a framework's own `AsyncLocalStorage` API, such as Next.js `headers()`, at the edge: the route reads it once and provides the value as a service.

## Running a program

| Rule | Summary |
| :-- | :-- |
| One runner per entrypoint | Only one module per worker, server, or CLI calls `Effect.runPromise`, `Effect.runFork`, or a `ManagedRuntime`. A route hands its program to the runner, which provides the layer and turns each failure into a response. Nothing under `lib/` runs an Effect. |
| Operations in `lib/` | Business logic is a named operation written with `Effect.fn("name")(function* () {})`, so its span carries the name. It takes decoded input, reads context from services, and fails with tagged errors. A route decodes, calls the runner, and answers. |
| Tagged errors in the error channel | A failure a caller acts on is a `Schema.TaggedError` or `Data.TaggedError` class in the error channel, never a `null`, a status string, or a thrown error. The runner maps every tag through an exhaustive `switch`, so a new tag fails the build until it is mapped. |
| Schema at the boundary, Config for variables | Decode every value that crosses in with `effect/Schema`, and read variables and secrets through `effect/Config` from a `ConfigProvider` the runner sets once. A secret is `Redacted` until the one call that uses it. |
| Log through Effect | Log with `Effect.logInfo`, `Effect.logWarning`, and `Effect.logError`, with a fixed message and the IDs in `Effect.annotateLogs`. The runner provides the logger once. |

## Tests

A test provides real layers or complete in-memory ones that cross the same service interface as production, never a module mock. Merge the layers a test needs into one layer and provide it once, since two chained `Effect.provide` calls hide which layer won. Control time with `TestClock` and synchronize with `Deferred`, `Queue`, or `Latch` instead of sleeping.

## Type checking

Run the Effect language service in the type check, so it fails a floating Effect, an unhandled error or requirement, and running an Effect inside another. Add `@effect/tsgo` as a dev dependency, name `@effect/language-service` under `compilerOptions.plugins` in each Effect workspace's `tsconfig.json`, typecheck with `effect-tsgo tsc -p .`, and patch the compiler in the root `prepare` script with `effect-tsgo patch --typescript --skip-missing`.

## Re-evaluating a project

To audit a project that already uses Effect, check each item, and report each gap with the file that shows it:

1. `repos/effect/` exists, is gitignored or excluded from every tool, and its tag matches the installed `effect` version.
2. `.guides/` has a guide for each Effect module the code imports most, and each guide's version matches the installed one.
3. `AGENTS.md` points at both.
4. `rg "AsyncLocalStorage|getStore\(\)" --type ts` finds nothing outside an edge adapter.
5. `rg "Effect\.run(Promise|Fork|Sync)|ManagedRuntime" --type ts` finds one runner per entrypoint, plus tests.
6. No `lib/` module builds a client at module scope or takes a binding as a parameter.
7. Every workspace that imports Effect type-checks with the language service.
8. No import names an Effect subpath or export marked unstable.

Fix the gaps in this order: the vendored source and pointer first, since every later change leans on them, then the runner and services, then the guides.
