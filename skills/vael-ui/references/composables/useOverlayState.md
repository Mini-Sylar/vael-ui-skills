# useOverlayState

Tells code outside vael-ui's overlays whether one is open. `isOpen` is `true` while any overlay is open: a Dialog, Drawer, BottomSheet, Popover, Menu, ContextMenu, Select or another picker, CommandPalette or Tour. `isModalOpen` is `true` while a modal one covers the page and makes the rest of it inert. A Dialog or Drawer inside a `container` covers only that box, so it counts as open but not as modal. `count` is how many overlays are open, so a Popover opened from inside a Drawer makes `2`. Tooltips, toasts, an Editable being edited and a Sortable drag aren't overlays and don't count. Use it to skip your own keyboard shortcuts while an overlay has the keyboard, to run one only while a single overlay is open, or to darken the browser's theme colour under a modal backdrop. It needs no component: call it in a plain module or store as well as in setup, and keep the result for the app's lifetime.

```ts
import { useOverlayState } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```ts
import { watchEffect } from 'vue'
import { useOverlayState } from 'vael-ui'

const { isOpen, isModalOpen, count } = useOverlayState()

window.addEventListener('keydown', (event) => {
  if (event.key === 'e' && count.value === 1 && taskPanelOpen.value) completeTask()
  if (isOpen.value) return
  if (event.key === '/') openSearch()
})

watchEffect(() => {
  const meta = document.querySelector('meta[name="theme-color"]')
  meta?.setAttribute('content', isModalOpen.value ? '#0b0b0c' : '#ffffff')
})
```

## Parameters

_None._

## Returns

Name | Type | Description
--- | --- | ---
`isOpen` | `ComputedRef<boolean>` | `true` while any vael-ui overlay is open. `false` on the server.
`isModalOpen` | `ComputedRef<boolean>` | `true` while a modal overlay covers the page: a Dialog, Drawer, BottomSheet or CommandPalette, or a modal Tour. One inside a `container` doesn't count. `false` on the server.
`count` | `ComputedRef<number>` | How many overlays are open, by the same rules as `isOpen`. `0` on the server.
