# Chart

Bar, line, area, pie and 23 more chart types from one typed `chart` object, with hover, keyboard, tooltip and motion built in.

```ts
import { Chart } from 'vael-ui/chart' // or 'vael-ui/vapor/chart'; needs `pnpm add @tanstack/charts`
```

Chart has its own entry because it's built on `@tanstack/charts`, an optional peer the app installs. Auto-import and the Nuxt module resolve `<Chart>` there by themselves; never import it from `'vael-ui'`.

**One object.** `:chart="{ type, data, ... }"`; the other keys follow `type` and autocomplete from your rows. Bars, lines and areas take `x` and `y` (a key, a list of keys, or `{ key, label, color }` series; `color` can be a function of value and row), plus `stacked` (bar, area) and `horizontal` (bar). Pie and donut take `name` and `value`. Bars, lines and areas also take `referenceLines: [{ y: avg, label: 'Average' }, { x: today, label: 'Today', color: 'primary' }]`: dashed lines named at their end, out of hover and the arrow keys. Every type takes `format` (values), `xFormat` (x values), `legend`, `grid` and `fill: 'dither'` (Chart's own, not TanStack's: a mask of dots in each mark's colour, so `color` and `--ui-chart-*` set it). The other types and their own fields, each with an exported config type: `scatter`, `heatmap`, `hexbin`; `histogram`, `box`, `violin`, `ridgeline`, `density`; `waterfall`, `candlestick`, `range`, `difference`; `radar`, `radialBar`, `rose`, `gauge`; `treemap`, `sunburst`, `waffle`, `funnel`; `sankey`, `network`, `map` (with `shapes`, GeoJSON, passed as one stable object). They load the first time a chart uses one. Anything else TanStack Charts draws: pass `definition` from `defineChart` instead of `chart`. Past that, for brushing, zooming (`controls`) or the canvas renderer, use TanStack's own `Chart` from `@tanstack/charts/vue`: vael-ui's renderer ignores `controls`, and that chart brings its own tooltip and none of this motion.

**Clicks and linked highlight.** `@select="(e) => open(e.row)"` fires on a click, or Enter or Space on the focused mark; `e` is what the tooltip shows (`title`, `rows`, `points`) plus `row`, your row (undefined for a mark that sums rows, such as a histogram bin). Arrow keys step through x values (clockwise from 12 o'clock on a pie, donut, rose or radar). `v-model:active` is the row whose marks are focused: hover and arrow keys set it, and setting it from outside (a table row's `pointerenter`) lights that row's marks and shows their tooltip.

**Styling.** Series colours are `--ui-chart-1` to `--ui-chart-8` (`--ui-chart-1` follows the brand). Parts go through `ui`. One mark: every mark has `data-series` (the series key, stable across languages: `.ui-chart-line[data-series='ideal'] { stroke-dasharray: 4 4 }`), `data-x` (a pie slice's name) and `data-active` while focused, so `:ui="{ bar: 'data-[x=Fri]:fill-amber-500' }"` or `.ui-chart-bar[data-x='Fri'] { fill: var(--ui-warning) }`. Your own fill: a mark's colour is its SVG `fill` attribute, so any CSS beats it; `fill: url(#stripes)` paints your pattern, `mask: url(#striped)` keeps the series colour and cuts your pattern into it (defs in a hidden `<svg>` of yours). The `#tooltip` slot replaces the tooltip's content and gets the same props as `select` minus `row`. Tooltip words (Median, Total…) come from ConfigProvider `messages.chart`.

**Motion.** `motion` (default on): the entrance plays once in view, new data springs every mark to its place; `{ when, appear, replay, stagger, spring }` retimes it, `false` draws still. `initial` gives a part (`bar`, `line`, `area`, `dot`, `label`, `tick`, `grid`) its own entrance through the motion system, in place of its rise or fade: `:motion="{ initial: { bar: { opacity: 0, y: 8 } }, stagger: 'center' }"`; a theme sets it under `motion.chart`, and `onAfterEnter` runs once it has settled. Past the entrance the springs own each mark's shape; opacity and filter are free for CSS (`.ui-chart-bar[data-active] { filter: brightness(1.1) }`), and `v-animate` on `<Chart>` moves the whole chart. Give every chart an `aria-label`.

```vue
<Chart
  v-model:active="hovered"
  :chart="{ type: 'bar', data: week, x: 'day', y: ['suites', 'doubles'], stacked: true }"
  aria-label="Nights booked by weekday"
  @select="(e) => openDay(e.row)"
/>
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `legend` `<div>`
  - `plot` `<svg>`
    - `band` `<rect>`
    - (no `ui` key) `<g>` `.ui-chart-layer`
      - `tick` `<text>` `.ui-chart-reference-label`
      - `grid` `<line>` `.ui-chart-rule`
      - `dot` `<circle>`
    - (no `ui` key) `<g>` `.ui-chart-focus`
      - `dot` `<circle>`
  - `tooltip` `<div>`: #tooltip

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-chart-1` | `var(--ui-chart-accent, light-dark(#257de0, #338ced))` |
`--ui-chart-2` | `light-dark(#f47230, #e76624)` |
`--ui-chart-3` | `light-dark(#00b894, #00a888)` |
`--ui-chart-4` | `light-dark(#f2a600, #d28e05)` |
`--ui-chart-5` | `light-dark(#ee7fac, #e24d8b)` |
`--ui-chart-6` | `light-dark(#008a17, #0aac23)` |
`--ui-chart-7` | `light-dark(#6a4ce2, #9887ef)` |
`--ui-chart-8` | `light-dark(#ec4647, #eb6263)` |

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`chart` | `ChartConfig<T> \| undefined` |  | The chart: its `type`, the rows and which keys to draw, such as `{ type: 'bar', data: week, x: 'day', y: 'nights' }`. The keys autocomplete from `data`.
`definition` | `ChartDefinition<any, any, any> \| undefined` |  | A TanStack Charts definition from `defineChart`, for anything `chart` can't say: other marks, scales or layouts. It replaces `chart`. Needs `@tanstack/charts` installed for `defineChart`.
`height` | `number \| undefined` | `260` | Height in pixels; the width follows the container.
`motion` | `ChartMotion \| undefined` | `true` | How it moves: the frame first, then bars rising one after another and lines drawing in, once it scrolls into view; on new data, every mark springs from where it is to where it goes. Retime it with `{ stagger: 0.06, spring: 'bouncy' }`; give a part its own appearance with `initial`, such as `{ initial: { bar: { opacity: 0, y: 8 } } }`. `false` draws it still.
`ui` | `Partial<{ root: UiPartValue; plot: UiPartValue; grid: UiPartValue; bar: UiPartValue; line: UiPartValue; area: UiPartValue; dot: UiPartValue; tick: UiPartValue; label: UiPartValue; band: UiPartValue; tooltip: UiPartValue; legend: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`active` | `T \| undefined` |  | The row whose marks are focused, by hover or the arrow keys. Set it to light up a row's marks from outside, such as the table row under the pointer; `undefined` clears it.

## Slots

Name | Type | Description
--- | --- | ---
`tooltip` | `ChartTooltipProps` | The tooltip's content: `title`, `rows` (`label`, `value`, `formatted`, `color`) and `points`.

## Events

Name | Type | Description
--- | --- | ---
`select` | `[event: ChartSelectEvent<T>]` | A mark was clicked, or Enter or Space pressed on it: what its tooltip shows, and its `row`.
`update:active` | `[value: T \| undefined]` | Fires when `active` changes (`v-model:active`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.

## Motion

`motion` takes `ChartMotion` (exported from `'vael-ui'`); `false` turns it off. Chart: each part's appearance in place of its own rise or fade, mark by mark (`stagger`), once it's seen; `spring` also moves every mark to new data.

- Parts: `bar`, `line`, `area`, `dot`, `label`, `tick`, `grid`
- Keys: `spring`, `duration`, `easing`, `initial`, `when`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.
