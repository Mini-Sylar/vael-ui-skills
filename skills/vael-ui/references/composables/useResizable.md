# useResizable

The headless engine behind `<Resizable>`.

The headless drag and keyboard engine behind `<Resizable>`. It turns a handle's pointer drag into a size in px on your ref, written once a frame. Mid drag, the size stretches past `min` and `max` with rubber-band resistance, then settles back within them on release. Escape puts it back where the drag started. Your ref takes the settled value at once, and the box the handle sits in eases there on the app's spring, so you write no transition. With `motion: false` on a ConfigProvider, or under reduced motion, it jumps. Arrow keys resize by 16 px, and Home and End jump to `min` and `max`. `<Resizable>` adds the panel, the separator role and its ARIA values. Use the composable when the handle and the panel live apart in your own layout. A window that pulls both ways takes a pair of sizes, `useResizable({ horizontal: width, vertical: height }, { horizontal: { min: 240 }, vertical: { min: 140 } })`, and each handle names where it sits: `onHandlePointerdown(event, 'se')`. A side pulls one axis and a corner pulls both, and `onCommit` fires once per release.

```ts
import { useResizable } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useResizable } from 'vael-ui'

const width = ref(240)
const { isDragging, onHandlePointerdown, onHandleKeydown } = useResizable(width, {
  min: 160,
  max: 480,
})
</script>

<template>
  <aside class="sidebar" :style="{ inlineSize: `${width}px` }">
    <nav>...</nav>
    <div
      class="sidebar-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      tabindex="0"
      :aria-valuenow="Math.round(width)"
      aria-valuemin="160"
      aria-valuemax="480"
      :data-active="isDragging || undefined"
      @pointerdown="onHandlePointerdown"
      @keydown="onHandleKeydown"
    />
  </aside>
</template>
```

## A span

A span, such as a timeline bar: one instance with `offset`, and each end's handle names its edge. Drag either end or the bar. It snaps to `step` on release and eases onto it, Escape puts it back where the drag started, and the timeline scrolls near its edges. `flip: false` stops a handle at `min` instead of flipping the span over.

```ts
const DAY = 28
const scroller = useTemplateRef<HTMLElement>('scroller') // the scrolling timeline
const start = shallowRef(4 * DAY)
const size = shallowRef(10 * DAY)
const bar = useResizable(size, {
  offset: start,
  bounds: [0, 60 * DAY],
  step: DAY,
  min: DAY,
  scrollEl: scroller,
})
// bar: :style="{ insetInlineStart: `${start}px`, inlineSize: `${size}px` }"
//      @pointerdown="bar.onMovePointerdown" @keydown="bar.onMoveKeydown"
// start end: @pointerdown.stop="bar.onHandlePointerdown($event, 'start')" @keydown.stop="bar.onHandleKeydown($event, 'start')"
// end end:   the same with 'end'
```

## Two sizes

A window pulled from its sides and corners takes a pair of sizes. Each axis takes the options one size does, and `disabled`, `step` and `onCommit` at the top level apply to both. Name a handle by where it sits on screen: `'n'`, `'s'`, `'e'`, `'w'`, `'ne'`, `'nw'`, `'se'` or `'sw'`. A side pulls one axis and a corner pulls both. `'e'` and `'w'` are the sides you see, also right to left. `onCommit` fires once per release. `onHandleKeydown(event, handle)` resizes along each arrow's own axis. A move with `onMovePointerdown` needs an `offset` on either axis.

```ts
const resize = useResizable(
  { horizontal: width, vertical: height },
  {
    horizontal: { offset: left, min: 240, bounds: () => [0, innerWidth] },
    vertical: { offset: top, min: 140, bounds: () => [0, innerHeight] },
  },
)
// <span class="edge-se" @pointerdown="resize.onHandlePointerdown($event, 'se')" />
```

## Parameters

