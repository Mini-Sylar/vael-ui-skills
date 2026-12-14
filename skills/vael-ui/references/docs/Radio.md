# Radio

One option in a mutually-exclusive set, always used inside a RadioGroup.

```ts
import { Radio } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<label>`: root, takes a plain scoped class, gets your `class`
  - `frame` `<span>`
    - (no `ui` key) `<input type="radio">` `.ui-radio-input`
    - `control` `<span>`
      - `dot` `<span>`
  - `text` `<span>`
    - `label` `<span>`: #default
    - `description` `<span>`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`value` | `string \| number` |  | Value the parent RadioGroup's model takes when this radio is selected.
`label` | `string \| undefined` |  | Label text; the default slot replaces it.
`disabled` | `boolean \| undefined` |  | Disables this radio. The parent RadioGroup's `disabled` also disables it.
`description` | `string \| undefined` |  | Secondary line under the label.
`motion` | `RadioMotion \| undefined` | `true` | How it moves: its appearance (`{ initial: { control: { opacity: 0, scale: 0.8 } } }`) and its states, like `checked` or `invalid` (`{ states: { checked: { control: { scale: '1.1' } } } }`). `false` turns its own animation off, built-in transitions too; animate the exposed `controlEl`/`dotEl` yourself.
`ui` | `Partial<{ root: UiPartValue; frame: UiPartValue; control: UiPartValue; dot: UiPartValue; text: UiPartValue; label: UiPartValue; description: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ checked: boolean; }` | Label content; replaces the `label` text. Receives `checked`.

## Events

_None._

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`inputEl` | `HTMLInputElement \| null` | Native radio input.
`controlEl` | `HTMLElement \| null` | The circle that fills when selected.
`dotEl` | `HTMLElement \| null` | The dot inside it.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `RadioMotion` (exported from `'vael-ui'`); `false` turns it off. Radio: its appearance and states.

- Parts: `root`, `control`, `label`, `description`
- States: `checked`, `unchecked`, `invalid`, `disabled`, `focus`, `active`, `hover`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

