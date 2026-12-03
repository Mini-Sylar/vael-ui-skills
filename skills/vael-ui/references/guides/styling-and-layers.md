# Styling and cascade layers

vael-ui ships every component's CSS inside `@layer ui-components`. **Unlayered CSS always wins over a layered rule regardless of selector specificity**, so a plain, unlayered base reset (a lot of resets/normalize.css are unlayered by default) silently overrides vael-ui internals no matter how unrelated it looks. Fix: put the app's own base styles in a layer too, ordered *before* `ui-components`. Layer order is decided by order of first appearance in the document, not by CSS source order or specificity.

```css
/* Import this before any component CSS loads, to pin the order explicitly */
@layer app-base, ui-components;
```

Deliberately overriding one component (a `ui` prop class) wants the opposite: keep that override CSS **unlayered**, which it already is in a normal `<style>` block. That's what lets it win over the layered internals on purpose.

Tailwind v4 is the exception: its utilities sit in `@layer utilities`, and they lose to `ui-components` when vael-ui's layer appears later in the page. Import `vael-ui/layers.css` first. It declares the layer and loads no component CSS:

```css
@import 'vael-ui/layers.css';
@import 'tailwindcss';
```
 An override class that sits in an app layer declared *before* `ui-components` loses to them, whatever its specificity: `.x-body { padding: 0 }` in `@layer app` doesn't beat `.ui-dialog-header + .ui-dialog-body { padding-block-start: … }`. Take it out of the layer, or declare its layer after `ui-components`.

The overlay behind a Dialog, Drawer, BottomSheet or Tour is coloured by `--ui-overlay`, not by a `background` on its `ui.overlay` class.

A class you pass through `ui` lands on an element inside the component, so where its CSS lives matters. In order:

