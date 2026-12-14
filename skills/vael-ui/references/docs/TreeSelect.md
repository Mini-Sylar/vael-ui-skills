# TreeSelect

A dropdown whose panel is a Tree, for picking one or more nodes from a hierarchy.

```ts
import { TreeSelect } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `trigger` `<div>`: root, takes a plain scoped class, gets your `class`
  - `start` `<span>`: #start
  - (no `ui` key) `<div>` `.ui-select-control`
    - `value` `<span>`: #value
  - `end` `<span>`: #end
  - `clear` `<button>`
  - `chevron` `<span>`
- `positioner` `<div>`: teleported to `body`, takes a plain scoped class
  - `panel` `<div>`: takes a plain scoped class, gets your `class`
    - `header` `<div>`: takes a plain scoped class, #header
    - (no `ui` key) `<Tree>`: #node, #label, #empty
    - `footer` `<div>`: takes a plain scoped class, #footer
- (no `ui` key) `<input type="hidden">`: only when `selectionMode === 'single'`
- (no `ui` key) `<input>` `.ui-required-input`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`items` | `readonly T[]` |  | Tree data: nodes with `value`, `label` and optional `children`.
`placeholder` | `string \| undefined` |  | Text shown in the trigger while nothing is selected.
`selectionMode` | `'multiple' \| 'checkbox' \| 'single' \| undefined` | `'single'` | `'single'`: a click replaces the selection and closes the panel. `'multiple'`: a click toggles that node only. `'checkbox'`: checkboxes with cascading parent/child toggles.
`selectableFolders` | `boolean \| undefined` | `true` | `false` makes folders unselectable, so only leaves can become the value. No effect in `'checkbox'` mode, which puts only leaves in the model.
`disabled` | `boolean \| undefined` | `false` | Disables the trigger and blocks interaction.
`clearable` | `boolean \| undefined` | `false` | Shows a clear button once something is selected.
`invalid` | `boolean \| undefined` | `false` | Marks the field invalid. ORed with the nearest Field's `error` state.
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Trigger size.
`variant` | `"outline" \| "ghost" \| undefined` | `'outline'` | `'ghost'` drops the trigger's border and background, for a select inline in a row or toolbar; the chevron stays (hide it with `ui.chevron`).
`filterable` | `boolean \| undefined` | `true` | Shows the built-in label search box atop the panel, auto-expanding ancestors of any match. `false` removes it entirely.
`filterPlaceholder` | `string \| undefined` | `'Search…'` | Placeholder and accessible name of the search box. Translated as `treeSelect.search`.
`emptyText` | `string \| undefined` | `'No results found'` | Text shown when no nodes match the search or `items` is empty. Translated as `treeSelect.empty`.
`expandOnRowClick` | `boolean \| undefined` | `false` | Clicking a folder row also toggles its expansion, not only the chevron. The click still selects the row unless `selectableFolders` is `false`.
`stickyScroll` | `boolean \| undefined` | `false` | Pins each expanded ancestor's row to the top of the panel while its children scroll past, VS Code-style. Nested rows keep their folder context in view.
`scrollFade` | `boolean \| undefined` | `true` | Fades the panel's top and bottom edges while there are more rows past them. With `stickyScroll`, only the bottom fades, so pinned rows stay solid.
`name` | `string \| undefined` |  | Renders hidden `<input>`(s) so a plain `<form>` post carries the selection, repeating `name` outside `'single'` mode.
`side` | `'top' \| 'right' \| 'bottom' \| 'left' \| undefined` | `'bottom'` | Which side of the trigger the panel opens on.
`align` | `'start' \| 'center' \| 'end' \| undefined` | `'start'` | How the panel aligns against the trigger along that side.
`sideOffset` | `number \| undefined` | `8` | Gap between the trigger and the panel, in pixels.
`alignOffset` | `number \| undefined` | `0` | Shifts the panel along the alignment axis, in pixels.
`closeOnEsc` | `boolean \| undefined` | `true` | Escape key closes the panel.
`closeOnOutside` | `boolean \| undefined` | `true` | Clicking outside the panel closes it.
`closeOnHistoryBack` | `boolean \| undefined` | `false` | A back gesture closes the panel instead of leaving the page. Opening adds a history entry, and any other close removes it.
`beforeClose` | `BeforeClose<PopoverCloseReason> \| undefined` |  | Runs before the panel closes. Return `true` to close it, `false` to keep it open, or a promise of either, like `() => confirmAction(…).result`. The panel stays open while the promise is pending.
`forceMount` | `boolean \| undefined` | `false` | Keeps it mounted while closed, toggled with `v-show`, so its content keeps its state. It opens and closes with its own motion, as without it.
`teleportTo` | `string \| HTMLElement \| undefined` | `'body'` | Teleport target: a CSS selector or element.
`maxPanelHeight` | `number \| undefined` | `320` | Caps the panel height in pixels; the tree scrolls past it. The viewport limits it too, so pass `Infinity` to fill the available space.
`panelWidth` | `PanelWidth \| undefined` | `'trigger'` | The panel's width. `'trigger'` matches the field (at least 18rem, room for nested rows); a width in px or any CSS length (`'20rem'`) sets it.
`motion` | `TreeSelectMotion \| undefined` | `true` | `false` skips all built-in motion: the panel opening, rows, the chevron, the list easing to a new height, and the clear button. An object moves the panel your way, like Popover's: values for the `panel` part, `{ spring }`, or `enter` / `leave` hooks for your own library.
`ui` | `Partial<{ trigger: UiPartValue; value: UiPartValue; positioner: UiPartValue; panel: UiPartValue; header: UiPartValue; filter: UiPartValue; list: UiPartValue; node: UiPartValue; empty: UiPartValue; footer: UiPartValue; start: UiPartValue; end: UiPartValue; clear: UiPartValue; chevron: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`modelValue` | `string \| number \| (string \| number)[] \| null \| undefined` | `null` | Selected value, or an array of values outside `'single'` mode.
`open` | `boolean \| undefined` | `false` | Whether the panel is open.
`query` | `string \| undefined` | `''` | Search box text.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.
`node` | `T \| T[] \| null \| undefined` | `null` | Selected node object(s), shaped like the model. It mirrors the model, so writes to it don't stick.

## Slots

Name | Type | Description
--- | --- | ---
`start` | `any` | Content at the start of the trigger, such as an icon, before the value.
`end` | `any` | Content before the built-in clear button and chevron.
`value` | `{ selected: T[]; }` | Custom trigger content for the selected nodes.
`header` | `any` | Content above the filter input (when `filterable` is on) or the tree.
`node` | `{ node: T; depth: number; expanded: boolean; checked: boolean; indeterminate: boolean; disabled: boolean; toggleExpand: () => void; toggleSelect: () => void; findNode: (value: string \| number) => T \| undefined; findParent: (value: string \| number) => T \| null; removeNode: (value: string \| number) => boolean; }` | Custom row content for each node; the built-in row wrapper and behavior stay in place.
`label` | `{ node: T; depth: number; expanded: boolean; checked: boolean; }` | Replaces a row's text only; its chevron, checkbox, indent and check mark stay.
`empty` | `any` | Replaces `emptyText`.
`footer` | `any` | Content below the tree.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[node: T]` | Fires when you pick or toggle a node.
`update:modelValue` | `[value: string \| number \| (string \| number)[] \| null]` | Fires when `modelValue` changes (`v-model`).
`open-change` | `[value: boolean, details: PopoverOpenChangeDetails]` | Fires before the panel closes; `details.cancel()` keeps it open.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).
`change` | `[value: string \| number \| (string \| number)[] \| null]` | Fires when you change the selection, including clear.
`update:query` | `[value: string]` | Fires when `query` changes (`v-model:query`).
`expand-change` | `[value: string \| number, expanded: boolean]` | Fires when a node expands or collapses, except during filter-driven auto-expansion.
`update:node` | `[value: T \| T[] \| null]` | Fires when `node` changes (`v-model:node`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element: the trigger frame.
`triggerEl` | `HTMLElement \| null` | Trigger element: the frame around the combobox and its clear button. Focusing it focuses the combobox.
`panelEl` | `HTMLElement \| null` | Panel element (null while closed).
`positionerEl` | `HTMLElement \| null` | Positioning wrapper around the panel (null while closed).
`listEl` | `HTMLElement \| null` | The tree's `role="tree"` element (null while closed).
`placement` | `Placement` | Resolved placement after flipping, e.g. `'bottom-start'`.
`positionerStyle` | `Record<string, string>` | Inline positioning styles applied to the positioner.
`isClosing` | `boolean` | True while a `beforeClose` close is pending.
`open` | `() => void` | Opens the panel (no-op while disabled).
`close` | `() => void` | Closes the panel, running `@open-change` and `beforeClose` first.
`cancelClose` | `() => void` | Cancels a close pending in `beforeClose` and keeps the panel open.
`expandAll` | `() => void \| undefined` | Expands every folder. No-op while the panel is closed.
`collapseAll` | `() => void \| undefined` | Collapses every folder. No-op while the panel is closed.
`expandNode` | `(value: string \| number) => void \| undefined` | Expands the node with this value. No-op while the panel is closed.
`collapseNode` | `(value: string \| number) => void \| undefined` | Collapses the node with this value. No-op while the panel is closed.
`findNode` | `(value: string \| number) => TreeNode \| undefined` | Finds the node with this value in `items` (`undefined` while closed).
`findParent` | `(value: string \| number) => TreeNode \| null` | Finds the parent of the node with this value (null for a root node or while closed).
`removeNode` | `(value: string \| number) => boolean` | Removes the node with this value from `items` in place; returns whether it was found.

## Motion

`motion` takes `TreeSelectMotion` (exported from `'vael-ui'`); `false` turns it off. TreeSelect's panel: values or hooks for its parts, like Popover's.

- Parts: `positioner`, `panel`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `targets`, `morph`, `exitOrder`, `resize`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

