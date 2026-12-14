# Button

A clickable action with variants, sizes, loading states, and icon slots built in. `v-model:pressed` makes it a toggle.

```ts
import { Button } from 'vael-ui' // or 'vael-ui/vapor'
```

**Color a Button with its variables, not `background`/`border`.** Since 0.5.0 the box is painted by a `::before` layer (contents sit in `.ui-button-inner`), so a `background` or `border` set on the button itself is hidden under it. Set `--ui-button-bg` and `--ui-button-border` instead; text color is plain `color`. Change the look on hover by setting the variable again under `:hover`. The layer draws a 1px `--ui-button-border` border, so a dashed or thicker one goes there too (`border-style`, `border-width` on `::before`):

```css
.publish {
  --ui-button-bg: #16a34a;
  --ui-button-border: #166534;
  color: white;
}
.publish:hover { --ui-button-bg: #15803d; }
.publish::before { border-style: dashed; }
```

**A label-only Button has no content box.** Since 0.6.0 its `label` sits straight in `inner`. The loader and the `content` box mount only with a `#leading` or `#trailing` slot, a `loading` prop (`false` counts) or a `ui.content` value, so CSS aimed at `.ui-button-content` styles nothing on a plain button. Style the text with `ui.label`, or set `ui.content` to get the box back.

**Toggles.** `v-model:pressed` makes one Button a toggle (a row of them is a `ButtonGroup` with a `v-model`). A `ghost`, `outline` or `secondary` toggle already looks pressed when it's on. For your own on-state look, bind a class from the same value (`:class="{ starred }"`); to style every toggle at once, target `[aria-pressed='true']`, which Button sets for you. Don't add `:aria-pressed` or a click handler yourself.

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<span>` `.ui-button-badge-wrapper`: root, takes a plain scoped class, gets your `class`, only when `$slots.badge || badgePlacement !== undefined`
  - `root` `<button>`: gets your `class`
    - `inner` `<span>`
      - (no `ui` key) `<span>` `.ui-button-loader`: #loader
      - `content` `<span>`
        - `leading` `<span>`: #leading
        - `label` `<span>`: #default
      - `trailing` `<span>`: #trailing
  - `badge` `<span>`: #badge

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-button-press-scale` | several, by variant or state | `--ui-button-press-scale` sets how far a press shrinks the button, less on a `block` one so a wide button moves only a few pixels.
`--ui-button-border` | several, by variant or state |
`--ui-button-bg` | several, by variant or state |
`--ui-button-px` | several, by size | `--ui-button-px` sets the padding on a label's side; an icon's side gets 2px less, as its glyph's own inset reads as space.

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`loading` | `boolean \| "auto" \| undefined` | `false` | `true` and `false` set the loading state directly. With `'auto'`, the button stays loading until every overlapping promise your `@click` handler returns settles.
`disabled` | `boolean \| undefined` | `false` | Disables the button and blocks interaction.
`variant` | `'text' \| 'primary' \| 'link' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger' \| undefined` | `'primary'` | Visual style of the button.
`size` | `'sm' \| 'md' \| 'lg' \| undefined` | `'md'` | Button size.
`loader` | `'overlay' \| 'inline' \| undefined` | `'overlay'` | `'overlay'` centers the loader over the fading content; `'inline'` slides a spinner in at the start.
`loaderType` | `LoaderSource \| undefined` | `'ring'` | The loading animation: a built-in name, or your own component. Unset, it follows the nearest ConfigProvider's `loaderType`.
`icon` | `boolean \| undefined` | `false` | Renders a square icon-only button; pair it with an `aria-label`.
`pill` | `boolean \| undefined` | `false` | Gives the button a fully rounded pill shape.
`block` | `boolean \| undefined` | `false` | Stretches the button to its container's full inline size.
`type` | `"submit" \| "reset" \| "button" \| undefined` | `'button'` | Native `type` attribute; applied only when `as` is `'button'`.
`as` | `string \| Component \| undefined` | `'button'` | Root tag or component, such as `as="a"` or your router's link component for a link styled as a button.
`badgePlacement` | `"top-start" \| "top-end" \| "bottom-start" \| "bottom-end" \| undefined` | `'top-end'` | Where the `#badge` slot sits. Setting it reserves the wrapper up front, so a `v-if`'d `#badge` keeps a stable DOM position.
`value` | `string \| number \| undefined` |  | In a `ButtonGroup` with a `v-model`, what this button turns on and off. Still the native `value` attribute, for a submit button in a form. Style the on state with `[aria-pressed='true']`, or Tailwind's `aria-pressed:`.
`hold` | `number \| boolean \| undefined` | `false` | Acts only after a press and hold, for a destructive action: a fill sweeps across while you hold, and `@click` fires when it completes. Letting go early cancels. `true` holds for 1200ms; a number sets the milliseconds. Space and Enter hold too.
`ui` | `Partial<{ root: UiPartValue; inner: UiPartValue; leading: UiPartValue; trailing: UiPartValue; content: UiPartValue; label: UiPartValue; badge: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`pressed` | `boolean \| undefined` |  | Opt-in standalone toggle: `v-model:pressed` turns it on and off and sets `aria-pressed`. Style the on state with `[aria-pressed='true']`, or Tailwind's `aria-pressed:`.
`motion` | `ButtonMotion \| undefined` |  | Animates its states, like a label that sinks while pressed: `{ states: { active: { label: { scale: '0.94' } } } }`. `false` also turns off the press scale.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ loading: boolean; el: HTMLElement \| null; run: <T>(fn: () => T \| Promise<T>) => Promise<T>; holdProgress: number; }` | Button label; receives the loading state, the root element, `run` and, with `hold`, how far the hold has got.
`loader` | `{ loading: boolean; el: HTMLElement \| null; }` | Custom loader visuals; the library still handles placement and the crossfade.
`leading` | `any` | Icon before the label, in an optically aligned `1em` box.
`trailing` | `any` | Icon after the label, in an optically aligned `1em` box.
`badge` | `any` | Badge content, placed in a wrapper the library positions.

## Events

Name | Type | Description
--- | --- | ---
`update:pressed` | `[pressed: boolean]` | Fires when `pressed` changes (`v-model:pressed`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element (the button itself, even when a badge wrapper is rendered).
`loading` | `boolean` | Whether the button is loading, from the `loading` prop or `'auto'` tracking.
`run` | `<T>(fn: () => T \| Promise<T>) => Promise<T>` | Runs `fn` with the loading state shown until it settles.
`holding` | `boolean` | Whether a `hold` press is in progress.
`holdProgress` | `number` | With `hold`: 0 at rest, rising to 1 as the hold completes.

## Motion

`motion` takes `ButtonMotion` (exported from `'vael-ui'`); `false` turns it off. `active` is pressed (pointer, Space or Enter); `hover` responds to a mouse only.

- Parts: `root`, `leading`, `trailing`, `content`, `label`, `badge`
- States: `active`, `hover`, `focus`, `loading`, `disabled`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