1. **Fixed values need no CSS:** pass a style object on the part, `:ui="{ root: { style: { inlineSize: '14rem' } } }"`. Take the part name from the component's reference: Select's outer part is `trigger`, Popover's and Menu's is `positioner`.
2. **The component's root part:** a class in the SFC's `<style scoped>`. Vue puts your scope attribute on a child component's root element, in both builds, so `.x[data-v-…]` matches it. Each reference's **Parts** tree marks the elements that carry your scope attribute.
3. **Any part of a teleported overlay (Dialog, Drawer, BottomSheet, Popover, Menu, ContextMenu, Select, Combobox, TreeSelect, CascadeSelect, DatePicker, ColorPicker, CommandPalette, Tooltip, Tour, Toaster):** a plain class in `<style scoped>` too. vael-ui puts your scope attribute on every element in the overlay that has a `ui` key: the panel, the `overlay`, and the parts inside, such as a dialog's `header`, `title`, `body` and `footer`, a select's `list` and `option`, a menu item's `icon`, a toast's `title`. So `.x` matches `:ui="{ body: 'x' }"`. A panel from `openDialog`, `confirmAction` or `openPopover` called in a component's setup carries that component's scope, and a `v-tooltip` its target's.
4. **An element without a `ui` key, or a part inside an inline component:** `:deep(.x)` in `<style scoped>`. It compiles to `[data-v-…] .x`, which needs an element of your template (your component's root does) above it. That covers a Button's `label`, a Tabs `item`, a select trigger's `value`, a class you match inside an overlay that no `ui` key names, and Sortable's floating drag copy, which keeps the scope around its row.

So: `<style scoped>`, with a plain class on a root and on every part of an overlay, and `:deep()` for the rest. Never global CSS for one component's styling, never `:global(...)` (it is global CSS) and never `<style module>` for vael-ui parts. Only theme classes, which are app-wide, live in your app stylesheet ([below](#spacing-that-depends-on-another-part)). Two components that share one sheet load it scoped in each: `<style scoped src="./row.css"></style>`.

A style object is inline, so it beats any class on the same part, `:hover` and `[data-state]` included. Put fixed values in the style object and anything that changes with a state in a class: `:ui="{ root: { class: 'tile', style: { gridColumn: 'span 2' } } }"` with `.tile[aria-pressed='true'] { … }` in `<style scoped>`.

Type a `ui` object you keep in the script with the component's exported type, from `vael-ui` or `vael-ui/vapor`:

```ts
import type { SelectUi } from 'vael-ui'

const selectUi = { trigger: 'filter-select', panel: { style: { minInlineSize: '16rem' } } } satisfies SelectUi
```

For every instance at once, give `ConfigProvider`'s `theme` a `ui` per component, the shape of its `ui` prop: `:theme="{ button: { ui: { root: 'app-button' } } }"`.
`vael-ui/style.css` loads every component's CSS at once. You don't need it: each component imports its own.

## CSS variables

Every color, radius, shadow, and motion value reads from a CSS custom property. Override any of them on `:root` in an unlayered stylesheet; no build step required. `--ui-radius-surface` is the exception: it's set on every element, so override it on the component or on `*`. `ConfigProvider`'s `theme` prop covers `primary`, `danger`, `radius` and `fontSize` for dynamic, JS-driven theming, plus a default `ui` per component; everything below is CSS-only.

vael-ui reads only the variables in these tables and the component variables in each reference. There is no `--ui-ring`, `--ui-bg`, `--ui-button-fg` or `--ui-avatar-size`: setting one changes nothing. Focus rings use `--ui-primary`, surfaces `--ui-surface`, a Button's text is its `color`, and an Avatar's size is its `size` prop.

### Colors

| Variable | Default (light) | Description |
| --- | --- | --- |
| `--ui-primary` | `#18181b` | Primary action color (buttons, links, focus accents). |
| `--ui-primary-hover` | `#27272a` | Hover state for the primary color. |
| `--ui-primary-contrast` | `#fafafa` | Text/icon color on top of the primary color. |
| `--ui-muted` | `#f4f4f5` | Subtle background for secondary surfaces. |
| `--ui-muted-hover` | `#e4e4e7` | Hover state for muted backgrounds. |
| `--ui-danger` | `oklch(0.586 0.253 26)` | Destructive/error color. |
| `--ui-success` | `oklch(71.335% 0.15901 160.899)` | Success color. |
| `--ui-warning` | `oklch(0.666 0.179 58.315)` | Warning color. |
| `--ui-info` | `#2563eb` | Informational color. |
| `--ui-surface` | `#ffffff` | Base background for panels, cards, and dialogs. |
| `--ui-text` | `#18181b` | Primary text color. |
| `--ui-text-muted` | `#71717a` | Secondary/muted text color. |
| `--ui-border` | `#e4e4e7` | Default border color. |
| `--ui-border-strong` | `#d4d4d8` | Stronger border color for emphasized edges. |
| `--ui-overlay` | `rgb(0 0 0 / 0.4)` | Backdrop color behind modals and dialogs. |

Each semantic color (`danger`/`success`/`warning`/`info`) also has its own `-hover` and `-contrast` variants, same pattern as `primary` above. Dark mode redefines the same variable names under `:root:not([data-theme="light"])`/`[data-theme="dark"]`, and adds dark-only tokens: `--ui-danger-solid`, `--ui-danger-solid-hover` and `--ui-info-solid` (fills for solid danger buttons and info badges, where the lighter dark-mode color is too light under white text) and `--ui-info-text` (info as text, a touch lighter). Components fall back to the base color in light mode. In dark mode `--ui-success-contrast` is `#18181b`, so success badges use dark text.

**Page or section.** Dark mode belongs to the page: one `useColorScheme()` toggle sets `data-theme` on `<html>`, and that's what almost every app wants. A section that must differ is a ConfigProvider with `color-scheme`: `"dark"` for one that always is (a footer, a code panel), or the `mode` of `useColorScheme({ local: true })` for one with its own toggle (a theme preview). It redoes these variables, the theme's `dark` values and its parts' dark styles inside, panels that open from it included. Don't set `data-theme` on an inner element yourself: only `<html>` reads it.

### Shape

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-radius` | `10px` | Base corner radius for controls (buttons, inputs, badges). |
| `--ui-radius-surface` | `min(var(--ui-radius), 1rem)` | Capped radius for large surfaces (panels, cards, tables), so an aggressive `--ui-radius` can't turn them into a stadium shape. Set on every element, not inherited: override it on the component or on `*`. |

### Type

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-font-size` | `1rem` | Component text size; each size (`sm`, `md`, `lg`) scales from it. `theme.fontSize` sets it. |
| `--ui-touch-font-size` | `0px` | Smallest field text on touch screens. `0px` keeps your size; pair with `preventFocusZoom()`, or set `16px`. |

### Elevation & layering

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-z-dialog` | `50` | The floor every open overlay stacks on: Dialog, Drawer, BottomSheet, Popover, Menu, Select, Combobox, DatePicker, TreeSelect and Tour each add their place in the open stack to it. Raise it to lift them all. |
| `--ui-z-drag` | `45` | A drag preview (Sortable), below every overlay. |
| `--ui-z-tour` | `52` | Only before hydration; an open Tour stacks on `--ui-z-dialog`. |
| `--ui-z-popover` | `55` | Only before hydration; an open panel stacks on `--ui-z-dialog`. |
| `--ui-z-toast` | `60` | Stacking order for toasts. |
| `--ui-z-tooltip` | `70` | Stacking order for tooltips (topmost). |
| `--ui-panel-shadow` | _(multi-value)_ | Drop shadow for floating panels. |

### Motion

These are the CSS side of the motion system. To change how a component moves, prefer its `motion` prop or a `ConfigProvider` motion style; see the [Motion guide](./motion.md). `ConfigProvider`'s `:motion="false"` zeroes the durations.

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Default easing for entering and leaving. |
| `--ui-ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Easing for movement on screen (resize, reposition). |
| `--ui-ease-pop` | `cubic-bezier(0.34, 1.36, 0.64, 1)` | Slight overshoot for something arriving, such as a new count. Never for exits. |
| `--ui-ease-bounce` | a `linear()` curve | Lands like a dropped ball: falls, bounces twice, settles. For one-off moments, never a default. |
| `--ui-ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Easing for edge-anchored slides (drawers, sheets). |
| `--ui-duration-drawer` | `500ms` | Drawer and sheet opening. |
| `--ui-duration-drawer-exit` | `350ms` | Drawer and sheet closing. |
| `--ui-duration-press` | `160ms` | Press feedback. |
| `--ui-duration-enter` | `200ms` | Opening. |
| `--ui-duration-exit` | `150ms` | Closing. |
| `--ui-duration-tooltip` | `125ms` | Tooltip opening. |
| `--ui-duration-tooltip-exit` | `100ms` | Tooltip closing. |
| `--ui-duration-toast` | `400ms` | Toast entering. |
| `--ui-duration-toast-exit` | `200ms` | Toast leaving. |
| `--ui-ease-toast` | `var(--ui-ease-out)` | Toast easing. |
| `--ui-duration-stagger` | `40ms` | Gap between items arriving together. |
| `--ui-duration-indicator` | `120ms` | How long the sliding hover highlight in lists and menus takes to reach the next row. |
| `--ui-duration-indicator-wide` | `200ms` | The same for wide rows (MenuList, Tree, DataTable). |
| `--ui-ease-indicator` | `var(--ui-ease-out)` | The sliding highlight's easing. |
| `--ui-indicator-bg` | unset, falls back to `var(--ui-muted)` | The sliding highlight's color. Set it instead of a row `:hover` background, which would paint over it. If your CSS reads it, write `var(--ui-indicator-bg, var(--ui-muted))`. |
| `--ui-duration-number` | `500ms` | AnimatedNumber's roll. |
| `--ui-ease-number` | `var(--ui-ease-out)` | AnimatedNumber's easing. |
| `--ui-duration-text` | `150ms` | AnimatedText's swap. |
| `--ui-ease-text` | `cubic-bezier(0.65, 0, 0.35, 1)` | AnimatedText's easing. |
| `--ui-duration-pulse` | `1.2s` | Skeleton's pulse. |
| `--ui-toast-offset` | `1rem` | Edge offset for the toast stack. |

### Component variables

Set these on the component (a class or `ui.root`) or an element around it. Each reference's **CSS variables** section lists all of a component's own.

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-button-bg` | the variant's fill | A Button's box (any background, a gradient too). Setting it replaces the hover and pressed fills, so set it on `:hover` and `[aria-pressed='true']` too. |
| `--ui-button-border` | `var(--ui-border)` | A Button's box border colour. |
| `--ui-menu-list-current-bg` | `color-mix(in oklch, var(--ui-primary) 7%, var(--ui-surface))` | MenuList's current-page fill, sliding between rows. |
| `--ui-menu-list-current-color` | `var(--ui-primary)` | MenuList's current row's text. |
| `--ui-tree-selected-bg` | `color-mix(in srgb, var(--ui-primary) 8%, transparent)` | Tree's selected-row tint. |
| `--ui-tooltip-bg` / `--ui-tooltip-color` | `var(--ui-primary)` / `var(--ui-primary-contrast)` | A tooltip's box and text, in `ui.panel`'s `style`. |
| `--ui-resizable-handle-color` | `var(--ui-primary)` | Resizable's handle line, shown on hover and while dragging. |

## Recipes

### A full-width Button row

A Button is `root > inner > [loader, leading, content > label > your slot, trailing]`. Its defaults suit a short centred label: a fixed height, `line-height: 1`, weight 500, a smaller font, and a label trimmed to its cap height (`text-box: trim-both`), with room kept for the accents and descenders a truncated label would clip. Alignment and truncation on the root reach the parts, so a row is classes on the button itself:

```vue
<template>
  <Button block variant="ghost" :motion="false" class="row">
    {{ name }}
    <template #trailing><ChevronRight /></template>
  </Button>
</template>

<style scoped>
.row {
  justify-content: space-between; /* or start, with no trailing icon */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
```

With Tailwind that is `class="justify-between truncate"`. A taller row resets the root's own values there too: `block-size: auto; padding-block: 0.5rem; line-height: inherit; font-size: inherit; font-weight: inherit`. `#trailing` is hidden from screen readers, so it holds icons only. A count or second piece of text the row reads out goes in the label, which then fills:

```vue
<template>
  <Button block variant="ghost" class="row" :ui="{ content: 'row-fill', label: 'row-label' }">
    <span class="row-title">{{ name }}</span>
    <span>{{ count }}</span>
  </Button>
</template>

<style scoped>
.row {
  justify-content: start;
}
.row :deep(.row-fill) {
  flex: 1;
  min-inline-size: 0;
}
.row :deep(.row-label) {
  display: flex;
  flex: 1;
  min-inline-size: 0;
  gap: 0.5rem;
}
.row-title {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
```

A label with stacked lines takes `display: grid` instead of `flex`. `--ui-button-bg` takes any background, a gradient included. A `disabled` Button dims to `opacity: 0.5`; a read-only cell that must stay legible keeps `disabled` and sets its own: `.row:disabled { opacity: 1 }`. A row holding other controls (a checkbox, a menu) is never a Button: keep it a plain element and make its title the link or button.

### An icon Button inside a chip or tile

`icon` adds an invisible hit area of at least 2.5rem (on the inner layer's `::after`, so the button's own `::after` stays free), so a lone icon button is easy to hit. Next to other targets (a chip's remove button, a tile's menu) that area covers its neighbours. There, leave `icon` off and size the button yourself: `.chip-remove { padding: 0; inline-size: 1.25rem; block-size: 1.25rem }`.

### A Select trigger's states

Select, TreeSelect and CascadeSelect put `data-state="open"` or `"closed"`, `data-disabled` and `data-invalid` on the trigger. Style an open trigger with them, in a class: `:deep(.filter-select[data-state='open']) { border-color: var(--ui-primary) }` with `:ui="{ trigger: 'filter-select' }"`. The trigger renders beside the panel's teleport, so it doesn't carry your scope attribute: `:deep()`, from your own template's elements.

### Swatches and tiles from Radio

Radio's parts are `root` (the label), `frame` (sizes the circle), `control` (the circle), `dot`, `text` (label and description), `label` and `description`. The root carries `data-state="checked"` or `"unchecked"`. Fixed values go in style objects, the checked look in a class:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const color = ref('rose')
const colors = [
  { value: 'rose', label: 'Rose', hex: '#e11d48' },
  { value: 'sky', label: 'Sky', hex: '#0284c7' },
]
</script>

<template>
  <RadioGroup v-model="color" orientation="horizontal" aria-label="Colour">
    <Radio
      v-for="c in colors"
      :key="c.value"
      :value="c.value"
      :aria-label="c.label"
      :ui="{
        root: 'swatch',
        frame: { style: { inlineSize: '1.75rem', blockSize: '1.75rem' } },
        control: { class: 'swatch-control', style: { background: c.hex, borderColor: c.hex } },
      }"
    />
  </RadioGroup>
