# ColorPicker
## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - (no `ui` key) `<span>` `.ui-color-picker-inline`
    - `preset` `<button>`: #preset
  - (no `ui` key) `<Popover>`
    - into its `#trigger`: #trigger
      - `swatch` `<button>`
    - into its `#default`: #default
      - (no `ui` key) `<Slider>`
      - (no `ui` key) `<div>` `.ui-color-picker-row`
        - (no `ui` key) `<Input>`
      - `presets` `<div>`: takes a plain scoped class
        - `preset` `<button>`: takes a plain scoped class, #preset
  - (no `ui` key) `<input type="hidden">`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`presets` | `string[] \| undefined` |  | Colors offered as swatches, as `#rrggbb`.
`presetsPlacement` | `"inline" \| "panel" \| undefined` | `'panel'` | Where the presets show: in the panel, or inline beside the swatch, which then opens the panel for any other color.
`showEyeDropper` | `boolean \| undefined` | `true` | Shows the eyedropper button in browsers that have one.
`label` | `string \| undefined` | `'Color'` | Accessible label for the swatch and the panel. Translated as `colorPicker.label`.
`name` | `string \| undefined` |  | Native `name`, so a plain `<form>` submits the hex.
`disabled` | `boolean \| undefined` | `false` | Disables the swatch.
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Swatch size.
`teleportTo` | `string \| HTMLElement \| undefined` | `'body'` | Where the panel is teleported to.
`motion` | `ColorPickerMotion \| undefined` | `true` | How it moves: the swatch's appearance (`{ initial: { swatch: { opacity: 0 } } }`) and states (`{ states: { disabled: { swatch: { opacity: 0.5 } } } }`), and the panel's like Popover's (`{ initial: { panel: { opacity: 0, y: -4 } } }`). `false` skips the built-in transitions; use the exposed elements for your own.
`ui` | `Partial<{ root: UiPartValue; swatch: UiPartValue; panel: UiPartValue; value: UiPartValue; presets: UiPartValue; preset: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`modelValue` | `string \| undefined` | `'#000000'` | The color as `#rrggbb`.
`open` | `boolean \| undefined` | `false` | Whether the picker panel is open.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.

## Slots

Name | Type | Description
--- | --- | ---
`trigger` | `{ color: string; open: boolean; }` | Replaces the swatch; a click on it opens the panel.
`preset` | `{ color: string; selected: boolean; }` | Content inside each preset swatch, such as a check on the selected one.
`default` | `{ color: string; pick: (color: string) => void; }` | Extra panel content under the presets: recent colors, a note, your own controls.

## Events

Name | Type | Description
--- | --- | ---
`update:modelValue` | `[value: string]` | Fires when `modelValue` changes (`v-model`).
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`swatchEl` | `HTMLButtonElement \| null` | The default swatch button; `null` with a `#trigger` slot.
`panelEl` | `HTMLElement \| null` | The open panel; `null` while closed.
`areaEl` | `HTMLElement \| null` | The saturation and brightness plane; `null` while closed.
`thumbEl` | `HTMLElement \| null` | The plane's thumb; `null` while closed.
`parts` | `{ positioner: HTMLElement \| null; panel: HTMLElement \| null; }` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `ColorPickerMotion` (exported from `'vael-ui'`); `false` turns it off. ColorPicker: the swatch's appearance and states, and the panel like Popover's.

- Parts: `swatch`, `positioner`, `panel`
- States: `disabled`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `exit`, `enter`, `leave`, `targets`, `morph`, `exitOrder`, `resize`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

