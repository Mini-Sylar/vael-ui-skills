# Knob

A rotary control for picking a numeric value within a fixed arc.

```ts
import { Knob } from 'vael-ui' // or 'vael-ui/vapor'
```

## Notes

`aria-label`, `aria-labelledby` and `aria-describedby` go on the focusable `role="slider"` dial, not the wrapper; a surrounding `Field` label works too.

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `dial` `<div>`
    - (no `ui` key) `<svg>` `.ui-knob-arc`
      - `track` `<path>`
      - `fill` `<path>`
    - (no `ui` key) `<span>` `.ui-knob-indicator-pivot`
      - `indicator` `<span>`
  - (no `ui` key) `<input type="hidden">`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`min` | `number \| undefined` | `0` | Lowest allowed value.
`max` | `number \| undefined` | `100` | Highest allowed value.
`step` | `number \| undefined` | `1` | Increment the value snaps to; arrow keys move one step, Page Up/Down ten.
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Control size.
`disabled` | `boolean \| undefined` | `false` | Disables the knob and blocks interaction.
`invalid` | `boolean \| undefined` | `false` | Shows the invalid state. A surrounding `Field` in error sets it too.
`name` | `string \| undefined` |  | Native `name` for form submission, via a hidden input.
`valueText` | `((value: number) => string) \| undefined` |  | Drives `aria-valuetext`, e.g. `(v) => \`${v} dB\`` for a gain knob.
`ui` | `Partial<{ root: UiPartValue; dial: UiPartValue; track: UiPartValue; fill: UiPartValue; indicator: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`motion` | `KnobMotion \| undefined` |  | How it moves: its appearance (`{ initial: { root: { opacity: 0, scale: 0.9 } } }`) and its states, like `active` while you turn it (`{ states: { active: { indicator: { scale: '1.2' } } } }`). `false` turns its own animation off.
`modelValue` | `number \| undefined` | `0` | Current value.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.

## Slots

_None._

## Events

Name | Type | Description
--- | --- | ---
`update:modelValue` | `[value: number]` | Fires when `modelValue` changes (`v-model`).
`change` | `[value: number]` | Fires with the final value when you release the knob or press a key, like a native range input's `change`. `v-model` updates on every move.

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`dialEl` | `HTMLElement \| null` | Focusable dial element (`role="slider"`).
`indicatorEl` | `HTMLElement \| null` | Pointer mark that rotates with the value.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `KnobMotion` (exported from `'vael-ui'`); `false` turns it off. Knob: its appearance, states and the fill's timing.

- Parts: `root`, `track`, `fill`, `indicator`
- States: `disabled`, `focus`, `active`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

