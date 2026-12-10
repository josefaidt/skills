# Agent context for Effect

Effect 4 ships its own agent documentation inside its repository: `LLMS.md` at the root, topic guides with runnable examples in `ai-docs/src/` (such as `01_effect`, `03_stream`, `06_schedule`, `09_testing`, `51_http-server`), and each module's source and tests in `packages/effect/src/` and `packages/effect/test/`. An agent that reads those at the installed version writes code that compiles. An agent that writes from memory mixes Effect 3 names, such as `Effect.Service` and `Context.Tag`, into Effect 4 code.

## Vendoring Effect's source

Keep a shallow clone of Effect's repository in `repos/effect/`, checked out at the tag of the installed version. Clone it from a script that `prepare` runs, rather than committing it, for two reasons. The clone is about 46 MB and 3,400 files, which every checkout and every tool would otherwise carry. And a committed copy drifts from the installed version until someone remembers to update it, while the script follows the lockfile on every install.

Commit it as a squashed subtree instead only when agents work where `bun install` never runs, or where the network cannot reach GitHub. Record the tag in a manifest beside it, and update it in the same pull request that upgrades `effect`.

### The sync script

Write `scripts/sync-effect-source.ts`:

```typescript
import { existsSync } from "node:fs"
import { $ } from "bun"

const directory = "repos/effect"
const { version } = await Bun.file("node_modules/effect/package.json").json()
const tag = `effect@${version}`

if (process.env.CI !== undefined) {
  process.exit(0)
}

try {
  if (!existsSync(directory)) {
    await $`git clone --quiet --depth 1 --branch ${tag} https://github.com/Effect-TS/effect.git ${directory}`
  } else if (
    (await $`git -C ${directory} describe --tags --exact-match`.nothrow().text()).trim() !== tag
  ) {
    await $`git -C ${directory} fetch --quiet --depth 1 origin tag ${tag}`
    await $`git -C ${directory} checkout --quiet --detach ${tag}`
  }
} catch {
  console.warn(`Could not sync ${directory} to ${tag}. Run bun run repos:sync when online.`)
}
```

Then wire it in:

1. In `package.json`, add `"repos:sync": "bun scripts/sync-effect-source.ts"` and append `&& bun run repos:sync` to `prepare`. A package that is published runs `prepare` only in its own repository, never for its consumers.
2. Add `/repos/` to `.gitignore`.
3. Add `!/repos/` to `.ignore`, so `rg` still searches it despite `.gitignore`.
4. Exclude `repos` from every tool that walks the tree: `exclude` in the root `tsconfig.json`, `ignorePatterns` in the oxlint and oxfmt configs, and the test runner's ignore list, such as `pathIgnorePatterns = ["repos/**"]` under `[test]` in `bunfig.toml`.

### The `AGENTS.md` lines

Add these to the repository's `AGENTS.md`:

```markdown
- Before writing Effect code, read the guide for each module you use in `.guides/`, then `repos/effect/LLMS.md` and the module's source and tests in `repos/effect/packages/effect/`. The installed declarations in `node_modules/effect` win when they differ.
- `repos/` is read-only reference. Never import from it or edit it.
```

## Module guides in `.guides/`

A module guide holds what an agent needs to use one Effect module well in this project: the constructors and combinators the project uses, the shape it prefers, and the mistakes the type checker does not catch. It is shorter than Effect's own docs, because it covers only what this project uses.

Write one guide for each module the code imports often. Count imports with `rg -o 'effect/[A-Z][A-Za-z]+' --type ts -g '!repos' | sort | uniq -c | sort -rn`, and start with the top five, which are usually `Effect`, `Layer`, `Context`, `Schema`, and `Config`.

To write or regenerate a guide, give an agent this brief, one module at a time:

> Write `.guides/<module>.md` for `effect/<Module>` at the version in `node_modules/effect/package.json`. Read `repos/effect/packages/effect/src/<Module>.ts`, its tests in `repos/effect/packages/effect/test/`, the matching topic in `repos/effect/ai-docs/src/`, and how this repository already uses the module (`rg 'effect/<Module>' --type ts -g '!repos'`). Cover only the exports this repository uses or should use, each with a short example that compiles against the installed version. Name any export marked `@stability unstable` or `experimental` as one to avoid. Open the file with front matter that gives `module` and `effect` (the version). Keep it under 150 lines. Do not restate rules from `CODING_STANDARDS.md`; link to them.

Commit `.guides/`, since it is small and every session needs it. A project rule, such as "only the runner calls `Effect.runPromise`", belongs in the coding standards, where a review enforces it. A guide only explains the API.

When `effect` is upgraded, regenerate each guide whose front matter names an older version in the same pull request, and check the diff for removed or renamed exports.
