# Auto import

`vael-ui/resolver` is a resolver for `unplugin-vue-components`. Register it once and every vael-ui component becomes usable in a template with no manual import at all.

## Setup

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite'
import { VaelUiResolver } from 'vael-ui/resolver'

export default defineConfig({
  plugins: [
    Components({
      resolvers: [VaelUiResolver()],
    }),
  ],
})
```

That's it: write the tag, the import gets inserted at build time. `unplugin-vue-components` supports Vite, Webpack, Rollup, esbuild, and Rspack; the resolver itself is a plain function, works identically regardless of which one is used.

**No extra CSS wiring needed.** Every vael-ui component already imports its own CSS internally, so resolving the component import pulls its styles in for free. (Most `unplugin-vue-components` resolvers need a separate `sideEffects` entry to also import a component's stylesheet; vael-ui's doesn't.)

## Directives

The resolver covers components only. Import directives where you use them, or register them once:

```vue
<script setup lang="ts">
import { vTooltip } from 'vael-ui'
import { vAnimate } from 'vael-ui/motion'
</script>

<template>
  <Button v-tooltip="'Copy'" v-animate="{ initial: { opacity: 0 } }">Copy</Button>
</template>
```

```ts
// main.ts
app.directive('tooltip', vTooltip).directive('animate', vAnimate)
```

`v-tooltip` also needs `<TooltipHost />` mounted once. The Nuxt module registers `v-animate` for you.

## Vapor

vael-ui ships two builds from the same source: the regular VDOM build and a Vapor build (`vael-ui/vapor`). By default the resolver imports from the VDOM build; pass `variant: 'vapor'` to resolve from the Vapor build instead:

```ts
VaelUiResolver({ variant: 'vapor' })
```

Pick whichever the app actually renders with. The resolver imports every component from one build. (A vdom app migrating to Vapor with `vaporInteropPlugin` imports its Vapor components from `vael-ui/vapor` by hand.)

In a Vapor template, unplugin-vue-components only finds components that sit inside another component's slot (the Vapor compiler references top-level ones through `createAssetComponent`, which it doesn't scan for yet). Import top-level ones by hand, such as `<Toaster>`, `<DialogHost>` and `<ConfigProvider>`.

## One shared import, no `/vapor` subpath

If an editor's auto-import keeps suggesting `vael-ui` instead of `vael-ui/vapor` (a known TypeScript limitation when a package exports the same name from two entry points), set a `vapor` export condition instead of importing from the subpath. Every `import … from 'vael-ui'` then resolves to the Vapor build project-wide, components and composables alike, and `vael-ui/motion` hands out the Vapor `vAnimate`, so there's nothing left for auto-import to pick wrong.

```ts
// vite.config.ts
import { defaultClientConditions, defaultServerConditions } from 'vite'

export default defineConfig({
  resolve: { conditions: [...defaultClientConditions, 'vapor'] },
  ssr: { resolve: { conditions: [...defaultServerConditions, 'vapor'] } },
})
```

Spread Vite's defaults. A bare `conditions: ['vapor']` replaces them, and other packages can then resolve the wrong file.

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "moduleResolution": "bundler",
    "customConditions": ["vapor"]
  }
}
```

**Keep both settings in sync.** The Vite condition controls what actually loads; the TS condition just keeps types matching it. Set one without the other and the result is a silent mismatch (correct types with the wrong build loaded, or vice versa), not an error.
