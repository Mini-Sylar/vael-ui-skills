# Combobox

A searchable dropdown that also accepts free text, so autocomplete and tagging are one component. Takes the same option groups as Select.

```ts
import { Combobox } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `start` `<span>`: #start
    - (no `ui` key) `<span>` `.ui-combobox-chips`
      - (no `ui` key) `<Chip>`
  - `input` `<input>`
  - (no `ui` key) `<span>` `.ui-input-display`
    - (no `ui` key) `<span>` `.ui-input-display-track`: #display
  - `clear` `<button>`
  - `end` `<span>`: #end
    - `clear` `<button>`
    - `chevron` `<button>`
- `positioner` `<div>`: teleported to `body`, takes a plain scoped class
  - `panel` `<div>`: takes a plain scoped class, gets your `class`
    - `header` `<div>`: takes a plain scoped class, #header
    - `list` `<div>`: takes a plain scoped class
      - `empty` `<div>`: takes a plain scoped class, #empty
      - `group` `<div>` `.ui-select-run`: takes a plain scoped class
        - `groupLabel` `<div>`: takes a plain scoped class, #group-label
        - `option` `<div>`: takes a plain scoped class
    - into its `#item`: #create
      - `createIcon` `<svg>`: takes a plain scoped class
    - `footer` `<div>`: takes a plain scoped class, #footer