</template>

<style scoped>
.swatch[data-state='checked'] :deep(.swatch-control) {
  box-shadow: 0 0 0 2px var(--ui-surface), 0 0 0 4px var(--ui-primary);
}
</style>
```

A tile is the same: a `ui.root` class with its own border and padding, `.tile[data-state='checked'] { border-color: var(--ui-primary) }`, and `ui.text` laid out as a grid for the title and description. Hide the circle only if the tile shows the choice some other way. A tile whose whole surface is the hit area is [below](#a-radio-tile-you-can-click-anywhere).

### A round check

A to-do's done state is a checkbox (APG), never a pressed Button. Round the box with `ui.box`, restyle the built-in mark with `ui.check`, or draw your own in `#indicator="{ checked, indeterminate }"`:

```vue
<Checkbox v-model="done" label="Water the plants" :ui="{ box: { style: { borderRadius: '50%' } } }">
  <template #indicator="{ checked }">
    <span v-if="checked" class="todo-dot" />
  </template>
</Checkbox>
```

### A grid of choice tiles

`ButtonGroup` with `v-model` gives `role="group"` and one-at-a-time toggles, each Button with `aria-pressed`. `:attached="false"` keeps the buttons apart, and a grid on `ui.root` lays them out:

```vue
<ButtonGroup
  v-model="plan"
  :attached="false"
  :allow-empty="false"
  aria-label="Plan"
  :ui="{ root: { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' } } }"
>
  <Button v-for="p in ['Free', 'Pro', 'Team']" :key="p" :value="p" variant="outline">{{ p }}</Button>
</ButtonGroup>
```

