---
name: vael-ui
description: Use whenever writing, editing, reviewing or debugging Vue code that uses vael-ui ("vael-ui" or "vael-ui/vapor" imports, or vael-ui in package.json), even when the request only names a component (dialog, drawer, toast, data table, select, date picker, sortable board, calendar planner, tree, chart). Covers the exact props, slots, events and motion parts of all 71 components; setup (vdom vs Vapor builds, auto-import, Nuxt, SSR); styling with the ui prop and --ui-* variables, and good-looking screens on the theme the app already has; imperative composables (openDialog, confirmAction, toast); and upgrading from 0.4. Motion beyond a component's own `motion` prop (v-animate, gestures, springs, GSAP) is the `vael-motion` skill; a new look for the whole app (a rebrand, a visual style) is the `vael-theme` skill. Check this one before guessing a prop name or hand-building something vael-ui ships.
license: MIT
metadata:
  author: Mini-Sylar
  version: 2.8.0
---

# vael-ui `vael-ui@0.6.0`

A Vue 3 component library: 71 components, from buttons and form fields to overlays, data tables, drag-and-drop and gestures, plus composables, with one motion system you take over part by part. Two builds from one source: `vael-ui` (regular Vue) and `vael-ui/vapor` (Vue Vapor), same names, props and composables.

**References.** The component and composable files are generated from the library's types and its docs site; if this page disagrees with one, that file is right. The guides are written by hand.
[Components](./references/docs/_INDEX.md) · [Composables](./references/composables/_INDEX.md) · [Motion guide](./references/guides/motion.md) · [Motion recipes](./references/guides/recipes.md) (both read through `vael-motion`) · [Setup](./references/guides/setup.md) · [Phones & PWA](./references/guides/phones-and-pwa.md) · [Auto import](./references/guides/auto-import.md) · [Styling & CSS variables](./references/guides/styling-and-layers.md) · [Design on the theme you have](./references/guides/design.md) · [Other exports](./references/guides/exports.md) (helpers, pure functions, injection keys, every type) · [Changelog](./references/guides/changelog.md)

## How to work with this skill

1. **Open the component's reference file before writing a line.** It lists every prop, slot, event, exposed value and motion part, and its **Parts** tree shows each `ui` key's element, what's teleported, and which parts take a plain scoped class (a root and every part of an overlay; the rest need `:deep()`): read it instead of the dist. Never guess a prop name; a typo in a motion value fails `vue-tsc`, a typo in a prop silently does nothing.
2. **Walk the build sequence below in order.** Setup → pick the component → wire it → style it → animate it → test it. Most mistakes come from skipping a step: hand-building something that ships, styling a part with a deep selector, or wrapping a vael-ui panel in `<Transition>`.
3. **Make the call, write the code.** Don't present option menus. State in one line what you chose when it wasn't obvious.
4. **Read the project's taste first.** If the repo has a `DESIGN.md` (or a CLAUDE.md / AGENTS.md section) for surfaces, colour, spacing or interaction, it beats the defaults here. When the user corrects a value, follow it and say it's worth recording in the project's `DESIGN.md`.
5. **Assist the design, don't supply one.** A screen you're shown is someone's design: fix what's wrong and leave their layout, colours and spacing alone. Add nothing that wasn't asked for (a gradient, a shadow, an icon, an accent colour, an animation) and suggest no colour, font or radius unprompted. You choose the look only when told to ("come up with a design", "you choose").
6. **Keep the theme the app has, the default included.** It is a finished design. "Make it look good", "polish this" or "it feels off" is answered in your own layout, spacing and states, by [Design on the theme you have](./references/guides/design.md): never by adding a `theme`, changing its keys or overriding a `--ui-*` variable. Only a request for a different look (a rebrand, brand colours, a visual style, dark mode that looks wrong, every button restyled) is a theme, and that is the `vael-theme` skill.
7. **Anything that moves beyond a component's own `motion` prop** (your elements, a stagger, a drag, a carousel, GSAP) is the `vael-motion` skill: read it, and its gate, before writing motion.

## Hard rules

