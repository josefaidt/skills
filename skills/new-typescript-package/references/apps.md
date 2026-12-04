# Apps

## A runnable app

An app that starts something, such as a server or a CLI, ships an executable at `bin/<name>.ts` where a package ships its root entrypoint. Its `package.json` declares the executable in `bin`, runs it from a `start` script, and has no `exports` field unless the root stack deploys it, as "An app deployed by the root stack" describes.

### `package.json`

```json
{
  "name": "@<scope>/<name>",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "bin": {
    "<name>": "./bin/<name>.ts"
  },
  "scripts": {
    "start": "bun run bin/<name>.ts",
    "typecheck": "bun check"
  },
  "devDependencies": {
    "@types/bun": "catalog:",
    "typescript": "catalog:"
  }
}
```

`bun run --filter @<scope>/<name> start` then starts the app from the repo root. Add the `test` script and Vitest the same way as for a package.

### `tsconfig.json`

Use the package `tsconfig.json` from `SKILL.md` as is. Its `./**/*.ts` include covers `bin/`, while a root-only pattern such as `*.ts` would leave the executable unchecked.

### `bin/<name>.ts`

The executable. Open it with a shebang so the `bin` link runs it under Bun, and follow it with the program's first real code, such as the call that starts the server or parses the CLI's arguments:

```typescript
#!/usr/bin/env bun
```

A file with only the shebang fails `unicorn/no-empty-file`, so the executable never ships as a placeholder. When the request does not say what the app runs, ask the user before writing it.

Mark it executable with `chmod +x bin/<name>.ts`, so the file runs directly and git records the mode.

## An app deployed by the root stack

An app that deploys to the cloud through the repository's root infrastructure-as-code stack, such as a root `alchemy.run.ts`, exports exactly one thing, its `alchemy.stack.ts`, which declares that app's cloud resources. The export is a subpath named `"./alchemy.stack"`, never `"."`, so the app still has no root entrypoint. Add it to the app's `package.json`:

```json
{
  "exports": {
    "./alchemy.stack": "./alchemy.stack.ts"
  }
}
```

`alchemy.stack.ts` exports functions that take bindings and return Worker or website props, with every path anchored to the file, so the stack resolves them wherever it runs: a folder, such as an Astro site's `rootDir`, as `import.meta.dirname`, and a file, such as a Worker's `main`, as `new URL("./lib/worker.ts", import.meta.url).href`. Never build a folder from `import.meta.url`, which `unicorn/prefer-import-meta-properties` rejects. The root `package.json` lists the app as a `workspace:*` dependency, the one place anything depends on an app, and the root stack imports `@<scope>/<name>/alchemy.stack` from each app and wires them together. Every other app still declares no `exports`.