### A Radio tile you can click anywhere

A Radio's root is a `<label>`, and its hit area is the native input inside `frame`. Fill the tile with the frame, so the input covers the whole surface, turn the circle (`control`) into the tile's ring, hide the dot, and let `text` fill the rest. `ui.text` also zeroes `.ui-radio-text`'s `padding-block-start`, which lines the text up with the circle:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const plan = ref('pro')
const plans = [
  { value: 'free', label: 'Free', price: '$0' },
  { value: 'pro', label: 'Pro', price: '$12 a month' },
]
</script>

<template>
  <RadioGroup v-model="plan" orientation="horizontal" aria-label="Plan">
    <Radio
      v-for="p in plans"
      :key="p.value"
      :value="p.value"
      :label="p.label"
      :description="p.price"
      :ui="{
        root: 'tile',
        frame: 'tile-frame',
        control: 'tile-ring',
        dot: { style: { display: 'none' } },
        text: { style: { flex: 1, paddingBlockStart: 0 } },
      }"
    />
  </RadioGroup>
</template>

<style scoped>
.tile {
  position: relative;
  align-items: start;
  padding: 0.75rem 1rem;
  border-radius: var(--ui-radius);
}
.tile :deep(.tile-frame) {
  position: absolute;
  inset: 0;
  inline-size: auto;
  block-size: auto;
  border-radius: inherit;
}
.tile :deep(.tile-ring),
.tile[data-state='checked'] :deep(.tile-ring) {
  border-radius: inherit;
  background: transparent;
}
.tile[data-state='checked'] :deep(.tile-ring) {
  border-color: var(--ui-primary);
  box-shadow: inset 0 0 0 1px var(--ui-primary);
}
</style>
```

The ring keeps the keyboard focus outline, the press and the disabled look. Keep its `background` transparent: it paints over the text.

### A router link row under `v-hover-indicator`

`v-hover-indicator` slides one highlight behind the rows, so a row must paint no fill of its own, at rest or on hover. A ghost Button's hover sets `--ui-button-bg`; set it back to transparent on both:

```vue
<script setup lang="ts">
const links = [
  { to: '/inbox', label: 'Inbox' },
  { to: '/archive', label: 'Archive' },
]
</script>

