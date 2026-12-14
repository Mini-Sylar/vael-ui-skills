# Dial

A circular drag control for picking a numeric value, like a volume knob.

```ts
import { Dial } from 'vael-ui' // or 'vael-ui/vapor'
```

## Notes

`aria-label`, `aria-labelledby` and `aria-describedby` go on the focusable `role="slider"` dial, not the wrapper; a surrounding `Field` label works too.

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `dial` `<div>`
    - (no `ui` key) `<svg>` `.ui-dial-arc`
      - `track` `<circle>`
      - `fill` `<circle>`
    - (no `ui` key) `<svg>` `.ui-dial-ticks-svg`
      - `ticks` `<g>`
    - `face` `<span>`
  - (no `ui` key) `<input type="hidden">`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`min` | `number \| undefined` |  | Lowest allowed value. Omit for no lower bound.
`max` | `number \| undefined` |  | Highest allowed value. Omit for no upper bound; the progress ring shows only when both are set.
`step` | `number \| undefined` | `1` | Value change per arrow key or per `degreesPerStep` of rotation. Page Up/Down move ten steps.
`degreesPerStep` | `number \| undefined` |  | Degrees of pointer rotation per `step` of value change. Unset, uses 15.
`showValue` | `boolean \| undefined` | `true` | Shows the current value in the center of the dial.
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Control size.
`disabled` | `boolean \| undefined` | `false` | Disables the dial and blocks interaction.
`invalid` | `boolean \| undefined` | `false` | Shows the invalid state. A surrounding `Field` in error sets it too.
`name` | `string \| undefined` |  | Native `name` for form submission, via a hidden input.
`valueText` | `((value: number) => string) \| undefined` |  | Drives `aria-valuetext`, e.g. `(v) => \`${v} dB\`` for a gain dial.
`ui` | `Partial<{ root: UiPartValue; dial: UiPartValue; track: UiPartValue; fill: UiPartValue; ticks: UiPartValue; face: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`motion` | `DialMotion \| undefined` |  | How it moves: its appearance (`{ initial: { root: { opacity: 0, scale: 0.9 } } }`) and its states, like `active` while you turn it (`{ states: { active: { face: { scale: '0.97' } } } }`). `false` turns its own animation off.
`modelValue` | `number \| undefined` | `0` | Current value.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.

## Slots

_None._

## Events

Name | Type | Description
--- | --- | ---
`update:modelValue` | `[value: number]` | Fires when `modelValue` changes (`v-model`).
`change` | `[value: number]` | Fires with the final value when you release the dial or press a key, like a native range input's `change`. `v-model` updates on every move.

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`dialEl` | `HTMLElement \| null` | Focusable dial element (`role="slider"`).
`ticksEl` | `SVGGElement \| null` | SVG group holding the tick marks.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `DialMotion` (exported from `'vael-ui'`); `false` turns it off. Dial: its appearance, states and the fill's timing.

- Parts: `root`, `track`, `fill`, `face`, `ticks`
- States: `disabled`, `focus`, `active`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

