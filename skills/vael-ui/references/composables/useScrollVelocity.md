# useScrollVelocity

How fast the page, or a scrolling container, scrolls, in px per second, as a ref. Positive toward the end, negative back, and it settles to `0` once the scroll stops. Use it to let something keep pace with the reader: a reveal that skips its stagger on a fast scroll, or a header that hides only on a quick flick down.

```ts
import { useScrollVelocity } from 'vael-ui/motion' // either build
```

## Parameters

Name | Type | Description
--- | --- | ---
`container` | `MaybeRefOrGetter<Element \| null \| undefined>` | A scrolling element. Leave it out for the page.
`options.axis` | `'x' \| 'y'` | Which way it scrolls. Default `'y'`.

## Returns

Name | Type | Description
--- | --- | ---
`velocity` | `Readonly<Ref<number>>` | Scroll speed in px/s, signed. `0` when still and on the server.