<template>
  <nav v-hover-indicator="'.nav-row'" class="nav" aria-label="Mail">
    <Button
      v-for="link in links"
      :key="link.to"
      :as="RouterLink"
      v-bind="{ to: link.to }"
      variant="ghost"
      block
      :motion="false"
      class="nav-row"
      :ui="{ label: 'nav-label' }"
    >
      {{ link.label }}
    </Button>
  </nav>
</template>

<style scoped>
.nav {
  display: grid;
}
.nav-row,
.nav-row:hover {
  --ui-button-bg: transparent;
  justify-content: start;
}
.nav-row :deep(.nav-label) {
  text-box: normal;
}
</style>
```

`RouterLink` comes from `vue-router`; Button passes `to` on to it (`v-bind`, since `to` isn't a Button prop and a strict template check rejects `:to`). `:motion="false"` drops the press scale, which a row of links doesn't want, and `text-box: normal` gives the label its full line box instead of Button's cap-height trim. A sidebar of links with a current page is `MenuList` (items with `as: RouterLink`); this is for your own list.

### A Button as a tab

Prefer the built-in tabs: `<Tabs v-model:active="tab" :items>` renders them, `#tab="{ item, active }"` adds a count or icon, `indicator="underline"` switches the look, and `ui.item` styles them. Those tabs and the indicator sit inside Tabs (only `ui.list` is its root), so their classes need `:deep()`: `:ui="{ item: 'tab' }"` with `.tabs :deep(.tab)`.

