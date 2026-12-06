# Setup

Install, the two builds, auto-import, Vapor, Nuxt, SSR, hosts and fonts. Read this when starting an app or changing how it builds.


```sh
npm install vael-ui vue
```

Vue `^3.5.0`. The Vapor build needs Vue `^3.6.0` and `createVaporApp`; Vapor is pre-1.0, so **pin the exact prerelease** `vael-ui@0.6.0` is compiled against (`npm install vue@3.6.0-rc.18 --save-exact`). A floating `rc` tag causes compiler/runtime mismatches, often inside `<Transition>`. In Vapor a component's ref holds only what it exposes, not its element: when you pass your own component to `setTriggerEl`, `triggerEl` or `scrollEl`, give it `defineExpose({ el })`, or pass a ref to an element. Every vael-ui component with a root element exposes `el`.

```vue
<!-- App.vue -->
<script setup vapor lang="ts">
import { Button, Toaster, toast } from 'vael-ui/vapor'
</script>
<template>
  <Toaster />
  <Button @click="toast('Saved')">Save</Button>
</template>
```

| Need | Do |
| --- | --- |
| Not importing every component | `unplugin-vue-components` + `VaelUiResolver` from `vael-ui/resolver`: [Auto import](./auto-import.md) |
| Whole app as Vapor | `vue({ features: { vapor: true } })` (`@vitejs/plugin-vue` 6.0.8+); `optionsAPI: false` is safe. Tell vue-tsc 3.4+ too, with `"vueCompilerOptions": { "vapor": true }` in tsconfig, or it checks directive values (`v-tooltip`, `v-animate`) against the regular build's types and fails; the root still needs a cast: `createVaporApp(App as unknown as VaporComponent)`. With the `vapor` export condition add `"customConditions": ["vapor"]` to tsconfig, and spread `defaultClientConditions` / `defaultServerConditions` in Vite's `resolve.conditions` (alone, `['vapor']` breaks Vite) |
| Toasts, tooltips, `openDialog()`, `openPopover()`, `confirmAction()` | Mount each host once, **inside** your `ConfigProvider` so what it shows takes its theme, motion, messages and size: `<Toaster />` for `toast()`; `<TooltipHost />` for `v-tooltip` and Progress segment `tooltip`; `<DialogHost />` for `openDialog()` and `confirmAction()`; `<PopoverHost />` for `openPopover()` and `confirmAction({ surface: 'popover' })` |
| Tailwind v4 | `@import 'vael-ui/layers.css'` before `@import 'tailwindcss'`, so utilities beat component CSS: [Styling](./styling-and-layers.md) |
| Fonts | Components use `font: inherit`: set `font-family` on `body` |
| Plain Vite SSR | `ssr: { noExternal: ['vael-ui'] }`, inject `ctx.teleports?.body` right after the opening `<body>` tag (Vue hydrates a `body` teleport from the body's first child, so anywhere later replaces the app). vite-ssg drops teleports: mount `<Toaster />` and the other hosts after hydration, or write the markup in from `onPageRendered`. Under vite-ssg, vael-ui's CSS also needs registering per page, or components paint unstyled until their chunk loads. `v-animate` entrances are written as CSS on the server and never replay on hydration |
| Nuxt | `vael-ui/nuxt` in `modules` (registers components and `v-animate`); `vaelUi: { variant: 'vapor' }` for the Vapor build (Nuxt 4.6+, Vue 3.6 pinned). Mount the hosts in `app.vue`, import composables from `'vael-ui'`, register `v-tooltip` in a plugin: `nuxtApp.vueApp.directive('tooltip', vTooltip)` |
| A phone | Built in: no tap flash, no double-tap zoom on controls, press feedback, hover styles only where a pointer can hover, safe-area padding in Dialog, BottomSheet and Toaster. Yours: `viewport-fit=cover` in the viewport meta (that padding is 0 without it), one `theme-color` meta per colour scheme matching the top of the page, `100dvh` for the app shell (not `100vh`), `overscroll-behavior: none` on `html` when the app has its own scrollers, and your own `:hover` CSS inside `@media (hover: hover) and (pointer: fine)`. Check on a real phone: device emulation shows none of these |
| Fields zooming on iOS | Call `preventFocusZoom()` once in `main.ts`: iOS stops zooming a focused field, pinch-zoom still works, and fields keep your text size. Or raise field text on touch screens with `--ui-touch-font-size: 16px` |
| `vael-ui/style.css` | Don't import it by default; each component loads its own CSS |