1. **One build per app.** `vael-ui` with `createApp`, `vael-ui/vapor` with `createVaporApp`. Mixing needs Vue's `vaporInteropPlugin` and is only for migrating a vdom app a few components at a time.
2. **Never fight built-in motion with CSS or another library.** No `!important` transitions, no `transition` on a part vael-ui animates, no `<Transition>` or motion-v `<AnimatePresence>` around a vael-ui panel. Use `:motion` (off, a spring, values, hooks).
3. **Don't build what ships, starting with the everyday parts.** No native `<button>`, `<input>`, `<select>` or hand-set `role` in an app that has vael-ui. Every clickable is a `Button`, including one that must not look like a button (a chip, a field trigger, a `#trigger` slot): `variant="ghost"` with a `ui.root` class. Crumbs are `Breadcrumb`, a clickable tile is `Card as="button"`; see [Everyday elements](#everyday-elements). Check the [component index](./references/docs/_INDEX.md) for the rest: gauges and donuts (`Progress type="circle"`), stacked bars (`Progress` segments), spinners (`Loader`), skeletons that draw real content as bones (`Skeleton :loading`), inline rename (`Editable`), color pickers, rolling numbers (`AnimatedNumber`), text swaps (`AnimatedText`), boards (`Sortable` + `useSortableGroup`), month planners (`Calendar planner`), tours, OTP fields, swipe actions, pull-to-refresh, hold-to-confirm (`Button hold`), sliding hover highlights (`v-hover-indicator`), scroll fades (`v-scroll-mask`), a middle ellipsis for file names and a reveal for labels that don't fit (`v-truncate`).
4. **Style through the API, not selectors.** App-wide: `ConfigProvider` (`theme`, including each component's default `ui`) and `--ui-*` variables. One instance: the `ui` prop (part name → class or `{ class, style }`). Built-in icons and buttons through their `ui` key (`chevron`, `clear`, `icon`). A selector on a `.ui-*` class is the last resort: keep it unlayered and under a class of yours.
5. **Guards aren't animations.** `before-close` returns `true`, `false` or a promise (`() => confirmAction({ title: 'Discard?' }).result`). An exit animates through `motion.exit` or a `leave` hook. A closed overlay renders no panel until it first opens. `force-mount` keeps it mounted while closed (hidden with `v-show`), so its content keeps its state, such as a phone's nav drawer; it still opens and closes with its built-in motion. `:motion="false"` shows and hides it at once.
6. **Decide whether to animate before how.** That decision is the `vael-motion` skill's gate; run it before adding motion.
7. **Directives are imported, not auto-imported.** `vTooltip`, `vScrollMask`, `vTruncate`, `vHoverIndicator`, `vDraggable` from `vael-ui` (or `vael-ui/vapor`); `vAnimate` from `vael-ui/motion`. A `<script setup vapor>` component in a vdom app takes the Vapor twins: `vAnimateVapor as vAnimate`, `vTooltipVapor as vTooltip` and so on.
8. **In tests, `await settled()`** from `vael-ui/motion`, or wrap in `<ConfigProvider :motion="false">`. Never a `setTimeout` that repeats a duration.

## The build sequence

### 1. Set up

```sh
npm install vael-ui vue
```

Vue `^3.5.0`. One build per app: `vael-ui` with `createApp`, or `vael-ui/vapor` (Vue `^3.6.0`, `createVaporApp`, the exact prerelease `vael-ui@0.6.0` is compiled against, `vue@3.6.0-rc.19`). Mount the hosts once, **inside** your `ConfigProvider`: `<Toaster />` for `toast()`, `<TooltipHost />` for `v-tooltip` and Progress segment tooltips, `<DialogHost />` for `openDialog()` and `confirmAction()`, `<PopoverHost />` for `openPopover()` and an anchored `confirmAction()`. Don't import `vael-ui/style.css`: each component loads its own CSS. Everything else (auto-import, a whole-app Vapor build and its tsconfig, Nuxt, plain Vite SSR, Tailwind, fonts) is in [Setup](./references/guides/setup.md); read it when you start an app or change how it builds. An app used on a phone or installed to a home screen also follows [Phones and installed apps](./references/guides/phones-and-pwa.md): `preventFocusZoom()`, the viewport meta, the status bar under an overlay, and filters as a sheet.

### 2. Pick the component

#### Everyday elements

Map every element of the screen before writing it. These are the ones agents hand-build most:

| On the screen | Use |
| --- | --- |
| Anything clickable that shouldn't look like a button: a chip, a star, a field or bulk-bar trigger, a Menu/Popover `#trigger` | `<Button variant="ghost" size="sm" :ui="{ root: 'due-chip' }">`, with `.due-chip { block-size: auto; padding-block: 0.25rem; --ui-button-px: 0.5rem; line-height: inherit; font-size: inherit; font-weight: inherit; justify-content: start }` in the SFC's `<style scoped>`. Side padding is `--ui-button-px`, never `padding-inline`: Button keeps an icon's side 2px tighter so both sides look even, and `padding-inline` flattens that. The class lands on Button's root, which carries your scope attribute, and unlayered CSS beats Button's height, padding and weight without `!important`. With a `#badge`, Button's root is a wrapper: write `:deep(.due-chip)`. Leave the fill alone, or set `--ui-button-bg` on `.due-chip`, `.due-chip:hover` and `.due-chip[aria-pressed='true']` together: yours replaces Button's hover and pressed fills. You keep the focus ring, press feedback, `loading`, `hold` and `v-model:pressed`. `icon` adds an invisible hit area of at least 2.5rem: right for a lone icon, wrong inside a chip or tile next to other targets, so size those yourself ([icon Buttons](./references/guides/styling-and-layers.md#an-icon-button-inside-a-chip-or-tile)) |
| A full-width row that is one action (a nav or list item) | `<Button block variant="ghost" :motion="false" class="justify-between truncate">` (alignment and truncation on the root reach the label; icons in `#trailing`, a count in the label): [the row recipe](./references/guides/styling-and-layers.md#a-full-width-button-row); router-link rows under `v-hover-indicator` keep `--ui-button-bg` transparent at rest and on hover ([recipe](./references/guides/styling-and-layers.md#a-router-link-row-under-v-hover-indicator)). A disabled Button dims to 0.5; a read-only cell sets its own opacity. A row holding other controls (a checkbox, a menu) is never a button: keep it a plain element and make its title the link or button |
| A clickable tile or card | `Card as="button"` (or `as="a"`): hover and press built in |
| An on/off control (star, pin, follow), a row of toggles | `<Button v-model:pressed>`, styled with `[aria-pressed='true']`; controlled, `:pressed` with `@update:pressed` that writes your state, never `:pressed` alone. A row is `ButtonGroup` with `v-model` and a `value` per `Button` (`multiple` for several on at once; one at a time, `:allow-empty="false"` keeps one always on); `:attached="false"` keeps them apart as pills, still one group; a grid of choice tiles is the same with a grid on `ui.root` ([tiles](./references/guides/styling-and-layers.md#a-grid-of-choice-tiles)). Never hand-wire `aria-pressed` |
| A done state (a to-do), a round check, a custom mark | `Checkbox`, never a pressed Button: a done state is a checkbox (APG). `ui.box` rounds it, `ui.check` restyles the mark, `#indicator="{ checked }"` draws your own ([round check](./references/guides/styling-and-layers.md#a-round-check)). The hit area is the native input (`:deep(input)` to enlarge it), and a controlled one decides in `@update:model-value` ([Checkbox recipe](./references/guides/styling-and-layers.md#checkbox-hit-area-read-only-controlled)) |
| A colour swatch, a plan tile | `RadioGroup` of `Radio`: `ui.frame` sizes it, `ui.control` paints it, `ui.dot`, `ui.text` lays out a tile; style the checked one by the root's `[data-state='checked']` ([swatches and tiles](./references/guides/styling-and-layers.md#swatches-and-tiles-from-radio)); a tile clickable all over fills it with `ui.frame` ([recipe](./references/guides/styling-and-layers.md#a-radio-tile-you-can-click-anywhere)) |
| Tabs | Built-in first: `<Tabs v-model:active="tab" :items>` renders the tabs and sliding indicator, `#tab="{ item, active }"` adds a count or icon, `indicator="underline"` switches the look, `ui.item` styles them with `:deep()` (only `ui.list` is the root). For full control, Buttons in the default slot with `v-bind="itemProps(item)"` ([recipe](./references/guides/styling-and-layers.md#a-button-as-a-tab)). `ui.indicator: { style: { display: 'none' } }` drops the indicator (mark the active tab by colour); a `#tab` label holding blocks (an icon beside two lines) needs `display: flex` on `ui.item` |
| An Upload button, a drop zone | `const { browse } = useFileDrop({ onFiles, accept: 'image/*' })` and a `Button @click="browse"`: no hidden `<input type="file">`. Pass an element first for a drop target too ([useFileDrop](./references/composables/useFileDrop.md)) |
| A count, total or percentage that changes | `AnimatedNumber :value` (`format` takes `Intl.NumberFormat` options), including counts in tabs and headings |
| A label that swaps (status, section name, "Saved") | `AnimatedText :value` |
| A row of 2–5 choices (view, filter, period) | `SelectButton` (its selection slides); a longer list is `Select`. It is as wide as its options: never stretch it across a column. A full-width one (a phone sheet) widens every segment too: `ui.root` `width: 100%` and `ui.option` `flex: 1` |
| A select or field inline in a row or toolbar, with no field frame | `variant="ghost"` on Select, TreeSelect, CascadeSelect, Input, Textarea, InputNumber, Combobox, DatePicker, PasswordInput and Editable: no border or background, hover fills it, focus brings the border back on text fields, an invalid field keeps its red border. Select's chevron stays (`ui.chevron` hides it) |
| A field inside a frame of your own, a heading-style title field | `variant="plain"` on Input, Textarea, InputNumber, Combobox, DatePicker, PasswordInput and Editable: no border, background, padding, hover fill or focus ring on the frame; keyboard focus still rings the input, so drop it (`ui.input` `outline: none`) only when your frame shows `:focus-within` ([recipe](./references/guides/styling-and-layers.md#a-plain-field-inside-your-own-frame)) |
| People on a row, "+N" | `AvatarGroup` with `overflow-count`; a person picker is `Select`/`Combobox` with `multiple` and an `#item` slot |
| A trail to the current page | `Breadcrumb`: `items` is the quick form (router links as `{ label, as: RouterLink, attrs: { to } }`); a crumb that needs a class (to truncate: `ui.item`, `ui.link`), a "…" gap entry or a separator styled on its own is composed `<BreadcrumbItem :as="RouterLink" to="/docs">` and `<BreadcrumbSeparator>` children. `as` takes a component on Button, Card, BreadcrumbItem, and Menu and MenuList items too |
| A form-level error, a status line | `<Message variant="error" appearance="bare">` (it sets its own `role`), never a hand `role="alert"`; a field's error is Field's `error`. While busy, `<Loader label="Saving">`, then a `Message` |
| A status, a label, a removable value | `Tag` (inline label), `Chip` (removable), `Badge` (count on a corner, or Button's `#badge`) |
| A keyboard shortcut | `Kbd`, or `keys` on `v-tooltip` |
| A menu row with an icon, a hint or a search | Item fields `label`, `value`, `icon` (a component, not a name), `shortcut`, `danger`, `onSelect`, `as` + `attrs` for links ([items](./references/guides/styling-and-layers.md#menu-and-menulist-items)); `#label` replaces the text and keeps the icon, shortcut and chevron; `#item` replaces the whole row (Menu, MenuList, ContextMenu, SplitButton), also for an icon component that takes a name. `#header` / `#footer` hold a search or actions outside the scroll. Read Menu.md first; never rebuild the row |
| Any styling of a vael-ui part | the `ui` prop: a style object for fixed values, a class for anything with a state (`:hover`, `[data-state]`, `[aria-pressed]`): the style object is inline and beats your class on the same part ([Style it](#4-style-it)); app-wide, `theme.<component>.ui` on ConfigProvider, which an instance's `ui` merges with part by part (classes add, styles win per property); `.ui-*` selectors only for what no `ui` key reaches |

#### By task

Read the reference file, then decide at the level of the whole task:

| Task | Reach for |
| --- | --- |
| Confirm, prompt, one-off dialog, toast | `confirmAction()`, `openDialog()`, `openPopover()`, `toast()`: promises and handles, no template wiring. `const { result } = confirmAction({ title: 'Delete?', variant: 'danger', onConfirm: () => api.delete(id) }); if (await result) refresh()` |
| A form | `Field` around each control (label placement, description, error, required). Controls merge a parent Field's `disabled`, `id` and `aria-describedby` on their own. To validate it, use the separate `vael-form` package (schema, `v-model`, errors, accessible submit): `<Field :error="errors.email"><Input v-model="email" v-bind="attrs.email" /></Field>`; docs at vael-ui.dev/forms. A `RadioGroup` sits in `Field label` (it is already `role="radiogroup"`); a checkbox group bound to one field is a `<fieldset>` with a `<legend>`, never a Field. `v-model` writes back the bound type; a control that can write `null` (InputNumber emptied, `clearable` Select, a `value: null` item) needs a field that takes it: `z.number().nullable()` if empty is valid, `z.number().nullable().pipe(z.number())` if required. A Field error is read with its control, not `role="alert"`; vael-form focuses the first invalid field on submit. `required` on a control (Select, Combobox, DatePicker, OtpInput, …) blocks a plain form submit while empty; a Field's `required` shows the marker and sets `aria-required` |
| Grouped options | `{ label, items }` entries in `Select`/`Combobox` items (`ui.group`, `#group-label`). In a `Menu`, `{ label, items }` is a submenu: a heading over rows is `{ type: 'group', label, icon?, items }`, and an array mixing groups with rows of your own type is typed `MenuEntry<Row>[]` to keep your fields. Collapsible groups are a tree: `TreeSelect` |
| An "Unassigned" or "None" option | an item with `value: null`: picking it sets the model to `null`, and `null` shows it as picked. No sentinel strings |
| A file name, path or ID that may not fit; a tab or toolbar label that must stay one line | `v-truncate.middle` keeps the end (`report-…v2.pdf`); `v-truncate.marquee` slides the text to its end on hover, keyboard focus or selection, holds it while hovered or focused, then slides back. The text stays whole for screen readers. Its grid column needs `minmax(0, 1fr)` (a flex parent `min-width: 0`) or nothing overflows. Tabs never truncate on their own: the row scrolls; cap a tab with `ui.item` to truncate it |
| A table column that must not widen the table | `<Column fill>`: takes what's left, ends long values in an ellipsis |
| A long or async list in a dropdown | `maxPanelHeight` caps the panel and `panel-width` sizes it (`'trigger'`, px, any length) on Select, Combobox, Menu and TreeSelect. `loading` on Select, Combobox, Input and CommandPalette shows a spinner while results load |
| Reorder, a board | `Sortable` (`handle="item"` to drag from anywhere, `variant="plain"`, `virtualize`, `useSortableGroup` across lists): [Sortable](./references/docs/Sortable.md). Grids reorder slot by slot with `useSortable` or `v-draggable` |
| A month of tasks | `<Calendar planner>` with a `Sortable` in `#day`, one group for all days: [Calendar](./references/docs/Calendar.md) |
| Loading content | `<Skeleton :loading>` around the real content, rendered with placeholder data: it draws each line, avatar and button as a bone. Mark a custom element `data-skeleton-block` |
| A table that's loading | `<DataTable :loading>`: with no rows yet it draws placeholder rows itself, a bar in each declared column, a page's worth (`rows`), the `scroll-height`'s worth, or 5; rows already shown stay, dimmed, during a refresh. No `Skeleton` loop; `#loading` only for a look of your own |
| A hover card (a person, a link preview) | `Popover open-on-trigger-hover`; for cards that glide between triggers, copy the docs' `HoverCard.vue` recipe (Popover hooks and `animate()`), not a `v-tooltip` with buttons in it |
| Pull to refresh on a page | `PullToRefresh` with `:scroll-el="page"` (`const page = ssrDocument?.documentElement` in the script: a template can't reach `document`) and the same handler as the visible button; mount it only where touch is the input |
| A tooltip with a shortcut, markup, or along a wide target | `v-tooltip="{ content: 'Search', keys: ['⌘', 'K'] }"`; a component as `content` with `props`, drawn in the one shared tooltip; `follow: true` (or `<Tooltip follow>`) tracks the pointer along a timeline bar. Links and buttons go in a Popover |
| A chart: bars, lines, a donut, a sparkline, a dashboard figure | `Chart` from `vael-ui/chart` (the app installs `@tanstack/charts`): [Chart](./references/docs/Chart.md). Climb only as far as the chart needs. 1: the `chart` object, `{ type, data, x, y }`, 27 types. 2: the look, with `ui`, `--ui-chart-1` to `--ui-chart-8`, `[data-series]` / `[data-x]` selectors, `referenceLines`, `fill: 'dither'`, `#tooltip`; small multiples are several `Chart`s in a CSS grid. 3: marks, scales or layouts `chart` can't say: `definition` from `defineChart`, which keeps vael-ui's colours, tooltip, arrow keys and motion (it draws no legend). 4: TanStack's own `Chart` from `@tanstack/charts/vue`, only for what vael-ui's renderer doesn't run: `controls` (`brushX`, `zoomX` from `@tanstack/charts/interaction/*`, which vael-ui ignores) and the canvas renderer for data SVG is measured too slow for. That chart has its own tooltip and focus and none of vael-ui's motion; colour it with `var(--ui-chart-N)`. Never hand-draw chart SVG or add another chart library |
| A stacked bar with hover text per segment | `Progress` segments `{ value, tooltip, class, style }`; a `gap` goes on `ui.track` and the segments shrink to fit it: [Progress](./references/docs/Progress.md) |
| A timeline bar, a span to drag and stretch, a resizable panel or window | `<Resizable edge="both" v-model:size v-model:offset>` for a bar that places itself, or `useResizable` for your own markup (`offset`, `bounds`, `step`, `scrollEl`; a pair of sizes for a window's sides and corners). Both ease onto a snap or bound themselves; add no `transition`: [Resizable](./references/docs/Resizable.md), [useResizable](./references/composables/useResizable.md) |
| A floating window you can move, resize and minimize | `Dialog :modal="false"` (pressing it brings it to the front), `useDrag` on the header, `useResizable` with a pair of sizes, `Dock` for minimized ones with `motion: { morph: { from: () => dockIcon } }`. [Recipes: Windows and a dock](./references/guides/recipes.md#windows-and-a-dock) is the whole thing |
| Something that follows the finger and decides on release (swipe to dismiss, a deck, a draggable dialog) | `useDrag`: `onRelease({ projected })` returns where it goes, `null` for home: [useDrag](./references/composables/useDrag.md). `v-draggable` only reorders |
| A picker, a carousel, a coverflow | `useWheel(index, { el, count })`: [useWheel](./references/composables/useWheel.md) |
| A photo viewer, a map, a lightbox | `usePanZoom({ el, maxScale })`: [usePanZoom](./references/composables/usePanZoom.md). A lightbox is a `Dialog` with `maximized` |
| Drag across empty space to select | `useDragSelect({ el })`, with `items: '.card'` for items deeper in the box: [useDragSelect](./references/composables/useDragSelect.md) |
| A sidebar nav of links | `MenuList`, router links as items `{ label, icon, as: RouterLink, attrs: { to } }`: every row is its own Tab stop, like links; `--ui-menu-list-current-bg` / `--ui-menu-list-current-color` on its root recolour the current page. Your own list: `useMenu({ roving: false })` |
| A light/dark toggle | `useColorScheme()`: one call for the whole page, `setMode(next, { from: event })` spreads it from the click, `persist` saves it. Only a section that must differ (a dark footer, a theme preview) gets `<ConfigProvider color-scheme>`, switched by `useColorScheme({ local: true })` when it has its own toggle |
| Pause a global shortcut, or set the browser's theme colour, while an overlay is open | `useOverlayState()`: `isOpen`, `isModalOpen` and `count` (how many are open), in setup or a plain module: [useOverlayState](./references/composables/useOverlayState.md) |

**Things that look like gaps but aren't:** Combobox and Select options hold no buttons (content is flattened for screen readers; put removal outside the list). A `Toolbar` needs `flex: 1` so its overflow menu can measure its room. Components inside a narrow or resizable flex container need `min-inline-size: 0` or they overflow instead of shrinking. Sortable's gap and direction live on its root (`class` or `ui.root`), never on the inner list.

### 3. Wire it

- **State is a `v-model`** per controllable thing: `v-model:open`, `v-model:items`, `v-model:editing`, `v-model:pressed`. Open or close from outside by writing the model; the component focuses what should be focused (an `Editable` opened with `v-model:editing` focuses its control).
- **Callbacks for what happens after** go on the thing that animates: an overlay's `motion.onAfterLeave` (add the row, toast, navigate there, open a dialog from a menu row, never while it fades or after a `setTimeout`: [recipe](./references/guides/styling-and-layers.md#run-something-after-a-menu-or-dialog-closes)), a list's per-item `onAfterEnter`, a state's `onAfterEnter`. All run at once when motion is off.
- **A controlled toggle** is `v-model:pressed`, or `:pressed` with an `@update:pressed` that updates your state. `:pressed` alone never changes.
- **Attributes on a control:** `class` and `style` go to the root (on an overlay, its panel); `id` and `aria-*` to the focusable control inside (the input, Select's combobox). `data-*` follows the control on text fields and Select, and the root on Checkbox, Radio and Switch.
- **`before-close`** is the only close guard; return a promise for async.
- **Focus on open** is handled: Dialog, Drawer and BottomSheet focus an `[autofocus]` element, else the first control in their content (not the × button). Put `autofocus` on the field you want first rather than an `initialFocus` callback; `modal: false` still takes and returns focus. `confirmAction` is an alert dialog either way; its popover opens with focus on Cancel.
- **Toasts:** toasts with an `action` stay until dismissed (so Undo is reachable). Pass `duration` only to force a timeout; `duration: Infinity` keeps an important error up.
- **Escape** goes to the innermost thing that wants it: a tooltip, an `Editable` mid-edit, a Sortable or resize mid-drag, then the dialog. Don't add window listeners for it.
- **Clicks inside rows** of Tree, Calendar days and Sortable items reach the button you put there; the row itself doesn't also select. Don't `.stop` on every inner button.
- **vue-tsc doesn't narrow `v-if` inside a directive's value:** `` v-if="selected" v-animate="{ layoutId: `site-${selected!.id}` }" `` needs the `!`.

### 4. Style it

The default theme is the starting point: an app with no `theme` is complete. Style one instance through its `ui` prop, and reach for the app-wide keys only when the app as a whole should look different (`vael-theme` writes that theme):

```vue
<ConfigProvider size="sm" :motion="{ spring: 'snappy' }">
  <App />
</ConfigProvider>

<Dialog :ui="{ panel: 'my-panel', body: { class: 'p-0' } }" />
```

| Want | Use |
| --- | --- |
| A global change | One `--ui-*` variable on `:root` ([the table](./references/guides/styling-and-layers.md#css-variables)): `--ui-primary` (also every focus ring), `--ui-surface` (panels and fields), `--ui-radius`, `--ui-font-size`, `--ui-overlay` (every backdrop), `--ui-indicator-bg` (every list's hover highlight), `--ui-touch-font-size`. There is no `--ui-ring` or `--ui-bg` |
| The same classes on every instance of a component | `ConfigProvider`'s `theme` takes a `ui` per component, the shape of its `ui` prop: `:theme="{ button: { ui: { root: 'app-button' } } }"`. It is static: spacing that depends on a header goes in CSS keyed on the theme classes ([recipe](./references/guides/styling-and-layers.md#spacing-that-depends-on-another-part)) |
| A Button's colours | `--ui-button-bg` (any background, a gradient too) / `--ui-button-border` on it, text by `color`. Its box is a `::before` layer, so `background` and `border` on the element miss it. Dashed: `.my-button::before { border-style: dashed }` with `--ui-button-border` set |
| A list's hover | `--ui-indicator-bg`. Select, Menu, Tree, DataTable, Tabs and Toolbar slide one `.ui-indicator` behind their rows; a row `:hover` background paints over it. On a Toolbar it goes on the root, not a Button ([Toolbar](./references/guides/styling-and-layers.md#toolbar-hover-and-triggers)) |
| Your own list's hover | `<ul v-hover-indicator="'.row'">` (inner quotes: the value is an expression). `.over` for rows with a solid background. The highlight is the list's first child, so `:first-child` rules on rows need `:first-of-type`. On a `--ui-muted` panel set `--ui-indicator-bg: var(--ui-muted-hover)` |
| A tooltip's colours | `--ui-tooltip-bg` / `--ui-tooltip-color` in `ui.panel`'s `style` on `TooltipHost` (all) or in `v-tooltip="{ content, ui: { panel } }"` (one), or in your CSS. Its box is a `::before`, so a plain `background` there paints a square rectangle that doesn't move with the tooltip |
| Tailwind | v4: `@import 'vael-ui/layers.css'` before `@import 'tailwindcss'`, so utility classes in `ui` beat component CSS. Pass `twMerge` as `ConfigProvider`'s `class-merge`; `ui` classes don't dedupe on their own |
| One instance's size, spacing or colour | a style object on the part, no CSS: `:ui="{ root: { style: { inlineSize: '14rem' } } }"`. Part names come from the reference: Select's outer part is `trigger`, Popover's and Menu's is `positioner`. A `ui` object in the script: `const ui = { … } satisfies SelectUi` (every component exports its `<Name>Ui` type) |
| A part that needs `:hover`, a state, a media query or a child selector | a class in the SFC's `<style scoped>`. A plain class works on a component's root and on every `ui` part of a teleported overlay (panel, `header`, `body`, `footer`, `title`, an option, a menu item's `icon`: [Dialog parts](./references/guides/styling-and-layers.md#dialog-and-drawer-parts)), `openDialog`/`openPopover` panels and tooltips included; `:deep(.my-class)` only for an element without a `ui` key and for the parts inside an inline component (a Button's `label`, a Tabs `item`), as the reference's Parts tree marks. Sortable's drag copy takes `:deep()`. Never global CSS, `:global(...)` or `<style module>`; two components share a sheet with `<style scoped src="./row.css">`. Select's trigger carries `[data-state='open']` and `[data-disabled]` for its states. To style one of your own child components, pass it your class (`<ProjectIcon class="icon" />`) instead of matching a class the child sets itself |

**Cascade layers.** vael-ui's CSS is in `@layer ui-components`. Your *unlayered* CSS wins over it, whatever the specificity. A *reset* belongs in a layer declared **before** `ui-components`; an *override* must be unlayered or in a layer declared **after** it, or it loses (`.x-body { padding: 0 }` in an early layer doesn't beat `.ui-dialog-header + .ui-dialog-body`). [Styling](./references/guides/styling-and-layers.md).

### 5. Animate it

Each component animates itself. Keep it, retime it, or take a part over with `:motion`; never wrap a vael-ui panel in `<Transition>` or fight a part's motion with CSS. For anything else (your own elements, a list or page, a gesture, GSAP or motion), use the **`vael-motion`** skill: it runs the gate, casts the elements, picks the tool and the values, and owns the units.

```vue
<Dialog v-model:open="open" :motion="false" />                                    <!-- off -->
<Drawer v-model:open="open" :motion="{ spring: 'gentle' }" />                      <!-- same look, other feel -->
<Dialog :motion="{ initial: { panel: { opacity: 0, y: 16, scale: '0.96' } } }" />  <!-- values by part (the ui keys) -->
<Input :invalid="invalid" :motion="{ states: { invalid: { root: { x: [0, -6, 6, -3, 0] } } } }" />
<Popover open-on-trigger-click :motion="{ morph: 'trigger' }">…</Popover>          <!-- grows out of its button -->
```

How often something is seen, and the units of each value, are in `vael-motion`. Part names are the component's `ui` keys; the reference file's Motion section lists them.

### 6. Test it

`await settled()` after the interaction, or `<ConfigProvider :motion="false">` around the fixture. Named `v-animate` elements keep per-name state for the page load (`appear: 'once'`), so give a fixture's names a suffix the test owns.

Before calling a screen done, look at it with the worst content it can get, not the demo's: the longest name and an email with no break, a missing optional field, an empty list, a count of 1 and of 1,284, and the page at its narrowest. What wraps, clips, squashes an avatar or pushes an action off the row is a bug. On a phone, see [Phones and installed apps](./references/guides/phones-and-pwa.md).

## Never ship

| Never | Instead |
| --- | --- |
| `<Transition>` / `<AnimatePresence>` around a vael-ui panel | `:motion` |
| `beforeClose(done)`, `@item-enter`, `motion-css` | 0.5 API: `before-close` returns a boolean or promise; `motion.enter` / `leave` |
| A card inside `#handle` to drag from anywhere | `handle="item"` |
| `:hover` backgrounds on rows of a list | `--ui-indicator-bg`, or `v-hover-indicator` on your own list |
| `background` / `border` on `.ui-button` | `--ui-button-bg` / `--ui-button-border` |
| A native `<button>` with its own CSS, in a `#trigger` slot or anywhere | `<Button variant="ghost" :ui="{ root: 'my-class' }">` |
| A hand-rolled count-up or text swap, when a changing number or label should animate | `AnimatedNumber` / `AnimatedText`. Plain text that nobody asked to animate stays plain text |
| `background` on a Dialog's `ui.overlay` | `--ui-overlay` |
| `--ui-ring`, `--ui-bg`, `--ui-button-fg`, `--ui-avatar-size` | nothing reads them: `--ui-primary` (focus), `--ui-surface`, Button's `color`, Avatar's `size` |
| `:pressed` with no `@update:pressed` | `v-model:pressed` |
| A pressed Button as a to-do's done check | `Checkbox` (`#indicator` for a round mark) |
| A hidden `<input type="file">` behind a button | `useFileDrop({ onFiles }).browse()` |
| A `transition` on a Resizable or `useResizable` panel, a touch `font-size` on `.ui-select-trigger` | nothing: both are built in ([overrides you can delete](./references/guides/styling-and-layers.md#overrides-you-can-delete)) |
| An override class inside an app layer declared before `ui-components` | unlayered, or a later layer |
| `:global(.child-class)` in a `<style module>` or `<style scoped>`, reaching a class a child component sets | pass your own class to the child: `<Child class="x" />`, styled in your `<style scoped>`, or a `data-*` attribute the child styles itself on |
| `setTimeout(duration)` to act after motion | `onAfterEnter` / `onAfterLeave` / `onAfterMove`, `settled()` in tests |
| `window.addEventListener('keydown')` for Escape | the component already handles it (Editable, Sortable, overlays) |
| `import 'vael-ui/style.css'` | nothing: components load their own |
| A prop name from memory | the reference file |
| `setTriggerEl`, `:trigger-el` or `:scroll-el` given your own Vapor component | an element ref, or `defineExpose({ el })` in that component |

## Upgrading from 0.4

0.5 replaced the animation hand-off. Code written for 0.4 breaks on these: `motionCss` is `motion`; `useSpringValue`, `createSpring`, `stepSpring` import from `vael-ui/motion`; `beforeClose(done)` is `before-close` returning `boolean | Promise` with exits in `motion.leave`; the list events (`@item-enter`, `@card-leave`, `@row-enter`, …) are `enter` / `leave` hooks in `motion`; Button colours come from `--ui-button-bg` / `--ui-button-border`; Sortable's root is `div.ui-sortable` around `ul.ui-sortable-list`; Tooltip's label is in `.ui-tooltip-content`; list hover backgrounds are one `.ui-indicator`. The [changelog](./references/guides/changelog.md) has every release with before and after code.

## Output

Write the code. Then, in a few lines: which component or composable you used and why (one line), anything you decided that the request left open, and what to check in the browser when the result depends on look or motion.
