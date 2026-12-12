# ContextMenu

A menu that opens at the pointer on right-click, replacing the native browser menu.

```ts
import { ContextMenu } from 'vael-ui' // or 'vael-ui/vapor'
```

## Notes

Keyboard users open the menu with Shift+F10 or the Menu key, which fire `contextmenu` on the focused element. Make the wrapped target focusable (`tabindex="0"`) and give it an accessible name.

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- (no `ui` key) `<span>` `.ui-context-menu-trigger`: root, takes a plain scoped class, #default
- (no `ui` key) `<Menu>`: gets your `class`, #header, #item, #label, #group-label, #footer

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly MenuEntry<T>[] \| undefined` |  | Data-driven rows, in the same shape as Menu's `items`.
`disabled` | `boolean \| undefined` | `false` | Disables both the right-click and long-press triggers.
`longPress` | `boolean \| undefined` | `true` | Adds a touch long-press trigger alongside the native `contextmenu` event.
`longPressDelay` | `number \| undefined` | `500` | How long you hold a touch press, in ms, before the menu opens.
`side` | `'top' \| 'right' \| 'bottom' \| 'left' \| undefined` | `'bottom'` | Which side of the cursor point the panel opens on.
`align` | `'start' \| 'center' \| 'end' \| undefined` | `'start'` | How the panel aligns against the cursor point along that side.
`sideOffset` | `number \| undefined` | `2` | Gap between the cursor point and the panel, in pixels.
`alignOffset` | `number \| undefined` | `0` | Shifts the panel along the alignment axis, in pixels.
`closeOnEsc` | `boolean \| undefined` | `true` | Escape key closes the panel.
`closeOnOutside` | `boolean \| undefined` | `true` | Clicking outside the panel closes it.
`beforeClose` | `BeforeClose<PopoverCloseReason> \| undefined` |  | Runs before the menu closes. Return `true` to close it, `false` to keep it open, or a promise of either, like `() => confirmAction(…).result`. The menu stays open while the promise is pending.
`forceMount` | `boolean \| undefined` | `false` | Keeps it mounted while closed, toggled with `v-show`, so its content keeps its state. It opens and closes with its own motion, as without it.
`motion` | `MenuMotion \| undefined` |  | How the menu moves, like Menu's. `false` opens and closes it at once. An object moves it your way: values for the `panel` part, `{ spring }`, or `enter` / `leave` hooks. Unset, it follows the nearest ConfigProvider's style.
`teleportTo` | `string \| HTMLElement \| undefined` | `'body'` | Teleport target: a CSS selector or element.
`scrollFade` | `boolean \| undefined` | `true` | Masks the panel's top/bottom edge as its content scrolls under it, signaling there's more.
`ui` | `Partial<{ positioner: UiPartValue; panel: UiPartValue; header: UiPartValue; footer: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`open` | `boolean \| undefined` | `false` | Whether the menu is open.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ open: boolean; }` | Wrapped content, such as a card, row or image. Right-clicking it, or long-pressing it on touch, opens the menu.
`header` | `any` | Forwarded to Menu's own `#header`.
`item` | `{ item: T; }` | Override one data-driven row's content while keeping its behavior.
`label` | `{ item: T; }` | Override a row's text only; its icon and shortcut stay. Forwarded to Menu's own `#label`.
`group-label` | `{ group: MenuGroup<T>; }` | A group's label content. Forwarded to Menu's own `#group-label`.
`footer` | `any` | Forwarded to Menu's own `#footer`.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[item: T]` | Fires when a data-driven row is activated, including rows in submenus.
`open-change` | `[value: boolean, details: PopoverOpenChangeDetails]` | Fires before the menu closes, with the reason; `details.cancel()` keeps it open.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).

## Exposed

Name | Type | Description
--- | --- | ---
`wrapperEl` | `HTMLElement \| null` | Element wrapping the default slot; listens for right-click and long-press.
`anchorEl` | `HTMLElement \| null` | Zero-size element placed at the open point; the panel anchors to it.
`panelEl` | `HTMLElement \| null` | Panel element (null while closed).
`positionerEl` | `HTMLElement \| null` | Positioning wrapper around the panel (null while closed).
`listEl` | `HTMLElement \| null` | Item list element (null while closed).
`isClosing` | `boolean` | `true` while a `beforeClose` close is pending.
`openAt` | `(x: number, y: number) => Promise<void>` | Opens the menu at a viewport point, for example from a custom "⋮" button instead of a right-click.
`close` | `() => void \| undefined` | Closes the menu, running `@open-change` and `beforeClose` first.
`cancelClose` | `() => void \| undefined` | Cancels a close pending in `beforeClose` and keeps the menu open.

## Motion

`motion` takes `MenuMotion` (exported from `'vael-ui'`); `false` turns it off. Menu's `motion`, and ContextMenu's and SplitButton's: values or hooks for `positioner` and `panel`, and how it opens and closes.

- Parts: `positioner`, `panel`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `targets`, `morph`, `exitOrder`, `resize`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

