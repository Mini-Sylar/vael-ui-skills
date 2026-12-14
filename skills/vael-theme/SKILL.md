---
name: vael-theme
description: Write, change or review a theme for a Vue app that uses vael-ui. One typed object on `ConfigProvider` sets the brand colours, the neutral colours, dark mode, the font, the radius, and the look of any component by its parts, states, variants and sizes. Use when asked to theme or rebrand an app, add or fix dark mode, match a product, a design system or a described visual style ("look like GitHub", Material, glass, brutalist, a terminal), restyle a component everywhere, or when a theme throws a type error or a console warning. Not for "make it look good" on the theme an app already has, the default included: that is the `vael-ui` skill's design guide, and no theme is written. Pairs with the `vael-ui` skill, which owns setup, components and the `ui` prop on one instance.
license: MIT
metadata:
  author: Mini-Sylar
  version: 1.3.1
---

# vael-ui themes `vael-ui@0.6`

One job: turn a look someone asked for into one theme object that type-checks and holds in light and dark. It does not style a single instance (that's the `ui` prop, in `vael-ui`) and it does not write motion (that's `vael-motion`).

## First: whose design is it?

vael-ui's default theme is a finished design, and an app with no `theme` is complete. Most requests need less theme than they seem to. Decide which of these the request is before writing a key:

| The request | What you do |
| --- | --- |
| "Make it look good", "polish this", "it feels off" | **No theme.** Leave the one the app has, the default included. The work is in the app's own layout, spacing and states: [`vael-ui`'s design guide](../vael-ui/references/guides/design.md) |
| A stated change: "our green", "rounder", "use Inter", "square buttons" | **Exactly that.** The keys the words name, nothing beside them |
| A reference: a screenshot, a design file, a token list, a product or design system to match ("make it look like GitHub") | **Reproduce it,** as far up the ladder as it takes. Measure it, don't interpret it |
| A style in words: "brutalist", "glassy", "soft and rounded", "like a terminal" | **Build that style.** The words pick the style; you pick the values that make it, and nothing the style doesn't need |
| A mood: "warmer", "more premium", "friendlier" | **Ask.** A mood has no values. Ask what they have in mind (a reference, or which of colour, type, spacing, depth), or offer to choose |
| "Come up with a look", "you choose", "surprise me" | **Design it.** The only case where the choices are yours |

**You assist the design, you don't supply it.** Outside the last two rows, every value comes from the request's words, the reference, or the app as it is (its CSS, its logo, its tokens). Nothing else goes in.

- **Not stated means not set.** Asked for a green primary, write `primary`. No radius, shadow, font, tinted surface or restyled button because it would "go with it".
- **No colour, font or shape of your own, and none suggested.** When the request names a quality with no value ("warmer", "more premium"), ask what they have in mind or offer to choose. Don't pick one and present it as the answer.
- **A direction with no amount is one step.** "Rounder", "tighter", "bigger text": move that one value a modest step from where it is, say the before and after numbers, and ask if they want more.
- **In a theme that exists, change only the keys the request needs.** The rest is someone's decision.

**Reproducing a reference:**

