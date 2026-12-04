# A workspace that renders UI

A package or app that renders UI, such as an MCP App View, an Astro site, or a web page, is styled with Tailwind CSS v4 utility classes in its markup, never with a hand-written stylesheet of selectors. Set Tailwind up while scaffolding, so the first component starts on utilities. `styling-ui` holds the rules for the markup and the entry file.

1. Add `"tailwindcss": "catalog:"` and `"@tailwindcss/vite": "catalog:"` to `devDependencies`. When the root catalog lacks them, add both there first, at the latest release, `^4.3.5` or later.
2. Write the CSS entry file, `lib/styles.css`, one for each build that renders UI. It imports Tailwind with automatic source detection off, names each folder that holds markup with `@source`, and starts the theme with only the project's own colors and radii:

   ```css
   @import "tailwindcss" source(none);
   @source "./";

   @theme {
     --color-*: initial;
     --radius-*: initial;
   }
   ```

3. Add the plugin to the bundler's config. For Vite, in `vite.config.ts`:

   ```typescript
   import tailwindcss from "@tailwindcss/vite"
   import { defineConfig } from "vite"

   export default defineConfig({
     plugins: [tailwindcss()],
   })
   ```

   For Astro, put `tailwindcss()` in `vite.plugins` in `astro.config.ts`, and never add the `@astrojs/tailwind` integration, which is for Tailwind v3. Add no `tailwind.config.js` and no PostCSS config.

4. Load `lib/styles.css` once, where the page loads, through a `<link rel="stylesheet">`. A View's HTML links it by its path. An Astro layout imports it as `../styles.css?url` and links that URL, since a bare `import "./styles.css"` trips oxlint's `import/no-unassigned-import`. Add `"vite/client"` to `types` in `tsconfig.json`, or `"astro/client"` for Astro, which declares the `?url` import.
5. Add an `overrides` entry for the new workspace to the root `.oxfmtrc.jsonc`, so the formatter sorts its classes and knows its tokens:

   ```jsonc
   {
     "files": ["<apps|packages>/<name>/**"],
     "options": {
       "sortTailwindcss": { "stylesheet": "./<apps|packages>/<name>/lib/styles.css" },
     },
   }
   ```

A package that only exports components for an app to render takes none of these steps. Each app that renders it styles it, and names the package's folder with `@source` in its own entry file.
