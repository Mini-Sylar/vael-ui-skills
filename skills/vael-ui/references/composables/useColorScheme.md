# useColorScheme

Sets the root `data-theme` to `light` or `dark`; `system` follows the OS preference. Pass `persist` to save the choice in cookies, a store or `localStorage`. Vue restores a saved choice on mount, which can be after first paint, so the HTML head snippet restores the color mode, and an optional root font size, before paint. Every call in the browser shares one state, so two toggles never disagree. Pass `{ from: event }` as the second argument to `setMode` and the new scheme spreads in a circle from the click, as the example below and this site's header toggle do. It uses a View Transition, timed by the `--ui-duration-drawer` and `--ui-ease-drawer` tokens, so a theme or a ConfigProvider `spring` that changes them retimes it too. Browsers without View Transitions, reduced motion and a ConfigProvider with `motion: false` switch at once. Most apps want this one switch for the whole page. For one section with a switch of its own, such as a theme preview, pass `local: true` and give its `mode` to that section's `<ConfigProvider :color-scheme="mode">`.

```ts
import { useColorScheme } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```ts
import { useColorScheme } from 'vael-ui'

const { mode, resolvedMode, setMode } = useColorScheme({
  initial: 'system',
  persist: {
    get: () => localStorage.getItem('theme'),
    set: (mode) => {
      if (mode) localStorage.setItem('theme', mode)
      else localStorage.removeItem('theme')
    },
  },
})

// mode.value: 'system' | 'light' | 'dark'
// resolvedMode.value: 'light' | 'dark'
// From your theme toggle, spreading from the click:
// <button @click="(e) => setMode(resolvedMode === 'dark' ? 'light' : 'dark', { from: e })">
```

In the HTML head, so a saved choice applies before first paint:

```html
<!-- index.html: place in <head> before the app bundle -->
<script>
  (() => {
    try {
      const root = document.documentElement
      const theme = localStorage.getItem('theme')
      if (theme === 'light' || theme === 'dark') root.dataset.theme = theme

      const fontSize = localStorage.getItem('app-font-size')
      if (fontSize && CSS.supports('font-size', fontSize)) root.style.fontSize = fontSize
    } catch {}
  })()
</script>
```

## Your own transition

Pass `motion` to `useColorScheme`, written like a component's `motion`: the old page leaves to `exit.old` and the new scheme comes in from `initial.new`, both turning and scaling about where the switch starts. Every switch from that call plays it. Values take their own timing, arrays play as keyframes, and a snapshot that sets its own `transformOrigin` keeps it. `setMode(mode, { motion })` overrides it for one switch. Without `from`, a switch starts from the center of the screen, as for a keyboard shortcut. The type is `ColorSchemeMotion`.

```ts
import { useColorScheme } from 'vael-ui'

const { setMode } = useColorScheme({
  motion: { duration: 800, exit: { old: { scale: 0, rotate: -180 } } },
})
```

## Parameters

Name | Type | Description
--- | --- | ---
`initial` | `'system' \| 'light' \| 'dark'` | The mode to use until `persist.get()` is read on mount. Default `'system'`.
`persist` | `{ get: () => string \| null; set: (mode) => void }` | Saves and restores the choice. Without it, nothing is saved. `set` receives `null` for `'system'`.
`motion` | `{ duration?; easing?; initial?: { new? }; exit?: { old? } } \| false` | Your own transition for every switch from this call, instead of the circle. `false` switches at once.
`local` | `boolean` | A scheme of its own for one section, not the page: `<html>` is left alone. Pass `mode` to that section's ConfigProvider `colorScheme`; `'system'` follows the page.

## Returns

Name | Type | Description
--- | --- | ---
`mode` | `ShallowRef<'system' \| 'light' \| 'dark'>` | The selected mode.
`resolvedMode` | `ShallowRef<'light' \| 'dark'>` | The applied theme, with `'system'` resolved against the live media query.
`setMode` | `(mode, reveal?: { from?: Event \| Element \| { x, y }; duration?; easing?; motion? }) => void` | Sets the mode, persists it and applies it. With `reveal`, the new scheme spreads in a circle from `from`: a click, an element, or a point. `duration` (in ms) and `easing` default to the `--ui-duration-drawer` (500 ms) and `--ui-ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) tokens. `motion` overrides the one given to `useColorScheme` for this switch.
