# useHistoryEntry

Lets a back gesture close a panel of your own instead of leaving the page, the way `close-on-history-back` does for Dialog, Popover, Menu and the other overlays. It shares one stack with them, so inside a sheet that sets it too, the first back press closes your panel and the next one closes the sheet. Call `push()` when the panel opens. `onBack` runs when a back gesture takes the entry: close the panel there. When the panel closes some other way, call `pop(true)` if it closed itself (Escape, a pick), so the entry is taken back now. Call `pop(false)` if something else closed it that may change the page, such as a link: the entry stays until the next page replaces it, and a back press skips it.

```ts
import { useHistoryEntry } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```ts
import { watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useHistoryEntry } from 'vael-ui'

const phone = useMediaQuery('(max-width: 768px)')
const entry = useHistoryEntry(phone, () => (open.value = false))

watch(open, (shown) => (shown ? entry.push() : entry.pop(true)))
onBeforeUnmount(() => entry.pop(false))
```

## Parameters

Name | Type | Description
--- | --- | ---
`enabled` | `MaybeRefOrGetter<boolean \| undefined>` | Whether `push()` adds an entry. Read on each push.
`onBack` | `() => void` | Runs when a back gesture takes the entry. Close the panel here.

## Returns

Name | Type | Description
--- | --- | ---
`push` | `() => void` | Adds the entry. Call it as the panel opens.
`pop` | `(closedItself: boolean) => void` | `true` takes the entry back now. `false` leaves it for a page change that may follow. Does nothing when no entry is held.