When a tab needs a Button's own parts (`#leading`, `#trailing`, `#badge`, `loading`), render your own in the default slot. `itemProps(item)` adds Tabs' tab class, so reset Button's height, line height, font size and fill:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const tab = ref('open')
</script>

<template>
  <Tabs v-model:active="tab" :items="['open', 'closed']" aria-label="Issues">
    <template #default="{ items, itemProps, indicatorProps }">
      <div v-bind="indicatorProps('underline')" />
      <Button
        v-for="item in items"
        :key="item"
        v-bind="itemProps(item)"
        variant="ghost"
        :motion="false"
        class="tab"
        :ui="{ label: 'tab-label' }"
      >
        {{ item }}
      </Button>
    </template>
  </Tabs>
</template>

<style scoped>
.tab,
.tab:hover {
  --ui-button-bg: transparent;
  block-size: auto;
  line-height: inherit;
  font-size: inherit;
  border-radius: calc(var(--ui-radius) - 4px);
}
.tab :deep(.tab-label) {
  text-box: normal;
}
</style>
```

These Buttons are in your template, so `.tab` is a plain scoped class.

### Checkbox: hit area, read-only, controlled

A Checkbox's root is a `<label>`, so its text is clickable. Its hit area is the native input, absolutely positioned over the 1.125rem box. A Checkbox without a label (a table cell, a to-do) gets a bigger target by enlarging the input; give it an explicit size, since an input doesn't stretch between its insets:

```vue
<script setup lang="ts">
const props = defineProps<{ done: boolean; locked: boolean }>()
const emit = defineEmits<{ toggle: [done: boolean] }>()

async function onToggle(next: boolean) {
  if (!next && !(await confirmAction({ title: 'Reopen this task?' }).result)) return
  emit('toggle', next)
}
</script>

<template>
  <Checkbox
    :model-value="props.done"
    :disabled="props.locked"
    aria-label="Done"
    class="done"
    :ui="props.locked ? { root: { style: { opacity: 1 } } } : undefined"
    @update:model-value="onToggle"
  />
</template>

