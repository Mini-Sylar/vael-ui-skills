# MenuList

The same row rendering as Menu, but always in-flow, built for a permanent sidebar nav.

```ts
import { MenuList } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<nav>`: root, takes a plain scoped class, gets your `class`
  - `indicator` `<div>`
  - `separator` `<div>`
  - `item` `<button>` (its `as`): #item
    - `icon` `<span>`
    - (no `ui` key) `<span>` `.ui-menu-list-item-label`: #label

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-menu-list-current-bg` | `color-mix(in oklch, var(--ui-primary) 7%, var(--ui-surface))` | Set `--ui-menu-list-current-bg` and `--ui-menu-list-current-color` on `root` to recolour it and the current row's text.
`--ui-menu-list-current-color` | `var(--ui-primary)` | Set `--ui-menu-list-current-bg` and `--ui-menu-list-current-color` on `root` to recolour it and the current row's text.
`--ui-menu-list-icon-size` | `1em` |

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly MenuEntry<T>[] \| undefined` |  | Data-driven rows, in the same shape as Menu's `items`, so a MenuList and a Menu can share one array.
`active` | `string \| number \| null \| undefined` |  | `value` of the current page; the matching row gets `aria-current="page"`.
`as` | `string \| undefined` | `'nav'` | Root tag. A `<nav>` landmark by default: give it an `aria-label` when the page has more than one, and set `'div'` when the list already sits inside your own `<nav>`.
`ui` | `Partial<{ root: UiPartValue; item: UiPartValue; separator: UiPartValue; icon: UiPartValue; indicator: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`motion` | `MenuListMotion \| undefined` |  | How it moves: its appearance, row by row (`{ initial: { item: { opacity: 0, x: -4 } }, stagger: 0.03 }`), over `root`, `item` and the current page's `indicator`. `spring` retimes the indicator; `move` hands its moves to your own animation. `false` turns its own animation off.
`indicatorGroup` | `string \| false \| undefined` | `'menu-list'` | Lists with the same name share one highlight: hover and the current page glide from one list into the next. By default MenuLists share one with each other; give Trees the same name to join a sidebar's lists, or `false` to keep the highlight in this list.

## Slots

Name | Type | Description
--- | --- | ---
`item` | `{ item: T; isGroup: boolean; }` | Override one row's content while keeping its behavior. `isGroup` marks an inert group label (an entry with `items`, whose children render beneath it).
`label` | `{ item: T; isGroup: boolean; }` | Override a row's text only; its icon and shortcut stay.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[item: T]` | Fires on click, or Enter/Space on a focused row.

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`indicatorEl` | `HTMLElement \| null` | The current page's indicator, sliding between rows (null when no row is the current page).
`highlightEl` | `HTMLElement \| null` | The hover and keyboard highlight, sliding between rows. Under a ConfigProvider with `motion: false` it moves at once, for your own animation.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `MenuListMotion` (exported from `'vael-ui'`); `false` turns it off. MenuList: its appearance, and how the current-page indicator moves.

- Parts: `root`, `item`, `indicator`
- Keys: `spring`, `duration`, `easing`, `initial`, `move`, `replay`, `appear`, `onAfterEnter`, `stagger`

See the [Motion guide](../guides/motion.md) for what each key does.

