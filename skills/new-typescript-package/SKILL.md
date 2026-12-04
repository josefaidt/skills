---
name: new-typescript-package
description: "Create a package or app in a Bun workspace: package.json, tsconfig, entrypoint or executable, and the build or Tailwind setup it needs. Use when adding a new package or app to a monorepo."
argument-hint: <name> [apps|packages]
---

# New TypeScript package

Scaffold a package in a Bun workspace from scratch. Write the files rather than copying an existing package, so the new one carries no leftover dependencies or scripts.

The first argument is the package name, such as `utils`. The second optional argument is the directory, `packages` or `apps`, defaulting to `packages`. Load `monorepo` if you need to decide which of the two the new code belongs in.

## Steps

1. Read the root `package.json` for the workspace scope (the `name` prefix the other packages share, such as `@workspace`) and the catalog entries, and `tsconfig.base.json` for a `customConditions` entry such as `@workspace/source`.
2. Determine the destination: `packages/<name>` or `apps/<name>`.
3. For an app, decide whether it starts something, such as a server or a CLI. An app that does takes the files under "A runnable app" in [references/apps.md](references/apps.md) in place of `<name>.ts`. An app with nothing to start takes the package files below without the `exports` field, since nothing takes a dependency on an app. The one exception is an app that deploys with the root infrastructure-as-code stack, such as a root `alchemy.run.ts`: it exports exactly one thing, `"./alchemy.stack": "./alchemy.stack.ts"`, described in the same file.
4. Decide the runtime the code runs on, such as Bun, Node, a browser, or a worker. It sets the ambient types in `tsconfig.json`.
5. Create the files below, and follow a reference when it applies: [references/build.md](references/build.md) for a package that ships a compiled artifact, and [references/ui.md](references/ui.md) for a workspace that renders UI.

### `package.json`

```json
{
  "name": "@<scope>/<name>",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./<name>.ts"
  },
  "scripts": {
    "typecheck": "bun check"
  },
  "devDependencies": {
    "@types/bun": "catalog:",
    "typescript": "catalog:"
  }
}
```

List the ambient type package for the runtime, such as `@types/bun` or `@types/node`, from the catalog.

A scoped package keeps `"."` as its only export. Never add a subpath export to one; if the new code seems to need a second entrypoint, export it from `<name>.ts` or give it its own package.

Add `"test": "vitest run"` and `"vitest": "catalog:"` with the package's first test. The root `bun run test` skips a package with no `test` script, while `vitest run` fails a package with no test files.

### `tsconfig.json`

```json
{
  "$schema": "https://json.schemastore.org/tsconfig.json",
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "types": ["bun"]
  },
  "include": ["./**/*.ts"]
}
```

Match the `extends` depth to the actual location. Both `packages/<name>` and `apps/<name>` sit two levels down, so both use `../../tsconfig.base.json`. List the runtime's ambient types in `types`, such as `["bun"]` or `["node"]`, since the base config sets none.

### `<name>.ts`

The entrypoint, at the package root. Write the first export the package was created for, such as the function or schema the request named. When the request names nothing the package exports, ask the user what its first export is rather than writing a placeholder. The lint config that `new-typescript-monorepo` sets up rejects both placeholders: a file with no code fails `unicorn/no-empty-file`, and `export {}` fails `unicorn/require-module-specifiers`.

## End-to-end tests

End-to-end suites go in `tests/e2e/`, as `writing-typescript` lays out. Name each end-to-end file `*.e2e.ts`, so Vitest's default include, which matches `*.test.*` and `*.spec.*`, never runs it. For Playwright, add `"e2e": "playwright test"` and `"@playwright/test": "catalog:"`, with this config:

### `playwright.config.ts`

```typescript
import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.e2e.ts",
})
```

## After scaffolding

Run `bun install` from the repo root to link the new workspace package, then `bun run --filter @<scope>/<name> typecheck`.

## Notes

- Use `catalog:` for any dependency the root `package.json` catalog already pins. Add the entry to the catalog first if it is missing.
- Use `workspace:*` to depend on another package in the same workspace.
- The entrypoint **must** be `<name>.ts` at the package root, never `src/index.ts`. A runnable app's executable **must** be `bin/<name>.ts` instead, declared in `bin` and run by `start`.
- An app declares no `exports` field, whether or not it has something to start, except the single `"./alchemy.stack": "./alchemy.stack.ts"` subpath export of an app that the root infrastructure-as-code stack deploys. The rule that a scoped package exports only `"."` is for packages, not this export.
- Nothing takes a dependency on an app, apart from that root stack. Never add an app as a dependency of a package, of another app, or of an example.
- Put every module the entrypoint or executable imports under `lib/`, never in a directory beside `package.json`. The `./**/*.ts` include already covers it.
- Never use barrel files. Import directly from specific files.
- Put build, codegen, and one-off scripts in `scripts/`, wired up through a `package.json` script, and widen the tsconfig `include` to cover them.
- A workspace that renders UI has one CSS entry file for each build, such as `lib/styles.css`, and styles everything else with Tailwind utility classes in the markup.
