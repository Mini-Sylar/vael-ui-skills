---
name: vael-theme
description: Write, change or review a theme for a Vue app that uses vael-ui. One typed object on `ConfigProvider` sets the brand colours, the neutral colours, dark mode, the font, the radius, and the look of any component by its parts, states, variants and sizes. Use when asked to theme or rebrand an app, add or fix dark mode, match a design system or a visual style (Material, glass, brutalist, a terminal), restyle a component everywhere, or when a theme throws a type error or a console warning. Pairs with the `vael-ui` skill, which owns setup, components and the `ui` prop on one instance.
license: MIT
metadata:
  author: Mini-Sylar
  version: 1.0.0
---

# vael-ui themes `vael-ui@0.6`

One job: turn "make it look like this" into one theme object that type-checks and holds in light and dark. It does not style a single instance (that's the `ui` prop, in `vael-ui`) and it does not write motion (that's `vael-motion`).

A theme is a plain object you own. Its keys are typed, its values are CSS. There is nothing else to learn.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'vael-ui'
import type { UiTheme } from 'vael-ui'

const theme = {
  primary: '#6750a4',
  surface: '#f3edf7',
  radius: '12px',
  button: { root: { borderRadius: '999px' } },
} satisfies UiTheme
</script>

<template>
  <ConfigProvider :theme="theme"><App /></ConfigProvider>