1. Take values from the source, never from memory. A screenshot: sample the pixels for each colour, and measure radius, border and spacing against something of known size in it. A named product or design system (GitHub is Primer, Google is Material, IBM is Carbon): look up its published tokens, for light and for dark, and use those.
2. Map them up the ladder: brand colour to `primary`, page and panel colours to `background` and `surface`, then only the parts that still differ.
   - The seeds and colours all get set (they're app-wide); parts only for the components the app uses.
   - More colour roles than the ladder has: page to `background`, cards and panels to `surface`, control fills to `muted`. Each one left over (a sunken well, a star yellow, a "merged" purple) is a variable of the theme's own in `vars`, with its dark value in `dark.vars`, and parts and your own CSS point at it.
   - `primary` is the focus and selected colour. A main button in another colour (GitHub's is green, its focus blue) is `button: { variant: { primary: { root } } }`, pointing at a seed's variables (`var(--ui-success)`, `var(--ui-success-hover)`, `var(--ui-success-contrast)`).
   - Its text size is `fontSize`; smaller controls are `size` on the provider. Its font: the system part of its stack. A face you'd have to host is a question for the user.
3. A reference with its own dark mode gets its dark values in `dark`; the automatic flip is for one that has none. Where the reference shows nothing (a disabled or invalid field, a component it doesn't use), leave the default and say so. Don't fill the gap with a guess.
4. Put the result beside the reference (a screenshot of each, same component) and compare, part by part; a part that still differs gets its keys now. With no browser, say it wasn't compared.

**Building a described style:** a style is a known set of traits, so write them down before any code ("brutalist: square corners, 2px black borders, hard offset shadows, no blur"), then set only the keys those traits need. The style doesn't name a colour or a font, so the app keeps its own: a brutalist theme on a black-and-white app stays black and white. A trait with no seed or colour key (a border width, a hard shadow) is written on each component the app uses: list them from its imports, theme those, and say which ones you covered. If the style is known for something you left out (neo-brutalism's loud flat colour), say so and offer it.

**Designing it yourself:** say the direction in a sentence first (the personality, the one or two things that carry it), then build it with [Make it look designed](#make-it-look-designed). Stay on the lowest rung that says it: a look made of seeds and colours ages better than one made of forty restyled parts.

## The object

A theme is a plain object you own. Its keys are typed, its values are CSS. There is nothing else to learn.

```ts
// theme.ts
import type { UiTheme } from 'vael-ui'

// The request: "use our green, #0a7d4f, and square the corners". Two keys, nothing else.
export const theme = {
  primary: '#0a7d4f',
  radius: '0px',
} satisfies UiTheme
```

```vue
<!-- App.vue -->
<script setup lang="ts">
import { ConfigProvider } from 'vael-ui'
import { theme } from './theme'
</script>

<template>
  <ConfigProvider :theme="theme"><App /></ConfigProvider>
</template>
```

Write `satisfies UiTheme`, not `: UiTheme`: a typo in a key then fails `vue-tsc`, and the object keeps its own shape. A theme of only seeds (`primary`, `danger`, `success`, `warning`, `info`, `radius`, `fontSize`) adds no JavaScript, so most rebrands stop here.

Any other key (colours, `dark`, `vars`, parts) needs about 12 KB more, loaded the first time a theme uses it. In an app that renders only in the browser, wrap that theme in `defineTheme()` from `vael-ui`, so the code arrives with the app and the first paint doesn't wait: `export const theme = defineTheme({ primary: '#0a7d4f', surface: '#f6f8fa' })`. It returns the same object, typed the same way. With server rendering, or a theme of seeds alone, leave it out.

A piece you reuse across parts (a bevel, a focus ring) is a constant of its own: write `satisfies PartStyle` on it too (`import type { PartStyle } from 'vael-ui'`). Without it, `position: 'absolute'` widens to `string` and fails where the part reads it.

## Hard rules

1. **No theme, and no value, nobody asked for.** See [whose design is it](#first-whose-design-is-it).
2. **The theme goes on `ConfigProvider` only**, the one at the app's root (an app with none gets one around its root component): add to its theme, never wrap a page in a second provider to hold a key. No global CSS file of `.ui-*` selectors, no `!important`, no second styling system next to it.
3. **Walk the ladder and stop early.** Seeds, then colours, then a component's parts. Most rebrands end at step 1 or 2.
4. **Write light, check dark.** Neutral colours flip by themselves. Write `dark` only for what looks wrong after you've looked.
5. **Point at variables.** Inside a part, use `var(--ui-primary)`, `var(--ui-border)` and the rest, not the hex again. The part then follows dark mode and any nested provider.
6. **Names come from the type.** Part, state, variant and size names autocomplete. Never guess one, and never reach for a class name.
7. **One instance is not a theme.** A look for a single button is that button's `ui` prop or a class.
8. **The project's taste wins.** If the repo has a `DESIGN.md` (or a CLAUDE.md / AGENTS.md section) for colour, surfaces or type, it beats the defaults here. When the user corrects a value, follow it and say it's worth recording in the project's `DESIGN.md`, with the reason.

## The ladder

### 1. Seeds

| Key | Sets |
| --- | --- |
| `primary` | The brand: main button, focus ring, selected state. Its hover, soft fill and readable text colour follow |
| `danger` | Destructive actions and errors, the same way |
| `success`, `warning`, `info` | Tags, badges, messages, toasts and progress in those variants, the same way |
| `radius` | Every corner. `'0px'` squares pills too (badges, switches, sliders); radios and dots stay round. Small shapes (a checkbox) stay small squares at any value |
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

A colour the theme needs that has no key is a variable of its own: `vars: { '--well': '#f6f8fa' }`, with `dark: { vars: { '--well': '#151b23' } }`. Nothing flips it, so write both, or build it from `--ui-*` colours (`color-mix(in oklab, var(--ui-border) 70%, transparent)`) and it follows dark by itself. Use it in parts and in the app's CSS as `var(--well)`.

### 3. Dark mode

- Unset, the theme follows the page: `prefers-color-scheme`, or `data-theme="dark"` / `"light"` on `<html>`.
- `background`, `surface`, `muted`, `text`, `textMuted` and `border` flip by themselves: lightness inverts, hue stays.
- `primary` and `danger` keep their colour. Lightness is a design choice there, so pick it: `dark: { primary: brandOnDark }`, a lighter tint of the same brand colour.
- `dark` takes the seeds, the same colour names and `panelShadow` and `vars`. What you write there wins over the flip.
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
  | `hover`, `active`, `focus`, `disabled` | As in CSS. `hover` shows only where a pointer can hover, `focus` is keyboard focus |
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
- **Rounder or squarer buttons only:** `button: { root: { '--ui-radius': '16px' } }`. Each size keeps its own step from it; a `borderRadius` there flattens them, and the `radius` seed would move every field and card too. Fully round is the `pill` prop.
- **Roomier or tighter buttons:** `button: { size: { md: { root: { '--ui-button-px': '1.25rem' } } } }`, per size, since each size has its own. It is the padding on a label's side; an icon's side stays 2px tighter so both look even. A `paddingInline` there flattens that.
- **A variant scopes a part's look:** `input: { variant: { outline: { root: { … } } } }` styles the framed field and leaves `ghost` and `plain` fields bare.
- **A ring `Progress`:** `progress.track` styles a bar's track only; a ring's track is `ringTrack`, a stroke (`stroke`, not `background`).
- **A patterned `Progress` fill:** a bar's fill is full width and slides in to its value, so a pattern keeps its size: `background: 'linear-gradient(90deg, var(--ui-primary) 80%, transparent 80%)', backgroundSize: '10px 100%'`.
- **Chart's parts are SVG:** write `fill`, `stroke`, `strokeWidth`, `strokeDasharray`, not `background` or `border`. Series colours are variables on `root`: `chart: { root: { '--ui-chart-2': '#0d9488' }, grid: { strokeDasharray: '2 4' } }`; `--ui-chart-1` already follows `primary`. Its motion is `motion.chart` (`{ initial: { bar: { opacity: 0, y: 8 } }, stagger: 'center' }`).
- **A `ColorPicker` swatch's fill is the colour.** A `background` on `swatch` replaces it; frame it with `boxShadow` or `border` instead.
- **A part's base style leaves the component's own states and joins alone:** a radio themed `background` still fills when checked, an Input's `borderRadius` stays square where a Field group joins it. Write the state (`checked: { … }`) to choose its look yourself.
- **Text on a coloured page:** `text` and `textMuted` are for the boxes most components sit in. A component right on the page takes its own `--ui-text` and `--ui-text-muted` on its root part.
- A state on one part can belong to another element (a switch's `track` when its input is checked). Write it on the part you want to change: the theme finds the element that carries the state.

### 5. Code on a part

`use` runs a function on a part's element when it appears; what it returns runs when it goes. It is for what CSS can't do (a ripple, a refracting lens).

```ts
const theme = {
  button: {
    root: { use: (el) => attachRipple(el) },
    variant: { ghost: { root: { use: false } } },
  },
} satisfies UiTheme
```

`use: false` in a variant turns the base part's hook off for it. Don't use `use` to set styles.

### 6. First paint

Built in, so add nothing for it: in a client-rendered app the provider keeps its content hidden until the whole theme is ready, so the default look never shows first; on the server the theme's CSS is in the HTML; a theme switch keeps the old theme until the new one is whole. Don't add a loading gate, a `v-if` or a `<style>` copy of the theme.

Yours, because it happens before the app runs:

- **In a browser-only app, a theme beyond seeds is wrapped in `defineTheme()`** (see [the object](#the-object)). Without it the provider's content waits, hidden, for a download on the first visit, and development logs a hint. Seeds alone, or server rendering, don't need it.
- **The theme is there at the first render.** A constant, or a saved one read before `mount()` (synchronously, or awaited first). A theme fetched after mount shows the default, then swaps.
- **The page colour before the app mounts.** `--ui-background` isn't set outside the provider, so a theme whose page isn't white flashes white. Put the same colours in `index.html`: `<style>html { background: #fff } @media (prefers-color-scheme: dark) { html:not([data-theme='light']) { background: #0d1117 } } html[data-theme='dark'] { background: #0d1117 }</style>`, and a `theme-color` meta per scheme with the same colours. Once the app runs, `useColorScheme({ themeColor: true })` keeps those metas on the page's colour, through scheme switches and under a modal's backdrop; don't write them yourself.
- **A saved light or dark choice** is set on `<html>` by a small script in the head: copy it from the [`useColorScheme` reference](../vael-ui/references/composables/useColorScheme.md).
- **A custom font** is self-hosted and preloaded (`<link rel="preload" as="font" type="font/woff2" crossorigin>`), or the first paint is in the fallback.

## Make it look designed

When the look is yours to choose, this is how to choose it. In every other case it is a check on the values you were given: say where one breaks a rule here (a hover that shifts the layout, glass with no fallback) and fix that, without adding what wasn't asked for. From Emil Kowalski's design engineering, cut down to what a theme object can say.

- **One personality, every value.** When the look is yours to choose, name it in a word before the first key: crisp, soft, playful, editorial. When it's theirs, it is already named: keep to it. Radius, shadow, weight and motion then say the same thing. A pill button with a hard shadow and a bouncy spring reads as three themes. The motion half is `motion` on `ConfigProvider` (`vael-motion`): crisp is fast and still, playful may bounce.
- **Shadow lifts, border divides.** What floats (cards, popovers, dialogs) gets its depth from `panelShadow`: two or three soft, low-alpha layers, not one dark one, and not a border added to fake depth. Borders are for structure and state: a field, a divider, selected, focus. Shadows hardly show in dark: lift with a lighter `surface` or a `border` there.
- **A state changes paint, never size.** `hover`, `selected` and `checked` change a colour, a shadow or a transform. A `borderWidth`, `fontWeight`, `padding` or `fontSize` in a state moves the neighbours: a bold selected tab shifts the whole strip. A thicker edge is `boxShadow: 'inset 0 0 0 2px var(--ui-primary)'`.
- **Hover is extra.** A theme's `hover` shows only where a pointer can hover, so a phone never sees it. What it tells people must also be there at rest, in `active` or in `focus`. Rows of a menu, select, table or tree already share one sliding highlight: don't give them a `hover` background.
- **Press is built in.** A Button shrinks to 0.97 while pressed. Change it with `button: { root: { '--ui-button-press-scale': '0.96' } }`, never under 0.95; `1` holds it still. Your own pressable part takes `active: { scale: '0.97' }`.
- **Motion in a state is small, fast and named.** Controls already ease their own colours and press. A `transition` on a part replaces that list, so write one only for a value you add, name each property (never `all`) and use the tokens: `transition: 'translate var(--ui-duration-press) var(--ui-ease-out)'`. A colour takes 100 to 160ms and nothing in a state takes over 300ms. Never `ease-in`, never from `scale: 0`. What moves gets `reducedMotion: { translate: 'none' }`. What people touch hundreds of times a day (rows, tabs, menu items) changes colour only.
- **Type.** Start from the system stack in `fontFamily`; a custom face needs a reason. Large titles take tighter tracking and line height (`letterSpacing: '-0.02em'`), body text stays near `0`. Uppercase labels widen: add `letterSpacing: '0.02em'` and check the longest one still fits. Leave field text sizes to `fontSize` and `size`: under 16px a focused field zooms the page on an iPhone (`preventFocusZoom()` or `--ui-touch-font-size`, in `vael-ui`'s setup).
- **Don't shrink what people press.** A restyle keeps a control's box: no `height`, `width` or smaller `padding` on a root to make it look lighter. Change the paint. Density is `size` on `ConfigProvider`.
- **Glass needs a floor.** A translucent part with `backdropFilter` gets a `reducedTransparency` block with a solid `background` and `backdropFilter: 'none'`, and a `highContrast` border. Never one translucent layer on another, and text on it still reaches 4.5:1 over the busiest thing behind it.

### Corners inside corners

A shape inside a rounded shape shares its centre of curvature: **outer radius = inner radius + the gap between them.** A button in a pill, a field in a card, a card in a dialog.

- Write the inner from the outer, so both move with `radius`: `borderRadius: 'calc(var(--ui-radius) - 4px)'` on a part that sits 4px inside a `var(--ui-radius)` box.
- A round button at the end of a pill sits the same gap from the pill's top, bottom and end. Let the button set the height (pill = button + 2 × gap), pad the pill by that gap on every side, and give the text side a few pixels more. A field taller than the button breaks it: the button then sits further from the top than from the end.
- When the gap is larger than the outer radius, the inner corner is free: square it, or keep the part's own.
- The same holds for a focus ring or an outline: its radius is the element's plus the offset.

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
| A `hover` style never shows on a phone | Nothing: hover is for pointers that can hover | Put what it tells people in `active` or `focus` too |
| A part's fill or border doesn't show | Nothing: buttons paint their box on a layer of their own, and the theme already writes there | Check the state or variant name instead |

## Check before you finish

1. `vue-tsc` passes: the theme is `satisfies UiTheme`, or `defineTheme()` when a browser-only app's theme goes beyond seeds.
2. Look at it in light and in dark, with real content: fields filled in, a select open, a dialog open, a disabled and an invalid control.
3. Body text against `surface` and `background` reaches 4.5:1; `primary` against its own text does too.
4. Keyboard focus is still visible on every control you restyled.
5. No dev-console warnings from `[vael-ui theme]`.
6. Every nested corner is concentric: measure the gaps around a control in a pill or a card, top, bottom and end, and they match.
7. Try the worst content: the longest label in a button and a tab, an empty list, a count of 1 and of 1,284. Nothing wraps, clips or pushes a neighbour.
8. Hover, select and check each restyled control: nothing next to it moves.
9. Reload with the cache off, in light and in dark: no white page, default look or fallback font before the theme.
10. On a phone, or say that it wasn't checked on one: tap a control with a `hover` style and nothing sticks; focus a field and the page doesn't zoom.

## Output

Write the theme. Then, in a few lines: which rung of the ladder it stopped at and why, what you chose for dark and what you left to flip, where each value came from (the request, the reference, the app), what you left at its default because nothing said otherwise, and anything the theme can't say.
