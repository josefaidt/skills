# A package with a build step

Only a package that ships a compiled artifact, such as one published to a registry or loaded from `dist/` by an app, gets a build. A package consumed only inside the workspace exports raw `.ts` and needs none.

Add the build script and dependency to `package.json`, and point the export at the output behind the source condition that `tsconfig.base.json` names in `customConditions`. The type checker and the tests resolve the condition to the TypeScript entrypoint, so they never wait on a build, while an app that does not set the condition loads `dist/`:

```json
{
  "exports": {
    ".": {
      "@<scope>/source": "./<name>.ts",
      "default": "./dist/<name>.js"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "rolldown -c",
    "typecheck": "bun check"
  },
  "devDependencies": {
    "rolldown": "catalog:"
  }
}
```

When the base config has no `customConditions` entry, export `./dist/<name>.js` alone, and run `bun run build` before anything that imports the package.

## `rolldown.config.ts`

```typescript
import { defineConfig } from "rolldown"

export default defineConfig({
  input: "<name>.ts",
  output: {
    dir: "dist",
    format: "esm",
  },
})
```