</template>
```

Write `satisfies UiTheme`, not `: UiTheme`: a typo in a key then fails `vue-tsc`, and the object keeps its own shape.

A piece you reuse across parts (a bevel, a focus ring) is a constant of its own: write `satisfies PartStyle` on it too (`import type { PartStyle } from 'vael-ui'`). Without it, `position: 'absolute'` widens to `string` and fails where the part reads it.

## Hard rules

1. **The theme goes on `ConfigProvider` only.** No global CSS file of `.ui-*` selectors, no `!important`, no second styling system next to it.
2. **Walk the ladder and stop early.** Seeds, then colours, then a component's parts. Most rebrands end at step 1 or 2.
3. **Write light, check dark.** Neutral colours flip by themselves. Write `dark` only for what looks wrong after you've looked.
4. **Point at variables.** Inside a part, use `var(--ui-primary)`, `var(--ui-border)` and the rest, not the hex again. The part then follows dark mode and any nested provider.
5. **Names come from the type.** Part, state, variant and size names autocomplete. Never guess one, and never reach for a class name.
6. **One instance is not a theme.** A look for a single button is that button's `ui` prop or a class.

## The ladder

### 1. Seeds

| Key | Sets |
| --- | --- |
| `primary` | The brand: main button, focus ring, selected state. Its hover, soft fill and readable text colour follow |
| `danger` | Destructive actions and errors, the same way |
| `success`, `warning`, `info` | Tags, badges, messages, toasts and progress in those variants, the same way |
| `radius` | Every corner. Small shapes (a checkbox) stay small squares at any value |
| `fontSize` | The base text size |

A theme of seeds alone ships no extra code.

### 2. Colours

A key is the CSS variable's name without `--ui-`, in camelCase: `textMuted` sets `--ui-text-muted`.

| Key | Paints |
| --- | --- |
| `background` | The page behind everything. Components never paint it: your app does, on an element inside the provider, with `var(--ui-background)`. The variable is not set outside the provider |
| `surface` | Every box: cards, dialogs, popovers, menus, fields, the selected pill |
| `muted` | The soft fill behind secondary things: secondary buttons, a tab strip, hovers, badges |
| `text`, `textMuted` | Main text; captions, placeholders and hints |
| `border` | The line between things |
| `mutedHover`, `borderStrong` | Follow from `muted` and `border`. Set them only to choose them yourself |
| `panelShadow` | The shadow of cards, dialogs and popovers |
| `fontFamily` | The font inside the provider |

Any colour the browser reads works: hex, `oklch()`, `var(--brand)`, a constant you already pass around.

### 3. Dark mode

- Unset, the theme follows the page: `prefers-color-scheme`, or `data-theme="dark"` / `"light"` on `<html>`.
- `background`, `surface`, `muted`, `text`, `textMuted` and `border` flip by themselves: lightness inverts, hue stays.
- `primary` and `danger` keep their colour. Lightness is a design choice there, so pick it: `dark: { primary: '#d0bcff' }`.
- `dark` takes the same colour names and `panelShadow`. What you write there wins over the flip.
- A theme drawn for one scheme only (a green-on-black terminal) sets `colorScheme: 'dark'`. It shows dark whatever the page's: nothing flips, vael-ui's own dark colours fill what it leaves out, and native scrollbars and inputs match.
- The page's switch is the default: one `useColorScheme()` in the header, and every theme follows it. Reach for a section scheme only when one part of the page must differ: a dark footer or code panel is `<ConfigProvider color-scheme="dark">`; a preview with its own switch is `useColorScheme({ local: true })`, its `mode` on that provider's `:color-scheme`. Menus and popovers opened from inside follow it.

### 4. Components

When a colour can't say it, style a component. The key is the component's name in camelCase, then one of its parts. Part names are the ones its `ui` prop takes.

```ts
const theme = {
  input: {
    root: {
      borderWidth: '0 0 1px',
      focus: { borderColor: 'var(--ui-primary)' },
    },
  },
  button: {
    root: { textTransform: 'uppercase' },
    variant: { ghost: { root: { color: 'var(--ui-primary)' } } },
    size: { sm: { root: { letterSpacing: '0.02em' } } },
  },
  tabs: { item: { selected: { color: 'var(--ui-primary-contrast)' } } },
} satisfies UiTheme
```

- **Values** are CSS properties in camelCase, as in a Vue style object.
- **States** sit inside a part, by their HTML and ARIA names:

  | State | When |
  | --- | --- |
  | `hover`, `active`, `focus`, `disabled` | As in CSS. `focus` is keyboard focus |
  | `checked`, `indeterminate` | Checkbox, radio, switch, a chosen segment |
  | `selected` | The chosen tab, option or row |
  | `pressed` | A toggle button that is on |
  | `current` | The current page or step |
  | `open` | A trigger whose panel is open |
  | `invalid` | A field that failed validation |
  | `highlighted` | The option the keyboard or pointer is on in a list |
  | `dragging` | An element being dragged |

- **`variant` and `size`** take the component's own prop values, then the same parts.
- **Environment keys** work in any part: `dark`, `reducedMotion`, `reducedTransparency`, `highContrast`. The last three work inside a state too: `hover: { translate: '0 -2px', reducedMotion: { translate: 'none' } }`.
- **States win in a fixed order**, whatever order you write them in: `hover`, `focus`, `active`, `highlighted`, `open`, `current`, `selected`, `checked`, `indeterminate`, `pressed`, `dragging`, `invalid`, `disabled`. A selected tab stays selected on hover; a disabled one shows disabled. `dark` beats the light states, and the user's settings beat both.
- **`'::before'` and `'::after'`** style a part's pseudo-elements, in its states and `dark` too: `hover: { '::after': { opacity: 1 } }`. Written as CSS writes them, never bare `after` (that's motion's "start after" option); a bare one is left out with a warning. `content` is `''` unless you set it. To animate one, put a `transition` in it and change a value in a state. For a loop, name its steps in the theme's top-level `keyframes` (`keyframes: { shine: { from: { opacity: 0.4 }, to: { opacity: 1 } } }`) and use the name in `animation`, with `reducedMotion: { '::after': { animation: 'none' } }`; each provider's names are its own. From code, `animate(el, values, { pseudoElement: '::after' })`; on your own elements, `v-animate`'s `animate` and `states` take `'::after': { … }`.
- **Button's `::before` is taken.** It is the box: a root `background` or `boxShadow` already lands there, and `'::before'` adds to it, such as a `backgroundImage` layered over the fill (`linear-gradient(to top, transparent, var(--ui-button-bg) 4px), <your gradient>` lights its bottom edge). Its `::after` is free, on icon buttons too (their hit area is on the inner layer).
- **A variant scopes a part's look:** `input: { variant: { outline: { root: { … } } } }` styles the framed field and leaves `ghost` and `plain` fields bare.
- **A ring `Progress`:** `progress.track` styles a bar's track only; a ring's track is `ringTrack`, a stroke (`stroke`, not `background`).
- **A patterned `Progress` fill:** a bar's fill is full width, scaled to its value, so a pattern squeezes with it. Draw one tile and size it against the scale: `background: 'linear-gradient(90deg, var(--ui-primary) 80%, transparent 80%)', backgroundSize: 'calc(10px / max(var(--ui-progress-scale, 1), 0.01)) 100%'` keeps each block 10px.
- **Chart's parts are SVG:** write `fill`, `stroke`, `strokeWidth`, `strokeDasharray`, not `background` or `border`. Series colours are variables on `root`: `chart: { root: { '--ui-chart-2': '#0d9488' }, grid: { strokeDasharray: '2 4' } }`; `--ui-chart-1` already follows `primary`. Its motion is `motion.chart` (`{ initial: { bar: { opacity: 0, y: 8 } }, stagger: 'center' }`).
- **A `ColorPicker` swatch's fill is the colour.** A `background` on `swatch` replaces it; frame it with `boxShadow` or `border` instead.
- **Drawer and ContextMenu have no keys of their own:** a drawer is a `dialog` at a screen edge, a context menu is a `menu`, and those keys style them.
- A state on one part can belong to another element (a switch's `track` when its input is checked). Write it on the part you want to change: the theme finds the element that carries the state.

### Corners inside corners

A shape inside a rounded shape shares its centre of curvature: **outer radius = inner radius + the gap between them.** A button in a pill, a field in a card, a card in a dialog.

- Write the inner from the outer, so both move with `radius`: `borderRadius: 'calc(var(--ui-radius) - 4px)'` on a part that sits 4px inside a `var(--ui-radius)` box.
- A round button at the end of a pill sits the same gap from the pill's top, bottom and end. Let the button set the height (pill = button + 2 × gap), pad the pill by that gap on every side, and give the text side a few pixels more. A field taller than the button breaks it: the button then sits further from the top than from the end.
- When the gap is larger than the outer radius, the inner corner is free: square it, or keep the part's own.
- The same holds for a focus ring or an outline: its radius is the element's plus the offset.

### 5. Code on a part

`use` runs a function on a part's element when it appears; what it returns runs when it goes. It is for what CSS can't do (a ripple, a refracting lens) and it is experimental.

```ts
const theme = {
  button: {
    root: { use: (el) => attachRipple(el) },
    variant: { ghost: { root: { use: false } } },
  },
} satisfies UiTheme
```

`use: false` in a variant turns the base part's hook off for it. Don't use `use` to set styles.

## Which tool

| The request | Use |
| --- | --- |
| Rebrand: colours, corners, font | Seeds and colours |
| Dark mode looks wrong | Look first, then `dark: { … }` for the names that are off |
| Every button, field or card should look different | That component's parts in the theme |
| One section of the app looks different | A second `ConfigProvider` around it. It inherits, and its keys win |
| One instance looks different | Its `ui` prop or a class (`vael-ui` skill) |
| The same utility classes on every instance | `theme.<component>.ui`, the shape of the `ui` prop |
| Spacing or density | `size` on `ConfigProvider`, not a theme |
| Motion | `motion` on `ConfigProvider` (`vael-motion` skill) |

## When it complains

| You see | Cause | Fix |
| --- | --- | --- |
| A type error on a key | A token, component, part, state, variant or size that doesn't exist | Take the name from autocomplete |
| `[vael-ui theme] … is not a CSS colour` | A neutral colour the browser can't read | Write a valid colour |
| `… not a CSS property, left out` | A misspelt or kebab-case property | camelCase: `borderRadius` |
| `… value left out` | A value with a brace, a tag or `url()` | Theme values are plain CSS values. Put images in your own CSS |
| `… stays the same in dark mode` | A colour written out inside a part can't flip | Point at a `--ui-*` variable, or give that part a `dark` block |
| A themed field loses its red invalid border | A colour you set on a part's base beats the component's own `invalid` and `disabled` colours | Write the `invalid` and `disabled` states on that part too |
| A part's fill or border doesn't show | Nothing: buttons paint their box on a layer of their own, and the theme already writes there | Check the state or variant name instead |

## Check before you finish

1. `vue-tsc` passes with `satisfies UiTheme`.
2. Look at it in light and in dark, with real content: fields filled in, a select open, a dialog open, a disabled and an invalid control.
3. Body text against `surface` and `background` reaches 4.5:1; `primary` against its own text does too.
4. Keyboard focus is still visible on every control you restyled.
5. No dev-console warnings from `[vael-ui theme]`.
6. Every nested corner is concentric: measure the gaps around a control in a pill or a card, top, bottom and end, and they match.

## Output

Write the theme. Then, in a few lines: which rung of the ladder it stopped at and why, what you chose for dark and what you left to flip, and anything the theme can't say.
