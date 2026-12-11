# Phones and installed apps (PWA)

What vael-ui does on a phone by itself, what the app still owns, and how a screen changes shape at phone width. Read it when an app will be used on a phone or installed to a home screen. Check the result on a real phone: device emulation shows no status bar, no focus zoom, no rubber-band and no iOS scroll chaining.

## Built in: add nothing

- No tap flash, no double-tap zoom on controls, press feedback on buttons.
- Hover styles only where a pointer can hover.
- Safe-area padding inside Dialog, BottomSheet and Toaster.
- An open Dialog, Drawer, BottomSheet or Tour locks the page behind it. On iOS, a list inside the panel still scrolls both ways, at its ends too: the gesture never falls through to the page.
- A BottomSheet drags only once the list under the finger is at its top. Above that, a pull scrolls the list back.
- `SwipeToReveal` rows and a sheet share the gesture: sideways opens the row, up and down scroll or drag the sheet.

Don't add `touch-action`, `-webkit-tap-highlight-color`, `overscroll-behavior` or a body scroll lock of your own for these.

## The page head

```html
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
/>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#0b0b0c" media="(prefers-color-scheme: dark)" />
<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />
```

- `viewport-fit=cover`: without it every `env(safe-area-inset-*)` is 0, vael-ui's padding included.
- `interactive-widget=resizes-content`: the on-screen keyboard shrinks the layout, so a sheet or a composer at the bottom stays above it.
- Never `maximum-scale=1` or `user-scalable=no` in the HTML: it blocks pinch-zoom for everyone. Fields zooming on focus is `preventFocusZoom()` (below).
- `theme-color` is the colour of the top of the page. In an installed app it is the status bar.
- Leave out `apple-mobile-web-app-status-bar-style: black-translucent` unless the top of every screen is dark: it forces white status icons, which vanish on a light page.
- The page's own colour before the app mounts goes in a `<style>` in the head: see `vael-theme`'s first paint.

## main.ts

```ts
import { preventFocusZoom } from 'vael-ui'

preventFocusZoom()
```

iOS zooms into any field under 16px, and vael-ui's fields follow your font size. This stops the zoom on iOS only, keeps pinch-zoom, and keeps your text size. To make fields bigger on touch screens instead, set `--ui-touch-font-size: 16px`. Don't write a touch-screen `font-size` on a field's class.

## The app shell

- The shell is `100dvh`, not `100vh`: `100vh` sits under the browser toolbars.
- `overscroll-behavior: none` on `html` when the app scrolls inside its own areas, so the whole page doesn't bounce.
- Your own fixed bars pad themselves: a header gets `padding-top: env(safe-area-inset-top)`, a bottom nav gets `padding-bottom: env(safe-area-inset-bottom)`.
- Your own `:hover` CSS goes inside `@media (hover: hover) and (pointer: fine)`, and nothing is told by hover alone.

## The status bar in an installed app

An installed app's status bar, and a phone browser's toolbar, are drawn from `theme-color`, and no overlay can cover them: under an open Dialog, Drawer or BottomSheet the bar stays light above a dimmed page. `useColorScheme`'s `themeColor` keeps every `theme-color` meta on the colour at the top of the screen and darkens it with the backdrop as it fades. Pass it on the app's one page-level `useColorScheme` call:

```ts
// The page's own background (body, else html)
useColorScheme({ persist, themeColor: true })

// Or the colour at the top of the current screen: any CSS colour, var() included, a ref or a getter
const statusBarColor = ref('var(--app-bg)')
useColorScheme({ persist, themeColor: statusBarColor })
// App.vue, where the route is: statusBarColor.value = route.meta.header ? 'var(--app-header)' : 'var(--app-bg)'
```

The metas in the head cover the first paint; from then on it writes them, all of them, keeping their `media`. Never write `theme-color` yourself from `useOverlayState`, a fixed scrim colour or a `setTimeout`: a swap that doesn't follow the fade looks wrong on some frame.

## Layout at phone width

Decide phone or not in one place (`useMediaQuery('(max-width: 768px)')` in a store), and render one layout or the other with `v-if`. Don't render both and hide one with CSS.

| On a wide screen | On a phone |
| --- | --- |
| A toolbar of filters: a Filters popover, people avatars, a select or two | One `Filters` button with the count of filters in use as its badge, opening a `BottomSheet` with `:snap-points="[{ id: 'fit', height: 'fit' }]"` that holds every filter. The toolbar keeps search and that button on one row (search `flex: 1 1 12rem`), counts or tabs on their own row above, the view switch below |
| A filter as a field | A grouped list in the sheet: a heading over a card of rows, hairlines inset to the text. Each row is `<Field :label label-placement="start">` around a `Select` with `variant="ghost" display="text" align="end"`, `placeholder="All"`, and `filter` for a long list; a `:deep()` `text-align: end` on its `value` part puts the picks at the row's end. An on/off filter is a `Switch` row. "Clear filters" at the end, only while something is filtered |
| A side `Drawer` with a form | A `BottomSheet`: one wrapper component that renders either, so the two never drift |
| A row action shown on hover | `SwipeToReveal`, or an always-visible menu button |
| A `Popover` of choices | The same choices in a `BottomSheet`, or a `Select` (its panel already suits a phone) |
| `SelectButton` beside other controls | Its own row. It hugs its options; stretch it only in a sheet that is all one choice |

A sheet's rows are 44px or taller. Text in a sheet row is the body size; muted text is for the value, not the name.