- (no `ui` key) `<input type="hidden">`: only when `!multiple`
- (no `ui` key) `<input>` `.ui-required-input`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly (T \| SelectGroupData<T>)[]` |  | Options to choose from. Put `{ label, items }` entries among them to show options under a group label, the same as Select.
`placeholder` | `string \| undefined` |  | Text shown in the input while it's empty.
`multiple` | `boolean \| undefined` | `false` | Lets you select several items. The model becomes an array, the panel stays open on pick, and selections show as removable chips.
`maxLabels` | `number \| undefined` |  | `multiple` only: how many chips show before the rest collapse into a "+N" chip. Unset, all show.
`disabled` | `boolean \| undefined` | `false` | Disables the input and blocks interaction.
`invalid` | `boolean \| undefined` | `false` | Marks the field invalid. ORed with the nearest Field's `error` state.
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Input size.
`variant` | `"outline" \| "ghost" \| "plain" \| undefined` | `'outline'` | `'ghost'` drops the field's border and background, like Input's, for a field inline in a row or toolbar. `'plain'` drops the whole frame, for a field inside your own frame.
`loading` | `boolean \| undefined` | `false` | Shows a spinner in place of an empty list, or below the rows while more load.
`clearable` | `boolean \| undefined` | `false` | Shows a clear button once there's a selection or typed text; clearing empties both.
`virtualize` | `boolean \| SelectVirtualizeConfig \| undefined` |  | `true`/`false` forces virtualization on/off; an object also tunes `itemSize`/`overscan`. Unset, it auto-virtualizes past 100 items.
`name` | `string \| undefined` |  | Renders hidden `<input>`(s) so a plain `<form>` post carries the selection, repeating `name` when `multiple`.
`filter` | `ComboboxFilter<T> \| undefined` | `true` | How typed text filters `items`. `true` matches labels ignoring case and accents; a function matches your way. `false` shows `items` as-is so you can filter them yourself.
`allowCustom` | `boolean \| undefined` | `false` | Lets typed text that isn't an item become the value, after a cancelable `@create`. Add it to `items` yourself if it should become a real option.
`createOption` | `boolean \| undefined` | `true` | `allowCustom` only: appends a `Create "…"` row whenever the typed text isn't already an item's label. Customize it with `#create`.
`commitOnBlur` | `boolean \| undefined` | `false` | `allowCustom` only: leaving the field with uncommitted text commits it (reason `'blur'`). When `false`, the text reverts instead.
`revertOnBlur` | `boolean \| undefined` | `true` | Leaving the field puts back the selected item's label, dropping half-typed text. Set `false` for a search box, so what you typed stays when you click away. Escape still clears it.
`tabBehavior` | `'select' \| 'create' \| undefined` |  | What Tab commits before focus moves on. `'select'`: the highlighted row, once you type or move the highlight with the keyboard. `'create'` (`allowCustom` only): the typed text, or the item it names. Tab always moves focus on; with `multiple`, Enter commits and keeps it, for the next tag.
`openOnFocus` | `boolean \| undefined` |  | Opens the panel on focus, before you type. Unset means on; set `false` to require typing first.
`side` | `'top' \| 'right' \| 'bottom' \| 'left' \| undefined` | `'bottom'` | Which side of the input the panel opens on.
`align` | `'start' \| 'center' \| 'end' \| undefined` | `'start'` | How the panel aligns against the input along that side.
`sideOffset` | `number \| undefined` | `8` | Gap between the input and the panel, in pixels.
`alignOffset` | `number \| undefined` | `0` | Shifts the panel along the alignment axis, in pixels.
`closeOnEsc` | `boolean \| undefined` | `true` | Escape key closes the panel (and reverts uncommitted typing).
`closeOnOutside` | `boolean \| undefined` | `true` | Clicking outside the panel, or tabbing away, closes it.
`closeOnHistoryBack` | `boolean \| undefined` | `false` | A back gesture closes the panel instead of leaving the page. Opening adds a history entry, and any other close removes it.
`beforeClose` | `BeforeClose<PopoverCloseReason> \| undefined` |  | Runs before the panel closes. Return `true` to close it, `false` to keep it open, or a promise of either, like `() => confirmAction(…).result`. The panel stays open while the promise is pending.
`forceMount` | `boolean \| undefined` | `false` | Keeps it mounted while closed, toggled with `v-show`, so its content keeps its state. It opens and closes with its own motion, as without it.
`teleportTo` | `string \| HTMLElement \| undefined` | `'body'` | Teleport target: a CSS selector or element.
`scrollFade` | `boolean \| undefined` | `true` | Masks the panel's top/bottom edge as its content scrolls under it, signaling there's more.
`maxPanelHeight` | `number \| undefined` | `320` | Caps the panel height in pixels; the list scrolls past it. The viewport limits it too, so pass `Infinity` to fill the available space.
`panelWidth` | `PanelWidth \| undefined` | `'trigger'` | The panel's width. `'trigger'` matches the field (at least 12rem); a width in px or any CSS length (`'20rem'`) sets it.
`motion` | `ComboboxMotion \| undefined` | `true` | How it moves. `false` skips all of it: the panel opening, the list easing to its new height as you search, the clear button and the chips. An object moves the panel your way, like Popover's: values for the `panel` part, `{ spring }`, or `enter` / `leave` hooks. `chips` does the same for the chips (`{ chips: { initial: { chip: { opacity: 0, y: 4 } } } }`).
`ui` | `Partial<{ root: UiPartValue; input: UiPartValue; positioner: UiPartValue; panel: UiPartValue; header: UiPartValue; list: UiPartValue; option: UiPartValue; group: UiPartValue; groupLabel: UiPartValue; empty: UiPartValue; footer: UiPartValue; clear: UiPartValue; chevron: UiPartValue; createIcon: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`modelValue` | `string \| number \| (string \| number)[] \| null \| undefined` | `null` | Selected value, or an array of values when `multiple`.
`query` | `string \| undefined` | `''` | Input text. Holds the selected label in single mode; clears after each pick when `multiple`.
`open` | `boolean \| undefined` | `false` | Whether the panel is open.
`inputmode` | `"search" \| "none" \| "text" \| "tel" \| "url" \| "email" \| "numeric" \| "decimal" \| undefined` |  | Hints at the type of data that might be entered by the user while editing the element or its contents

## Slots

Name | Type | Description
--- | --- | ---
`start` | `any` | Content at the start of the field, such as an icon. It comes before any chips, so it stays put as they come and go.
`end` | `any` | Content before the built-in clear button and chevron, inside Input's `#end`.
`display` | `{ value: string; placeholder: string; focused: boolean; }` | Draws the typed text yourself over the field's own text, as Input's `#display`. With `multiple`, it covers the query after the chips; the chips stay as they are.
`header` | `{ count: number; total: number; }` | Content above the listbox, inside the popover panel. `count` and `total` support a result-count readout.
`item` | `{ item: T; index: number; active: boolean; selected: boolean; query: string; group?: SelectGroupSlotData<T> \| undefined; }` | Custom row content for each option. `query` is the trimmed typed text, for highlighting the match.
`group-label` | `{ group: SelectGroupSlotData<T>; items: T[]; }` | Custom content for a group's label. `group` is the object you passed, with your own fields; `items` are its options still showing. Screen readers read this content as the group's name.
`create` | `{ query: string; active: boolean; }` | Content of the `allowCustom` Create row.
`empty` | `any` | Replaces the text shown when no items match.
`footer` | `any` | Content below the listbox, inside the popover panel.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[item: T]` | Fires when you pick an item, including a pick that deselects it in `multiple` mode.
`update:modelValue` | `[value: string \| number \| (string \| number)[] \| null]` | Fires when `modelValue` changes (`v-model`).
`open-change` | `[value: boolean, details: PopoverOpenChangeDetails]` | Fires before the panel closes; `details.cancel()` keeps it open.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).
`change` | `[value: string \| number \| (string \| number)[] \| null]` | Fires when you change the value, including custom values, chip removal and clear.
`reach-end` | `[]` | Fires when the list's last rows render, for loading more. Re-arms when the item count changes.
`update:query` | `[value: string]` | Fires when `query` changes (`v-model:query`).
`create` | `[query: string, details: ComboboxCreateDetails]` | Fires before the typed text commits as a custom value. Call `details.cancel()` to veto it, for validation or an async create that sets the model itself.

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element (the input's frame).
`inputEl` | `HTMLInputElement \| null` | Native `<input>` element.
`panelEl` | `HTMLElement \| null` | Panel element (null while closed).
`positionerEl` | `HTMLElement \| null` | Positioning wrapper around the panel (null while closed).
`listEl` | `HTMLElement \| null` | Scrollable listbox element (null while closed).
`highlightEl` | `HTMLElement \| null` | The hover and keyboard highlight, sliding between options (null while closed). With `motion: false` it moves at once, for your own animation.
`placement` | `Placement` | Resolved placement after flipping, e.g. `'bottom-start'`.
`positionerStyle` | `Record<string, string>` | Inline positioning styles applied to the positioner.
`isClosing` | `boolean` | True while a `beforeClose` close is pending.
`open` | `() => void` | Opens the panel (no-op while disabled).
`close` | `() => void` | Closes the panel, running `@open-change` and `beforeClose` first.
`cancelClose` | `() => void` | Cancels a close pending in `beforeClose` and keeps the panel open.
`activeIndex` | `number` | Index of the highlighted row in the list (-1 for none).
`scrollToIndex` | `(index: number, align?: ScrollAlign \| undefined) => void` | Scrolls the list to the row at `index`.

## Motion

`motion` takes `ComboboxMotion` (exported from `'vael-ui'`); `false` turns it off. Combobox's panel: values or hooks for its parts, like Popover's. `chips` moves the chips.

- Parts: `positioner`, `panel`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `targets`, `morph`, `exitOrder`, `resize`, `onAfterEnter`, `onAfterLeave`
- `chips` (`ChipsMotion`): A select's chips (`multiple`): values or hooks for `chip`, and the list's `stagger` and `leaving`.

See the [Motion guide](../guides/motion.md) for what each key does.

