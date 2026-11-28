# usePopoverService

Opens anchored popovers from code instead of markup, with the same behavior as `<Popover>`. `openPopover(Component, options)` mounts any component inside a Popover anchored to `options.triggerEl`. `triggerEl` is required, because a popover opened from code has no `#trigger` slot. Its `result` promise settles with the value the opened component passes to `usePopoverRef().close(result)`. `confirmAction({ surface: 'popover' })` is built on it. Use it for anything beyond a plain confirm.

```ts
import { openPopover, usePopoverRef, usePopoverQueue } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parameters

Name | Type | Description
--- | --- | ---
`options.triggerEl` | `TriggerRef` | The element the popover anchors to. Required.
`options.props` | `ComponentProps<C>` | The opened component’s props, typed against the component you pass.
`options.data` | `D` | Anything to hand the opened component, read there as `usePopoverRef().data`.
`options.onClose` | `(result: T \| undefined) => void` | Fires once with what `close(result)` passed, or `undefined` on Escape or an outside click.
`options.onOpenChange` | `(open: boolean, details: PopoverOpenChangeDetails) => void` | The same as `<Popover>`'s `@open-change`: `details.cancel()` keeps it as it is.
`options.side / align / …` | `Partial<PopoverProps>` | Any `<Popover>` prop.

## Returns

Name | Type | Description
--- | --- | ---
`openPopover(component, options)` | `OpenPopoverHandle<T>` | Mounts `component` inside `<Popover>`, rendered by the app-level `<PopoverHost/>`. The handle has `result`, `close` and the `panelEl` ref.
`usePopoverRef()` | `PopoverRef<D, T>` | Reaches the popover from inside the opened component: `{ data, panelEl, close(result) }`. `close()` settles the opener's `result` promise.
`usePopoverQueue()` | `DynamicPopoverEntry[]` | Returns the live queue that `<PopoverHost/>` renders. Mount `PopoverHost` once at the app root, next to `DialogHost`.
