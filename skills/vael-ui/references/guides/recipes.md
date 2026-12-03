# Motion recipes

Start from the recipe, then adapt. Each one names the frequency tier, the purpose and the tool, then gives the code and the values, so two agents asked for the same motion produce the same motion.

Read [Motion](./motion.md) for the API and the rules behind these values. Every recipe passes the gate in [vael-motion](../../../vael-motion/SKILL.md): how often it's seen, what it's for, which tool, which properties, then curve and timing.

**Pick the tool in this order, and stop at the first that fits:**

1. The component already moves. Keep it, or retime it: `:motion="{ spring: 'gentle' }"`.
2. Your elements: `v-animate` (`initial`, `exit`, `states`, `layout`, `layoutId`).
3. Motion an event starts: `animate()` / `useAnimate()`.
4. Motion a number drives: a live value in `animate`, with `mapRange`.
5. A finger drives it: `useDrag`, `useWheel`, `usePanZoom`, `useDragSelect`.
6. Your own engine, only when the user asks for GSAP or motion: `enter` / `leave` hooks that return the animation.

Frequency tiers come from [vael-motion: Step 1](../../../vael-motion/SKILL.md#step-1-should-it-move-and-why). Each recipe below names its tier from that table.

## Already built in

Before you animate it yourself, check whether a component plays it. These are the motion catalogs' usual requests, in vael-ui terms:

| The request | In vael-ui |
| --- | --- |
| A number that pops or counts | `AnimatedNumber`; `Badge`'s count changes on its own |
| A text swap, a label that changes | `AnimatedText` |
| An error shake, an invalid field | `Input` and the other fields: `:invalid`, or `states: { invalid: { root: { x: [0, -6, 6, -3, 0] } } }` |
| A skeleton that becomes content | `Skeleton :loading` around the real content |
| A sliding tab, segment or hover highlight | `Tabs`, `SelectButton`, `v-hover-indicator` on your own list |
| An accordion, a collapse | `Accordion`, `Collapsible` |
| A switch, a checkbox draw | `Switch`, `Checkbox` |
| A menu, a tooltip, a modal, a toast | `Menu`, `Tooltip`, `Dialog`, `toast()` |
| Hold to delete | `Button hold` |
| An avatar that lifts on hover | `AvatarGroup hover-lift` |

---

## Press and hover feedback

Tens a day. Feedback. Button and the other controls already press and hover; don't add motion to them. For your own pressable:

```vue
<div v-animate="{ states: { hover: { scale: 1.03 }, active: { scale: 0.97 } } }">…</div>
```

Press `0.95` to `0.98`, hover at most `1.03`. Never animate a keyboard-driven control beyond the built-in.

## Menu, select, popover, tooltip

Hundreds a day, or from the keyboard. Spatial consistency. Built in: the panel scales from its trigger (from `0.97` in 200 ms, back to `0.99` in 150 ms), and a tooltip is faster still, opening at once after the first. Don't wrap them in `<Transition>`. To make a popover grow out of its button, once per page:

```vue
<Popover v-model:open="open" open-on-trigger-click :motion="{ morph: 'trigger' }">…</Popover>
```

## Dialog, drawer, bottom sheet

Occasional. Spatial consistency. Built in (Dialog from `0.96`, or 12 px from its edge at `position` top or bottom, in 200 ms; Drawer and BottomSheet 500 ms on the drawer curve, or your spring or the app's, open and close). Retime or retune, never rebuild:

```vue
<Drawer v-model:open="open" :motion="{ spring: 'gentle' }" />
<Dialog :motion="{ initial: { panel: { opacity: 0, y: 16, scale: '0.96' } } }" />
```

A close is faster than the open and never bounces. A dialog stays centered: use `morph` only when it really is the trigger expanding.

## Toast

Occasional. Feedback. `toast('Saved')` enters and leaves through the same edge, and a swipe along that edge dismisses it. Toasts with an `action` stay until dismissed. Don't set `duration` unless you mean to.

## A list that comes in

Occasional. Preventing a jarring change. One group, one after another, total under about 300 ms:

```vue
<li v-for="row in rows" :key="row.id" v-animate:rows.rise.stagger>…</li>
```

Lead first and furthest, support follows with less, decoration fades only. One entrance per container: if a panel animates in, its rows are already there. Never stagger a list people open from the keyboard.

## A list that changes

Occasional. Spatial consistency. The rest close the gap while the removed row fades:

```vue
<li v-for="task in tasks" :key="task.id" v-animate:tasks.rise="{ layout: true }">…</li>
```

When something opens above a list, give the list `layout: 'position'` too, or it snaps.

## Scroll reveal

Rare. Preventing a jarring change. Plays once on first sight, and a number sweep follows the scroll with no render:

```vue
<section v-animate.rise="{ when: 'visible' }">…</section>
<div ref="panel" v-animate="{ animate: { opacity: [0.3, 1, 0.3] }, progress: () => progress, spring: 'smooth' }" />
```

```ts
const progress = useScrollProgress(useTemplateRef('panel')) // 0 to 1 through the screen
```

## A page change

Occasional. The old page leaves as the new one comes in:

```vue
<RouterView v-slot="{ Component, route }">
  <component :is="Component" :key="route.path" v-animate:page="{ initial: { opacity: 0, y: 8 }, swap: 'wait' }" />
</RouterView>
```

## A shared element (lightbox, card to detail)

Occasional. Spatial consistency. Two elements with the same id are one element moving between places. Clipped trips and rotation are handled:

```vue
<button v-if="!open" v-animate="{ layoutId: photo.id }" @click="open = true">…</button>
<div v-if="open" v-animate="{ layoutId: photo.id, layout: 'position' }">…</div>
```

Put the landing element where people are looking. A panel that opens over a scrolled grid covers the scroller's visible box: place it beside the scroller, `position: absolute` over it, not inside the scrolled content. Inside the content, scrolled down, it grows up out of view.

## Success, built in steps

Rare. State indication. One sequence, each step after the one before:

```ts
const { animate } = useAnimate(useTemplateRef('stage'))
await animate([
  ['.card', { opacity: [0, 1], scale: [0.92, 1] }, { name: 'card' }],
  ['.check path', { pathLength: [0, 1] }, { at: 'card:60%', duration: 300 }],
  ['.title', { opacity: [0, 1], y: [6, 0] }, { at: '-0.15' }],
])
```

Start the second move just before the first ends, so it reads as one gesture. Under reduced motion the fades still play; movement and the check's draw jump to the end.

## Hold to confirm

Occasional. Feedback. Slow where people decide, instant on release:

```vue
<Button variant="danger" :hold="1500" @click="remove">Hold to delete</Button>
```

## A number that counts

Rare to occasional. `AnimatedNumber` for a displayed value, `useTween(() => total, { duration: 600, easing: 'out' })` for one you draw.

## Swipe to dismiss

Occasional. Feedback and spatial consistency. It leaves along the axis it came in on, fades as you drag, and keeps your speed:

```ts
const drag = useDrag({
  el: notice,
  axis: 'x',
  onRelease({ projected }) {
    if (Math.abs(projected.x) < width() / 3) return null // home, on a spring
    gone = Math.sign(projected.x)
    shown.value = false
  },
})
```

```vue
<div v-if="shown" ref="notice" v-animate="{
  animate: { opacity: () => mapRange(Math.abs(drag.x.value), [0, width()], [1, 0.2]) },
  exit: () => ({ x: { value: gone * width() * 1.2, spring: 'smooth' }, opacity: 0 }),
}" />
```

Give the exit's `x` a spring, or the card stops at the edge and only then fades.

## A card deck

Occasional or rare. The top card follows the finger and tilts, the cards behind rise toward it, and a thrown card keeps its speed. Each card's look is a live value of the one number the drag writes:

```vue
<article v-for="(card, i) in cards" :key="card.id" :ref="(el) => claim(el, card)" v-animate="{
  animate: {
    rotate: () => (i === 0 ? mapRange(drag.x.value, [-width(), width()], [-12, 12]) : 0),
    scale: { value: () => mapRange(slot(i), [0, 3], [1, 0.82]), spring: true },
    opacity: { value: () => mapRange(slot(i), [2, 3], [1, 0]), spring: true },
  },
  exit: () => ({ x: { value: gone * far(), spring: 'smooth' }, rotate: gone * 25, opacity: 0 }),
}" />
```

`slot(i)` is the card's place in the stack, `i - Math.min(1, Math.abs(drag.x.value) / width())`. Add Like and Pass buttons: a drag has no keyboard form.

## A draggable floating panel

Occasional. A dialog moved by its header, throwing and stopping at the window's edge:

```ts
const panel = computed(() => dialog.value?.panelEl ?? null)
const drag = useDrag({ el: panel, handle: '.drag-header', onRelease: ({ projected }) => inWindow(projected) })
```

Give the handle `touch-action: none`, and a grip button that moves it with the arrow keys through `drag.throwTo`.

## Windows and a dock

Occasional. Spatial consistency. Non-modal dialogs you move, resize, maximize and minimize into a dock while the page stays live. `Dialog :modal="false"` brings the pressed one to the front. `useDrag` moves it on `translate` and folds the move into `x` and `y` at rest. `useResizable` takes a pair of sizes, and minimize morphs into the window's dock icon:

```vue
<!-- AppWindow.vue -->
<script setup lang="ts">
import { computed, nextTick, shallowRef, useId, useTemplateRef } from 'vue'
import { Button, Dialog, useDrag, useResizable } from 'vael-ui'

const props = defineProps<{ title: string; dock: () => HTMLElement | undefined }>()
const emit = defineEmits<{ closed: [] }>()
const open = defineModel<boolean>('open', { default: true })

const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const
const titleId = useId()
const dialog = useTemplateRef('dialog')
const panel = computed(() => dialog.value?.panelEl ?? null)
const maximized = shallowRef(false)
const x = shallowRef(80)
const y = shallowRef(80)
const width = shallowRef(420)
const height = shallowRef(280)

// Once minimized it comes and goes from its dock icon; a first open and a close stay in place.
const docked = shallowRef(false)
let closing = false
const motion = computed(() =>
  docked.value ? { morph: { from: props.dock, hide: false }, resize: false } : { resize: false },
)
const frame = computed(() => ({
  position: 'fixed' as const,
  margin: 0,
  maxBlockSize: 'none',
  insetInlineStart: maximized.value ? '0' : `${x.value}px`,
  insetBlockStart: maximized.value ? '0' : `${y.value}px`,
  inlineSize: maximized.value ? '100dvw' : `${width.value}px`,
  blockSize: maximized.value ? '100dvh' : `${height.value}px`,
}))

const within = (start: number, size: number, room: number) =>
  Math.min(Math.max(start, 0), Math.max(room - size, 0))

const resize = useResizable(
  { horizontal: width, vertical: height },
  {
    horizontal: { offset: x, flip: false, min: 240, bounds: () => [0, innerWidth] },
    vertical: { offset: y, flip: false, min: 140, bounds: () => [0, innerHeight] },
  },
)
const move = useDrag({
  el: panel,
  handle: '.win-header',
  disabled: maximized,
  // Lands where it was thrown, kept on screen.
  onRelease: ({ projected }) => ({
    x: within(x.value + projected.x, width.value, innerWidth) - x.value,
    y: within(y.value + projected.y, height.value, innerHeight) - y.value,
  }),
  onRest: (offset) => {
    if (!offset.x && !offset.y) return
    x.value += offset.x
    y.value += offset.y
    move.reset({ animate: false })
  },
})

async function hide(toDock: boolean) {
  docked.value = toDock
  closing = !toDock
  await nextTick() // the motion is in place before it leaves
  open.value = false
}
defineExpose({ focus: () => panel.value?.focus() })
</script>

<template>
  <Dialog
    ref="dialog"
    v-model:open="open"
    v-model:maximized="maximized"
    :modal="false"
    :show-close="false"
    :close-on-esc="false"
    :aria-labelledby="titleId"
    :motion="motion"
    :style="frame"
    :ui="{ header: 'win-header' }"
    @after-leave="closing && emit('closed')"
  >
    <template #header>
      <div class="win-bar">
        <h2 :id="titleId" class="win-title">{{ title }}</h2>
        <Button variant="ghost" size="sm" @click="hide(true)">Minimize</Button>
        <Button variant="ghost" size="sm" @click="maximized = !maximized">
          {{ maximized ? 'Restore' : 'Maximize' }}
        </Button>
        <Button variant="ghost" size="sm" @click="hide(false)">Close</Button>
      </div>
    </template>
    <slot />
    <template v-if="!maximized">
      <span
        v-for="handle in HANDLES"
        :key="handle"
        :class="['edge', `edge-${handle}`]"
        v-bind="handle === 'se' ? { role: 'button', tabindex: 0, 'aria-label': 'Resize window' } : { 'aria-hidden': true }"
        @pointerdown="resize.onHandlePointerdown($event, handle)"
        @keydown="resize.onHandleKeydown($event, handle)"
      />
    </template>
  </Dialog>
</template>
```

```vue
<!-- Desktop.vue -->
<script setup lang="ts">
import { computed, markRaw, reactive, useTemplateRef } from 'vue'
import type { Component } from 'vue'
import { Button, Dock } from 'vael-ui'
import { PhImage, PhNotePencil } from '@phosphor-icons/vue'
import AppWindow from './AppWindow.vue'

interface Win { id: string; title: string; icon: Component; open: boolean }
const APPS: Record<string, Omit<Win, 'id' | 'open'>> = {
  notes: { title: 'Notes', icon: markRaw(PhNotePencil) },
  preview: { title: 'Preview', icon: markRaw(PhImage) },
}

const wins = reactive<Win[]>([])
const frames: Record<string, { focus: () => void } | null> = {}
const dock = useTemplateRef('dock')
const items = computed(() => wins.map(({ title, icon }) => ({ label: title, icon })))

// A launch or a dock click opens the window, or brings an open one to the front.
function show(id: string) {
  const win = wins.find((w) => w.id === id)
  if (!win) wins.push({ id, ...APPS[id]!, open: true })
  else if (win.open) frames[id]?.focus()
  else win.open = true
}
</script>

<template>
  <Button v-for="(app, id) in APPS" :key="id" variant="outline" @click="show(id)">{{ app.title }}</Button>
  <AppWindow
    v-for="(win, i) in wins"
    :key="win.id"
    :ref="(el) => (frames[win.id] = el as { focus: () => void } | null)"
    v-model:open="win.open"
    :title="win.title"
    :dock="() => dock?.itemEls()[i]"
    @closed="wins.splice(i, 1)"
  >
    <p>{{ win.title }} stays open while you work behind it.</p>
  </AppWindow>
  <Teleport to="body">
    <div v-if="wins.length" class="dock-shell">
      <Dock ref="dock" :items="items" :base-size="40" :max-size="56" tooltip-side="top" @select="(_, i) => show(wins[i]!.id)" />
    </div>
  </Teleport>
</template>
```

CSS: `.win-bar` is a flex row with the title at `flex: 1`. `.win-header` gets `cursor: grab; touch-action: none; user-select: none`. Each `.edge` is `position: absolute; touch-action: none`, an 8 px band along its side or a 16 px square at its corner, with the matching `ns-resize`, `ew-resize`, `nesw-resize` or `nwse-resize` cursor. `.dock-shell` is `position: fixed; inset-block-end: 1rem; inset-inline: 0; display: flex; justify-content: center`. For keyboard moves, add a grip button to the header that calls `move.throwTo` on the arrow keys, as in the recipe above. The Dialog docs page plays the full version, with a cascade and dock icons that come and go.

## A wheel picker, a carousel

Occasional. State indication. It rests on one item; you drag, throw, scroll or step it:

```ts
const index = shallowRef(0)
const wheel = useWheel(index, { el: useTemplateRef('el'), count: places.length, size: 170, orientation: 'horizontal', loop: true, onTick: haptic.selection })
```

Place each item with `translate: var(--ui-wheel-distance, 200vw) 0`, and style it with `v-animate="{ animate: look, progress: () => wheel.progressOf(i) }"`. Previous and Next call `wheel.step(∓1)`, `@keydown="wheel.onKeydown"` on the element.

## Pan and zoom

Occasional. A photo, a map or a diagram. Drag, pinch, double tap, ctrl and wheel, and keys:

```ts
const pz = usePanZoom({ el: useTemplateRef('box'), maxScale: 5 })
```

`@keydown="pz.onKeydown"` on the box, `pz.zoomBy(1.5)` on the buttons. `pz.scale` is live: fade labels in with `mapRange(pz.scale.value, [at, at + 0.6], [0, 1])`. A slider that drives the zoom calls `pz.zoomTo(v, { animate: false })`, or its thumb lags the spring and jitters.

## Rubber-band selection

Occasional. Feedback. Drag across empty space; the box's children are the items:

```ts
const sel = useDragSelect({ el: useTemplateRef('box'), spring: 'bouncy' })
```

Draw the band inside the box, `position: absolute`, `pointer-events: none`, with live `x`, `y`, `width` and `height`. `sel.stretch` is how far the corner trails the pointer, to bow the band's sides. Shift adds, ctrl or cmd toggles, Escape restores. A touch presses and holds first, then drags.

## Before you hand it over

- It has a purpose you can name in a word, and it isn't on a keyboard or hundreds-a-day path.
- Ease out both ways, leave faster than you enter, under 300 ms (dialogs, drawers, sheets and toasts excepted).
- Nothing scales from `0`; nothing animates `width`, `height`, `top` or `left`.
- It survives a second trigger mid-flight, and a gesture can be caught.
- Reduced motion keeps fades and drops movement (it's done for you; check hooks).
- You can name what to feel-check: record it, step it frame by frame at 2 to 5 times the duration, try the gesture on a phone.
