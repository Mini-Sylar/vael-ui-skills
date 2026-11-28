# Skeleton

A placeholder shape that mimics real content while it is still loading.

```ts
import { Skeleton } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - (no `ui` key) `<div>` `.ui-skeleton-group-content`: #default
  - (no `ui` key) `<div>` `.ui-skeleton-bones`
    - `bone` `<span>`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`variant` | `"circle" \| "rect" \| "text" \| undefined` | `'text'` | `'text'`: a `1em`-tall rounded line. `'circle'`: round, with `aspect-ratio: 1`. `'rect'`: `--ui-radius` corners; content or `ui.root` sets its size.
`loading` | `boolean \| undefined` |  | Wraps your content and draws it as bones of itself while `true`: each line of text a bar, images, icons, avatars, buttons and fields blocks of their own shape, the rest (a card's border and background) as it is. `false` brings the content in. Unset, it's one shape (`variant`), as before.
`animated` | `boolean \| undefined` | `true` | Shows the shimmer animation.
`motion` | `SkeletonMotion \| undefined` |  | How it moves: its appearance (`{ initial: { root: { opacity: 0 } } }`). `false` turns its appearance and the pulse off.
`ui` | `Partial<{ root: UiPartValue; bone: UiPartValue; }> \| undefined` |  | Class and style overrides for each part. `bone` is each shape drawn while `loading`.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ loading: boolean; }` | With `loading`, your content; render it with placeholder data while `loading` is `true`. Without it, placeholder content that sizes the skeleton, rendered hidden.

## Events

_None._

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `SkeletonMotion` (exported from `'vael-ui'`); `false` turns it off. Skeleton: its appearance; `false` holds the pulse still.

- Parts: `root`
- Keys: `spring`, `duration`, `easing`, `initial`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

