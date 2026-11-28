# useTooltip

The headless engine behind `<Tooltip>`.

The headless tooltip behind `<Tooltip>`: open and close delays, a warm group in which the next tooltip opens at once and glides from the last one, hover onto the tooltip, Escape, and touch long-press. It positions through `useFloatingPosition` and listens on the trigger for you. It doesn't render or set `aria-describedby`. `<Tooltip>` adds the panel, the teleport, the ARIA wiring and the glide styles. Use it to attach the same behavior to markup of your own.

```ts
import { useTooltip } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```vue
<script setup lang="ts">
import { shallowRef, useId, useTemplateRef } from 'vue'
import { useTooltip } from 'vael-ui'

const open = shallowRef(false)
const tipId = useId()
const triggerEl = useTemplateRef<HTMLElement>('trigger')
const positionerEl = useTemplateRef<HTMLElement>('positioner')
const { positionerStyle, transformOrigin } = useTooltip(open, {
  triggerEl,
  positionerEl,
  side: 'bottom',
})
</script>

<template>
  <button ref="trigger" :aria-describedby="open ? tipId : undefined">Copy</button>
  <Teleport to="body">
    <div v-if="open" :id="tipId" ref="positioner" role="tooltip" :style="positionerStyle">
      <div class="tip" :style="{ transformOrigin }">Copy to clipboard</div>
    </div>
  </Teleport>
</template>
```

## Parameters

Name | Type | Description
--- | --- | ---
`open` | `Ref<boolean>` | Whether the tooltip is open (first argument). The tooltip writes to it as it opens and closes.
`triggerEl` | `Ref<HTMLElement \| null>` | The element the tooltip describes and anchors to. Removing it from the page closes the tooltip.
`positionerEl` | `Ref<HTMLElement \| null>` | The positioned wrapper. Hovering it keeps the tooltip open while `interactive` is on. Teleport it to the body: the style it gets is absolute, in page coordinates.
`side` | `MaybeRefOrGetter<'top' \| 'right' \| 'bottom' \| 'left'>` | The side of the trigger to open on. It flips when there is no room. Default `top`.
`align` | `MaybeRefOrGetter<'start' \| 'center' \| 'end'>` | How it lines up along that side. Default `center`.
`sideOffset` | `MaybeRefOrGetter<number>` | The gap from the trigger, in px. Default `8`.
`alignOffset` | `MaybeRefOrGetter<number>` | The shift along the aligned edge, in px. Default `0`.
`follow` | `MaybeRefOrGetter<boolean>` | Tracks a mouse or pen along the trigger while open, in place of `align` and `alignOffset`. Default `false`.
`openDelay` | `MaybeRefOrGetter<number>` | The delay before a cold open, in ms. Default `400`. A warm open is always instant: another tooltip is visible, or one closed less than 300 ms ago.
`closeDelay` | `MaybeRefOrGetter<number>` | The wait after the pointer leaves, in ms, long enough to move onto the tooltip. Default `100`.
`interactive` | `MaybeRefOrGetter<boolean>` | Keeps the tooltip open while you hover it, so its text can be selected. Keyboard users can’t reach it, so put links and buttons in a Popover. Default `true`.
`closeOnEsc` | `MaybeRefOrGetter<boolean>` | Closes on Escape. The tooltip takes the Escape before any dialog around it, so the dialog stays open. Default `true`.
`onOpenChange` | `(value: boolean, details: TooltipOpenChangeDetails) => void` | Fires before every close, with `value: false`. `details.reason` is `'pointer'`, `'focus'`, `'trigger'`, `'escape'` or `'programmatic'`. Call `details.cancel()` to keep the tooltip open. It doesn't fire on open.
`beforeClose` | `() => BeforeClose \| undefined` | A getter for the close guard. Return `true` to close, `false` or nothing to stay open, or a promise of either. `isClosing` is `true` while a promise is pending.

## Returns

Name | Type | Description
--- | --- | ---
`positionerStyle` | `Ref<Record<string, string>>` | Bind it on the positioner. It stays hidden until the first measurement, then sets `position`, `top`, `left`, `visibility` and a `translate` while gliding.
`panelStyle` | `Ref<Record<string, string>>` | The custom properties for the glide between triggers: `--ui-tooltip-morph-x`, `--ui-tooltip-morph-y` (the box scale) and `--ui-tooltip-content-opacity`. Bind it on the panel if you style the morph.
`placement` | `Ref<Placement>` | The resolved placement after flipping, such as `'top'` or `'bottom-start'`.
`transformOrigin` | `Ref<string>` | The trigger-facing origin for a scale-in animation.
`isClosing` | `Ref<boolean>` | `true` while the `beforeClose` guard decides.
`instant` | `Ref<boolean>` | `true` when this open was warm. Skip the entrance then.
`traveling / morphing / travelActive` | `Ref<boolean>` | The glide state. `traveling` and `morphing` are on while the position and size transitions should run; `travelActive` covers the whole glide, from the staged first frame until it settles.
`show / hide` | `() => void` | `show` opens at once, skipping `openDelay`, and revives a pending close. `hide` closes through `onOpenChange` and `beforeClose` with the `programmatic` reason.
`requestClose` | `(reason: TooltipCloseReason, event?: Event) => void` | Closes with your own reason, through `onOpenChange` and `beforeClose`.
`cancelClose` | `() => void` | Keeps the tooltip open and ignores the pending `beforeClose` answer.