<style scoped>
.done :deep(input) {
  inset: -0.6875rem;
  inline-size: 2.5rem;
  block-size: 2.5rem;
}
</style>
```

- A disabled Checkbox dims to `opacity: 0.5`. A read-only one that must stay legible keeps `disabled` and sets `opacity: 1` in `ui.root`'s style.
- A controlled Checkbox decides in `@update:model-value`. With `:model-value` and no update listener, Vue's `useModel` keeps a local value, so the box ticks even though your state didn't change.
- Keep the enlarged input clear of the targets next to it.

### Dialog and Drawer parts

Every part carries your scope attribute, and your `class` lands on the panel, so each one takes a plain scoped class:

```vue
<Dialog v-model:open="open" title="Rename" class="rename" :ui="{ body: 'rename-body' }">
  <Input v-model="name" aria-label="Name" />
</Dialog>
```

```css
.rename { inline-size: 28rem; }
.rename-body { padding-block: 0.5rem; }
```

Colour the backdrop with `--ui-overlay`, not a `background` on `ui.overlay`.

### Toolbar hover and triggers

Toolbar slides one highlight behind its ghost and text Buttons. Recolour it with `--ui-indicator-bg` on the Toolbar's root: a variable set on a Button doesn't reach it.

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'

const more = useTemplateRef('more')
</script>

<template>
  <Toolbar aria-label="Format" :ui="{ root: { style: { '--ui-indicator-bg': 'var(--ui-muted-hover)' } } }">
    <Button variant="ghost" size="sm">Bold</Button>
    <Button ref="more" variant="ghost" size="sm">More</Button>
  </Toolbar>
  <Menu :trigger-el="more" :items="[{ label: 'Strikethrough' }, { label: 'Code' }]" />
</template>
```

A Menu or Popover opens from a Button outside its `#trigger` slot through `trigger-el`: a template ref of the Button works, since Button exposes its element as `el`.

### Run something after a menu or dialog closes

Opening a dialog from a menu row, navigating once a dialog is gone, or focusing a field after a sheet: run it in the overlay's `motion.onAfterLeave`, which fires once the close has played (at once when motion is off). Never a `setTimeout` that guesses the duration:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { MenuItemData } from 'vael-ui'

const renameOpen = ref(false)
let next: string | null = null

function onSelect(item: MenuItemData) {
  next = item.value ?? null
}
function afterMenuClose() {
  if (next === 'rename') renameOpen.value = true
  next = null
}
</script>

<template>
  <Menu
    :items="[{ label: 'Rename', value: 'rename' }, { label: 'Archive', value: 'archive' }]"
    :motion="{ onAfterLeave: afterMenuClose }"
    @select="onSelect"
  >
    <template #trigger>
      <Button variant="ghost">Actions</Button>
    </template>
  </Menu>
  <Dialog v-model:open="renameOpen" title="Rename" />
</template>
```

### Menu and MenuList items

An item is a plain object (`MenuItemData`): `label`, `value` (what `@select` reports, else the label), `icon` (a component), `shortcut`, `disabled`, `danger`, `keepOpen`, `checked`, `onSelect`, `items` (a submenu in Menu, a group in MenuList), `as` (`'a'` or your router's link component) and `attrs` (put on the row: `{ to }`, `{ href }`). `{ type: 'separator' }` draws a line. Rows of links:

```ts
import { PhBook, PhGear } from '@phosphor-icons/vue'
import type { MenuEntry } from 'vael-ui'

const items: MenuEntry[] = [
  { label: 'Settings', icon: PhGear, as: RouterLink, attrs: { to: '/settings' } },
  { label: 'Docs', icon: PhBook, as: 'a', attrs: { href: 'https://vael-ui.dev' } },
  { type: 'separator' },
  { label: 'Sign out', danger: true, onSelect: () => signOut() },
]
```

`icon` must be a component, not a name. For an icon component that takes a name (`<AppIcon name="gear" />`), keep the name on your item and draw the row in `#item`; Menu is generic over the item type, so your own fields come through:

```vue
<Menu :items="[{ label: 'Settings', iconName: 'gear' }]">
  <template #item="{ item }">
    <AppIcon :name="item.iconName" />
    {{ item.label }}
  </template>
</Menu>
```

### A plain field inside your own frame

`variant="plain"` drops the field's frame, and keyboard focus then rings the input itself. When your frame shows its own ring on `:focus-within`, drop the input's with `ui.input`:

```vue
<label class="search">
  <Input v-model="query" variant="plain" aria-label="Search" :ui="{ input: { style: { outline: 'none' } } }" />
</label>
```