Name | Type | Description
--- | --- | ---
`model` | `Ref<number> \| { horizontal: Ref<number>; vertical: Ref<number> }` | The size in px (first argument), written on every drag frame. A pair of sizes lets one handle pull both axes.
`horizontal, vertical` | `UseResizableAxisOptions` | With a pair of sizes: each axis takes its own `min`, `max`, `step`, `offset`, `centered`, `flip`, `bounds` and `scrollEl`, as one size does. `disabled`, `step` and `onCommit` at the top level apply to both.
`min` | `MaybeRefOrGetter<number>` | The smallest size. Default `0`.
`max` | `MaybeRefOrGetter<number>` | The largest size. End jumps the size to it, and does nothing without one. Default `Infinity`, no limit.
`direction` | `MaybeRefOrGetter<'horizontal' \| 'vertical'>` | The drag axis. Default `'horizontal'`, which reads `clientX` and the Left and Right arrows. `'vertical'` reads `clientY` and the Up and Down arrows.
`edge` | `MaybeRefOrGetter<'start' \| 'end'>` | Which edge the handle sits on. Default `'end'`, the trailing edge, so dragging right or down grows the panel. `'start'` flips it, for a handle on a right-docked panel's left border.
`disabled` | `MaybeRefOrGetter<boolean>` | Ignores pointer and key input while `true`. Default `false`.
`step` | `MaybeRefOrGetter<number \| undefined>` | Snaps to a multiple of `step` on release, a day on a timeline say, while the drag itself stays smooth. The ref holds the snapped value at once and the panel eases onto it. An arrow key moves one step. Unset, a drag doesn't snap and an arrow key moves 16 px.
`offset` | `Ref<number>` | Where it starts, for a span such as a timeline bar. An `edge: 'start'` handle then moves the start and the size together, so the far end stays put, and `onMovePointerdown` moves the whole span. One instance makes a bar: each end's handle names its edge, `onHandlePointerdown(event, 'start')` and `onHandlePointerdown(event, 'end')`. A handle pulled past `min` flips the span over its other end.
`centered` | `MaybeRefOrGetter<boolean>` | Resizes from the middle: the edge you pull follows the pointer and the opposite edge moves the same distance the other way, so the size changes twice as far and the centre stays put. With `offset`, the start moves to keep it there. Default `false`.
`flip` | `MaybeRefOrGetter<boolean>` | With `offset`: a handle pulled past `min` flips the span over its other end, so one press can pull a span out either way. Default `true`. Set `false` to stop at `min` instead, as a panel does.
`bounds` | `MaybeRefOrGetter<[number, number]>` | With `offset`: the span stays between these, start and end.
`scrollEl` | `MaybeRefOrGetter<HTMLElement \| null>` | A scrolling container. Near its edges it scrolls under the pointer during a drag, faster the closer the pointer gets, and the drag follows. Set its `scroll-padding` to what covers it, such as a sticky column, and the edge is measured from there.
`onCommit` | `() => void` | Fires once per settled interaction: on pointer release, or after each key press. Save the size here instead of on every drag frame.

## Returns

Name | Type | Description
--- | --- | ---
`onMovePointerdown` | `(event: PointerEvent) => void` | With `offset`: bind it on the span to move it whole. It starts after 4 px of travel, so a still press stays a click, and the click after a move, or after Escape, doesn't fire.
`onMoveKeydown` | `(event: KeyboardEvent) => void` | With `offset`: the arrow keys move the whole span a step.
`onHandlePointerdown` | `(event: PointerEvent, edge?: 'start' \| 'end') => void` | Bind it on the handle. Give the handle `touch-action: none`, so a touch drag resizes instead of scrolling. A span has two handles: name the one you pressed. Left out, it's the `edge` option. With a pair of sizes, name where the handle sits instead: `'n'`, `'s'`, `'e'`, `'w'`, `'ne'`, `'nw'`, `'se'` or `'sw'`, as the screen shows it, also right to left.
`onHandleKeydown` | `(event: KeyboardEvent, edge?: 'start' \| 'end') => void` | Bind it on the handle, and give the handle `tabindex="0"` so it can take focus. Name its edge as `onHandlePointerdown` does.
`isDragging` | `Ref<boolean>` | `true` from pointer down until release on a handle. A move with `onMovePointerdown` counts from its first 4 px of travel, so a still press stays a click.
