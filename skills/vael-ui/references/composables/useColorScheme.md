# useColorScheme

Sets the root `data-theme` to `light` or `dark`; `system` follows the OS preference. Pass `persist` to save the choice in cookies, a store or `localStorage`. Vue restores a saved choice on mount, which can be after first paint, so the HTML head snippet restores the color mode, and an optional root font size, before paint. Every call in the browser shares one state, so two toggles never disagree. Pass `{ from: event }` as the second argument to `setMode` and the new scheme spreads in a circle from the click, as the example below and this site's header toggle do. It uses a View Transition, timed by the `--ui-duration-drawer` and `--ui-ease-drawer` tokens, so a theme or a ConfigProvider `spring` that changes them retimes it too. Browsers without View Transitions, reduced motion and a ConfigProvider with `motion: false` switch at once. Most apps want this one switch for the whole page. For one section with a switch of its own, such as a theme preview, pass `local: true` and give its `mode` to that section's `<ConfigProvider :color-scheme="mode">`. On a phone, `themeColor` keeps the browser's toolbar, and an installed app's status bar, on the page's colour, darkening with a modal's backdrop: no overlay can cover that bar.

```ts
import { useColorScheme } from 'vael-ui' // or 'vael-ui/vapor'
```

## Example

```ts
import { useColorScheme } from 'vael-ui'

const { mode, resolvedMode, setMode } = useColorScheme({
  initial: 'system',
  // The status bar follows the page, and darkens under a modal's backdrop.
  themeColor: true,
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

## Your own code

For what values can't describe, such as a shader, a canvas or GSAP, give `motion` an `enter` function. It runs once the new scheme sits under the old page's snapshot, and the switch lasts until what it returns finishes: a promise or an animation. It gets `layer`, an empty full-screen element that shows above both schemes, so a canvas you put there stays live. It also gets `signal`, which aborts when a second click cuts the switch short, `from`, `scheme`, `duration` and `easing`. Animate the snapshots themselves on `<html>` with `pseudoElement: '::view-transition-new(root)'` or `'::view-transition-old(root)'`. The new scheme is drawn above the old one, so a mask that reveals it goes on the new snapshot. `setMode` also returns the switch's `ready` and `finished` promises, for code that runs beside it, such as putting back a `view-transition-name` you gave an element for the switch. The types are `ColorSchemeContext` and `ColorSchemeSwitch`.

```ts
import { useColorScheme } from 'vael-ui'

const { setMode } = useColorScheme({
  motion: {
    duration: 1000,
    async enter({ layer, signal, duration, easing }) {
      // The new scheme is drawn above the old: a soft gradient mask slides it down over the page.
      const mask = document.documentElement.animate(
        {
          maskImage: ['linear-gradient(black 47%, transparent 53%)', 'linear-gradient(black 47%, transparent 53%)'],
          maskSize: ['100% 300%', '100% 300%'],
          maskPosition: ['0 85%', '0 15%'],
        },
        { duration, easing, fill: 'both', pseudoElement: '::view-transition-new(root)' },
      )
      const canvas = layer.appendChild(document.createElement('canvas'))
      // …draw your shader into canvas each frame, from mask.effect.getComputedTiming().progress
      signal.addEventListener('abort', () => mask.cancel())
      await mask.finished.catch(() => {})
    },
  },
})
```

## Parameters

Name | Type | Description
--- | --- | ---
`initial` | `'system' \| 'light' \| 'dark'` | The mode to use until `persist.get()` is read on mount. Default `'system'`.
`persist` | `{ get: () => string \| null; set: (mode) => void }` | Saves and restores the choice. Without it, nothing is saved. `set` receives `null` for `'system'`.
`motion` | `{ duration?; easing?; initial?: { new? }; exit?: { old? }; enter? } \| false` | Your own transition for every switch from this call, instead of the circle. `false` switches at once.
`local` | `boolean` | A scheme of its own for one section, not the page: `<html>` is left alone. Pass `mode` to that section's ConfigProvider `colorScheme`; `'system'` follows the page.
`themeColor` | `true \| MaybeRefOrGetter<string>` | Keeps every `theme-color` meta, the colour of the browser's toolbar and of an installed app's status bar, on this colour, darkened under an open Dialog, Drawer or BottomSheet as its backdrop fades. `true` takes the page's own background (`<body>`'s, else `<html>`'s); a string, ref or getter takes any CSS colour, `var()` included, such as the colour at the top of the current screen. The first call that passes it owns it; a `local` call ignores it.

## Returns

Name | Type | Description
--- | --- | ---
`mode` | `ShallowRef<'system' \| 'light' \| 'dark'>` | The selected mode.
`resolvedMode` | `ShallowRef<'light' \| 'dark'>` | The applied theme, with `'system'` resolved against the live media query.
`setMode` | `(mode, reveal?: { from?: Event \| Element \| { x, y }; duration?; easing?; motion? }) => { ready, finished }` | Sets the mode, persists it and applies it. With `reveal`, the new scheme spreads in a circle from `from`: a click, an element, or a point. `duration` (in ms) and `easing` default to the `--ui-duration-drawer` (500 ms) and `--ui-ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) tokens. `motion` overrides the one given to `useColorScheme` for this switch. Returns the switch's `ready` and `finished` promises, which resolve at once when it switches without a transition.