```css
.search:focus-within { outline: 2px solid var(--ui-primary); outline-offset: 2px; }
```

Without that `:focus-within` ring, leave the input's: it's the only focus indicator.

### Spacing that depends on another part

A theme `ui` is the same for every instance, so it can't say "more padding when there's a header". Give the parts theme classes and key your CSS on them. Theme classes are app-wide, so their rules live in your app stylesheet, unlayered:

```ts
const theme = { dialog: { ui: { header: 'app-dialog-header', body: 'app-dialog-body' } } }
```

```css
.app-dialog-body { padding-block-start: 1.5rem; }
.app-dialog-header + .app-dialog-body { padding-block-start: 0.5rem; }
```

### Overrides you can delete

These worked around gaps that are now built in. Remove them when you meet one:

- a touch-screen `font-size` on `.ui-select-trigger` or a field: `--ui-touch-font-size` and `preventFocusZoom()` do it (since 0.4.6);
- a `transition` on a `useResizable` or Resizable panel: it eases onto a snap, a bound, Escape and arrow keys itself (0.6.0);
- `:global(...)` or global CSS for a teleported panel or Sortable's drag copy: `<style scoped>` reaches them (0.6.0);
- a hidden `<input type="file">` behind an Upload button: `useFileDrop().browse()` (0.6.0);
- native `<button role="tab">` in Tabs: Tabs renders its own from `items`, or takes `<Button v-bind="itemProps(item)">` (0.6.0).

## Advanced: joining your own control to a Field

Not needed for everyday use; only for custom controls that should plug into a Field's joined cells.

A Field's `attached` label and `#prepend`/`#append` cells join the control's bordered frame. vael-ui's own controls register that frame with `useFieldControl({ frame })` and mark it with `data-ui-frame`. Do both in your own control and it joins too. `frame.size` (`'sm'`, `'md'` or `'lg'`) makes the cells match its corner radius and font size. With the attribute alone, Field finds no frame and draws the cells and an attached label as plain text.

```vue
<!-- MyInput.vue -->
<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useFieldControl } from 'vael-ui'

const box = useTemplateRef<HTMLInputElement>('box')
const field = useFieldControl({ frame: { el: () => box.value, size: () => 'md' } })
</script>

<template>
  <input
    :id="field.id"
    ref="box"
    class="my-input"
    data-ui-frame="md"
    :aria-describedby="field.describedBy()"
    @focus="field.onFocus"
    @blur="field.onBlur"
  />
</template>
```

```vue
<Field label="Handle">
  <template #prepend>@</template>
  <MyInput />
</Field>
```

Field's join rules are in `@layer ui-components`, so if your control's own styles are unlayered, they win. In that case, flatten the corners and recolor the border yourself with the attributes Field sets on its root:

```css
/* unlayered, so Field's own join rules can't reach .my-input */
.ui-field[data-join-start] .my-input {
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
.ui-field[data-join-end] .my-input {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
.ui-field[data-focused] .my-input {
  border-color: var(--ui-primary);
}
```

Give a control inside a cell its own `aria-label`. It stands alone, so the Field's label doesn't name it.

### Field attributes (advanced)

| Attribute | Set when |
| --- | --- |
| `data-ui-frame` | On your control's bordered element, not on Field. Field's join CSS finds the frame by it; the size comes from `useFieldControl`'s `frame.size`. |
| `data-join-start` | A cell or an attached label sits on the control's start edge. |
| `data-join-end` | A cell or an attached label sits on the control's end edge. |
| `data-focused` | The control has focus (it calls `useFieldControl`'s `onFocus` and `onBlur`). |
| `data-invalid` | The Field has an error. |
| `data-attached` | Field draws the label as a joined cell. |

### Field variables

| Variable | Default | Description |
| --- | --- | --- |
| `--ui-field-cell-bg` | `var(--ui-muted)` | Background of joined cells: an attached label, #prepend and #append. |
| `--ui-field-cell-color` | `var(--ui-text-muted)` | Text color of joined cells. |
| `--ui-field-label-width` | `max-content` | Width of a start/end label. Set it on a parent to line up a whole form. |
