# Timeline

An ordered list of steps connected by a line, agnostic to what each step actually contains.

```ts
import { Timeline } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<ol>`: root, takes a plain scoped class, gets your `class`
  - `item` `<li>`
    - `opposite` `<div>`: #opposite
    - `marker` `<span>`: #marker
    - `connector` `<span>`
    - `content` `<div>`: #item

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-timeline-marker-size` | `1.25rem` |

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly T[]` |  | Entries to show; any shape, rendered through the `#item` slot.
`orientation` | `"horizontal" \| "vertical" \| undefined` | `'vertical'` | Lays the entries out in a row or a column.
`motion` | `TimelineMotion \| undefined` | `true` | `false` turns off the connector fill and items coming and going. An object animates items your way: values for `item` or a step's own parts (`marker`, `connector`, `previousConnector`, `content`, `opposite`), `stagger`, or `enter` / `leave` hooks that get them all.
`pulse` | `boolean \| undefined` | `false` | Adds a looping pulse ring to the active marker.
`continues` | `boolean \| undefined` | `false` | Runs the line on past the last item, for a list that goes on (a feed with more below).
`itemKey` | `((item: T, index: number) => string \| number) \| undefined` | `(item, index) => index` | Stable key for each item. Pass it when items can be reordered or removed.
`completed` | `((item: T, index: number) => boolean) \| undefined` |  | Whether an item is done, which fills its dot and connector. Takes priority over `current`.
`active` | `((item: T, index: number) => boolean) \| undefined` |  | Whether an item is the current one, which rings its marker (and pulses it with `pulse`). Independent of `completed`; takes priority over `current`.
`current` | `number \| undefined` |  | Index of the current item: earlier items read as completed, this one as active. Not a v-model; Timeline never changes it. `completed`/`active` override it when given.
`ui` | `Partial<{ root: UiPartValue; item: UiPartValue; opposite: UiPartValue; marker: UiPartValue; connector: UiPartValue; content: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.

## Slots

Name | Type | Description
--- | --- | ---
`opposite` | `{ item: T; index: number; completed: boolean; active: boolean; }` | Content on the other side of the line from `#item`, such as a date. Without it, Timeline reserves no column.
`marker` | `{ item: T; index: number; completed: boolean; active: boolean; }` | Custom marker content, replacing the default dot.
`item` | `{ item: T; index: number; completed: boolean; active: boolean; isLast: boolean; }` | Content for each item; defaults to the item itself as text.

## Events

_None._

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`stepEls` | `HTMLElement[] \| null` | Item (`<li>`) elements, in order.
`markerEls` | `HTMLElement[] \| null` | Marker elements, in order.
`connectorEls` | `HTMLElement[] \| null` | Connector elements, one fewer than items (the last item has none).

## Motion

`motion` takes `TimelineMotion` (exported from `'vael-ui'`); `false` turns it off. Timeline's steps: values or hooks for `item` and its parts (`connector` is missing on the last step, `previousConnector` on the first, `opposite` without the slot), `stagger` and `leaving`.

- Parts: `item`, `marker`, `connector`, `previousConnector`, `content`, `opposite`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `stagger`, `leaving`, `appear`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

