# useVirtualizer

Renders only the visible rows of a long list, plus a few extra rows past each edge (overscan). `Select`, `Combobox` and `DataTable` use it for large lists. Use it to do the same for a scrolling list of your own.

```ts
import { useVirtualizer } from 'vael-ui' // or 'vael-ui/vapor'
```

## A list under other content

When the scroll container holds more than the list, pass the list itself as `listEl`: its offset is measured and kept current as the content above it resizes. Several lists can share one container this way, each with its own. Give each row `data-virtual-index`: without `itemSize`, the first one is measured for the row height. A focused row stays rendered while it scrolls away (`keepFocused`, on by default).

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useVirtualizer } from 'vael-ui'

const props = defineProps<{ tasks: { id: string; title: string }[] }>()
const box = useTemplateRef<HTMLElement>('box')
const list = useTemplateRef<HTMLElement>('list')
const { listStyle, items } = useVirtualizer({
  containerEl: box,
  listEl: list,
  count: () => props.tasks.length,
})
</script>

<template>
  <div ref="box" style="block-size: 20rem; overflow-y: auto">
    <header>Today</header>
    <ul ref="list" :style="listStyle">
      <li
        v-for="row in items"
        :key="props.tasks[row.index]!.id"
        :data-virtual-index="row.index"
        :style="row.style"
      >
        <button>{{ props.tasks[row.index]!.title }}</button>
      </li>
    </ul>
  </div>
</template>
```

## Find in page

Rows outside the window aren't in the page, so the browser's find (Ctrl+F or Cmd+F) can't reach them. Virtualize only a list that's too long to render whole, as `Menu` does past 100 rows. For a few hundred rows, render them all and give each row `content-visibility: auto` with a `contain-intrinsic-size`: the browser skips rows off screen, and find still reaches them. `Sortable`'s `virtualize` doesn't keep rows findable either: a row away from the screen keeps only its size.

## Parameters

Name | Type | Description
--- | --- | ---
`containerEl` | `Ref<HTMLElement \| null>` | The scroll container.
`listEl` | `Ref<HTMLElement \| null>` | The list itself, the element `listStyle` is bound to. `keepFocused` and the first-row measurement then look only at its rows, so several lists can share one container, and an unset `scrollMargin` is measured.
`count` | `MaybeRefOrGetter<number>` | The total number of rows.
`itemSize` | `MaybeRefOrGetter<number \| undefined>` | The row size in px. Omit it to measure the first row, the first element with `data-virtual-index` in `listEl` or else the container, with a 36 px estimate until then. Ignored with `dynamic`.
`dynamic` | `MaybeRefOrGetter<boolean>` | Measures every row on its own, for rows whose height varies, such as wrapping text. Report each rendered row with `measureRow`. Default `false`.
`estimateSize` | `MaybeRefOrGetter<number \| undefined>` | With `dynamic`: the height of a row not measured yet, in px. Default `40`.
`getKey` | `(index: number) => string \| number` | With `dynamic`: each row’s identity, so a measured height follows its row when you prepend older rows. Unset, rows go by index.
`overscan` | `MaybeRefOrGetter<number>` | The extra rows rendered past each edge. A list further than this from the view renders none. Default `8`.
`scrollMargin` | `MaybeRefOrGetter<number \| undefined>` | The px of content above the list in the same scroll container, such as a header or a form. The rendered rows and `scrollToIndex` then start where the list does. The container’s top padding is counted for you. Unset with `listEl`, it’s measured from the list; unset without, `0`.
`keepFocused` | `MaybeRefOrGetter<boolean \| undefined>` | Keeps the row that holds focus rendered while it scrolls away, so a keyboard user doesn’t lose their place. Tab or Shift+Tab from outside the list reaches the first or last row, as in a list that renders every row. Needs `data-virtual-index` on each row and rows placed by their `style`; pass `false` for a spacer-row layout. Default `true`.
`onReachEnd` | `() => void` | Fires once when the rendered window's last index reaches `count - 1 - overscan`. Fires again after `count` changes.
`onReachStart` | `() => void` | The same at the top: fires once when the rendered window's first index comes within `overscan` of 0, for loading older rows. Fires again after `count` changes.

## Returns

Name | Type | Description
--- | --- | ---
`listStyle` | `Ref<Record<string, string>>` | Gives the container its full scroll height. Bind it to a relatively positioned spacer inside the container.
`items` | `Readonly<Ref<VirtualRow[]>>` | The rows to render now: `{ index, start, size, style }`. `style` places a row with `top`, so the row’s own `translate`, such as a `v-animate` entrance, still works.
`scrollToIndex` | `(index, align?: 'nearest' \| 'start' \| 'end' \| 'center') => void` | Scrolls a row into view, counting the container's top padding and `scrollMargin`. Default `'nearest'`, which suits keyboard navigation: it doesn't scroll when the row is already visible.
`measuredSize` | `Readonly<Ref<number \| null>>` | The resolved row size, without `dynamic`.
`measureRow` | `(index: number) => (el) => void` | With `dynamic`: reports a rendered row’s height. Bind `:ref="measureRow(row.index)"`, which returns the same callback for an index every render. `measureRow(index, el)` also works.
`totalSize` | `Readonly<Ref<number>>` | The height of all rows in px, the value `listStyle` carries. Use it for a real `<table>`, which can’t take `listStyle`: put it in spacer rows instead.
