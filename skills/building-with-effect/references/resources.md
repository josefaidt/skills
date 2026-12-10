# Effect resources

Sources for real Effect patterns, grouped by what each teaches. Read a repository's code at the Effect version it pins, since many examples online still use Effect 3 names.

## Effect itself

| Resource | What it teaches |
| :-- | :-- |
| [Effect-TS/effect](https://github.com/Effect-TS/effect) | The source. `LLMS.md`, `ai-docs/src/`, `cookbooks/`, and each package's tests are the most reliable API reference. Vendor it as `references/agent-context.md` describes |
| [Effect docs: managing services](https://effect.website/docs/requirements-management/services/) and [layers](https://effect.website/docs/requirements-management/layers/) | Services, layers, and how requirements flow through the `R` channel |
| [Effect-TS/office-hours](https://github.com/Effect-TS/office-hours) | Code written and reviewed live in Effect Office Hours, in `packages/module-of-the-week/src/`: a persisted queue, `RcMap`, cluster messaging, delivery, idempotency and workflows, and an event log |

## Agent skills and guides

| Resource | What it teaches |
| :-- | :-- |
| [kitlangton/skills `effect`](https://github.com/kitlangton/skills) | An Effect 4 skill for agents, also on [skills.sh](https://www.skills.sh/kitlangton/skills/effect). Its references cover schema, services and layers, config, scheduling, caching, streams, HTTP clients, and testing. Install with `npx skills add https://github.com/kitlangton/skills --skill effect` |
| [kitlangton/effect-solutions](https://github.com/kitlangton/effect-solutions) | Worked solutions to common Effect problems |
| [typeonce: how to implement a backend with Effect](https://typeonce-dev.pages.dev/article/how-to-implement-a-backend-with-effect) | A backend built from a shared `HttpApi` contract, layers for the database and migrations, and `Config`. It uses Effect 3 names and the `@effect/platform` packages, so translate them to Effect 4 |

## Example repositories

| Resource | What it teaches |
| :-- | :-- |
| [dmmulroy](https://github.com/dmmulroy) | Dillon Mulroy's repositories, among them `shaledb`, `rex-sdk`, `cf-workflow-pool`, and `herdr-ts-sdk` |
| [dmmulroy/herdr-ts-sdk](https://github.com/dmmulroy/herdr-ts-sdk) | An Effect-native SDK. Each capability owns a `Context.Service`, a layer that keeps its requirements visible, and a ready production layer, composed with `Layer.provide` at the root. It vendors Effect's source as a squashed subtree in `repos/effect/` with an `.agent-repos` manifest, and its `AGENTS.md` and `docs/coding-standards.md` show how to brief agents on Effect |
| [UsefulSoftwareCo/executor](https://github.com/UsefulSoftwareCo/executor) | Rhys Sullivan's integration layer for agents, a Bun monorepo with an Effect-native API beside a Promise SDK and Effect Atom on the client, much of it written by agents |
| [RhysSullivan/create-epoch-app](https://github.com/RhysSullivan/create-epoch-app) | A starter with Effect, Convex, and Next.js, with an Effect and Convex integration package and OpenTelemetry for Effect |
| [KaiSpencer/effect-idempotency#5](https://github.com/KaiSpencer/effect-idempotency/pull/5) | The gitignored clone of Effect's source that a `prepare` script syncs to the installed version, which `references/agent-context.md` follows |

## Talks

Find these by title on YouTube or the speaker's channel:

- Dillon Mulroy's Vercel Domains talk and his Effect Good Parts video, on dependency injection and migrating a real backend to Effect.
- Rhys Sullivan's Effect Days talk on app frameworks built on Effect.
