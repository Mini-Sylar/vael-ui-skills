# SpeedDial

A floating action button that fans out into secondary actions on demand.

```ts
import { SpeedDial } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `action` `<Button>`: #item
  - `trigger` `<Button>`
    - into its `#default`
      - `icon` `<span>`: #icon

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-speed-dial-home` | `calc(var(--ui-speed-dial-x, 0px) * -1) calc(var(--ui-speed-dial-y, 0px) * -1)` | `--ui-speed-dial-home` moves an action from its spot onto the trigger: read it, don't set it.

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly T[]` |  | Actions to fan out, one icon button each.
`direction` | `'right' \| 'left' \| 'up' \| 'down' \| 'up-left' \| 'up-right' \| 'down-left' \| 'down-right' \| 'quarter-circle' \| undefined` | `'up'` | Which way the actions fan out from the trigger, on screen: `'left'` is left on a right-to-left page too. A corner (`'up-left'`, `'up-right'`, `'down-left'`, `'down-right'`) lays them on a quarter circle of `radius`, from straight up or down round to that side. `'quarter-circle'` is `'up-left'`. Against an edge of the screen or of a box that clips it, where the actions wouldn't fit, the dial opens the other way.
`openOn` | `'hover' \| 'click' \| undefined` | `'click'` | What opens the dial. `'hover'` only responds to hover-capable pointers; click always works too.
`disabled` | `boolean \| undefined` | `false` | Disables the trigger and blocks interaction.
`closeOnSelect` | `boolean \| undefined` | `true` | Closes the dial when you select an action; `false` keeps it open.
`ariaLabel` | `string \| undefined` | `'Actions'` | Accessible name for both the trigger button and the action `role="menu"`.
`radius` | `number \| undefined` | `96` | Arc radius in pixels, for a corner `direction`.
`motion` | `SpeedDialMotion \| undefined` | `true` | How the actions fan out and back, and the icon turns. `false` shows them and turns the icon at once. An object animates the actions your way (values for `action`, `stagger`, or `enter` / `leave` hooks for your own library) and the other parts by state: `{ states: { open: { icon: { rotate: 135 } }, hover: { trigger: { scale: '1.06' } } } }`. On a corner, `translate: 'var(--ui-speed-dial-home)'` puts an action on the trigger: in `initial` it flies out from there, in `exit` it flies back in.
`ui` | `Partial<{ root: UiPartValue; trigger: UiPartValue; action: UiPartValue; icon: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`open` | `boolean \| undefined` | `false` | Whether the actions are shown.

## Slots

Name | Type | Description
--- | --- | ---
`icon` | `{ open: boolean; }` | Replaces the trigger's plus icon.
`item` | `{ item: T; index: number; }` | Custom content for each action button. Unset, the button shows the item's `icon`.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[item: T]` | Fires when you click an action.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`listEl` | `HTMLElement \| null` | Action list element (`role="menu"`).
`iconEl` | `HTMLElement \| null` | Trigger icon wrapper. Turns 45deg while open, unless a state of yours moves it.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its parts by name (`root`, `trigger`, `icon`), for your own animation.
`open` | `() => void` | Shows the actions. No-op while `disabled`.
`close` | `() => void` | Hides the actions.
`toggle` | `() => void` | Shows or hides the actions. No-op while `disabled`.

## Motion

`motion` takes `SpeedDialMotion` (exported from `'vael-ui'`); `false` turns it off. SpeedDial's `motion`: values or hooks for each `action` as it comes and goes (`stagger`, `leaving`), and its parts' states (`open`, and the trigger's `hover`, `active`, `focus`).

- Parts: `root`, `trigger`, `icon`, `action`
- States: `open`, `hover`, `active`, `focus`, `disabled`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `exit`, `enter`, `leave`, `stagger`, `leaving`, `appear`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

