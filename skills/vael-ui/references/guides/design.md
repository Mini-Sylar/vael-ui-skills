# Design on the theme you have

For "make this look good", "polish this page", "it feels off". The answer is in your own markup and CSS: layout, spacing, hierarchy and states. It is not a new theme.

**Keep the theme.** vael-ui's default theme is a finished design, and so is whatever theme the app already has. Don't add a `theme` to `ConfigProvider`, change its keys, or override a `--ui-*` variable to make something look better. A different look for the whole app (a rebrand, a visual style, dark mode that looks wrong) is a request of its own: the `vael-theme` skill.

**Assist the design, don't replace it.** When you're given a screen to look at, it is someone's design. Fix what the first group below calls a defect and leave the rest as it is: their layout, their spacing, their colours, their copy. Don't restyle it, and don't add what wasn't there: a gradient, a shadow, an icon, an accent colour, a badge, an extra section, an animation. A bigger change you think would help is a sentence in your reply, made only if they say yes. Never suggest a colour, a font or a radius they didn't ask about. You design freely only when asked to: "come up with a layout", "you choose".

The checks come from Emil Kowalski's design engineering, cut down to what applies to an app built on vael-ui. They are in two groups, and the split matters.

## Fix these wherever you see them

Each is a defect, not a taste. Fixing one changes nothing about the design's look.

- **A neutral colour written as a hex.** Your own boxes, text and lines use `var(--ui-surface)`, `var(--ui-muted)`, `var(--ui-text)`, `var(--ui-text-muted)` and `var(--ui-border)`. They then match the components beside them and follow dark mode.
- **Two primary actions in one view.** One `variant="primary"` Button; the rest are `secondary`, `outline` or `ghost`. Two primaries compete, and neither wins.
- **A state that changes size.** Hover, selected and checked change a colour, a shadow or a transform. A border width, font weight or padding that changes moves the neighbours.
- **Hover that sticks or hides something.** Your own `:hover` rules go inside `@media (hover: hover) and (pointer: fine)`, and nothing is told by hover alone: a phone has none. A list's hover is `v-hover-indicator`, not a row background.
- **Corners that aren't concentric.** Outer radius = inner radius + the gap between them: `border-radius: calc(var(--ui-radius) + 0.5rem)` on a box that pads a `var(--ui-radius)` control by `0.5rem`. Large surfaces use `var(--ui-radius-surface)`.
- **Spacing with no system.** 13px here and 7px there become the steps the page already uses (4, 8, 12, 16, 24, 32px). The gap inside a group stays smaller than the gap between groups, and the page keeps one left edge.
- **A border faking depth, or a shadow on a flat row.** What floats over the page takes `box-shadow: var(--ui-panel-shadow)`; a border is for structure and state.
- **Something hand-built that ships.** A bare `<label>` around an `Input` is a `Field`; a clickable `div` is a `Button`. They bring the label wiring, focus and press.
- **A control stretched past its options.** A `SelectButton` or attached `ButtonGroup` across a whole column, its options bunched at the start and a dead strip after them, is broken. A grid cell or flex column stretches what you put in it: keep the control its own width (`justify-self: start`). Full width only when every segment grows with it.
- **Numbers that jump as they change:** `font-variant-numeric: tabular-nums`.
- **Text that breaks its box.** Wrap what identifies a thing (a name, a title). Truncate secondary text at the end, with the full value in a tooltip. A file name, path or ID whose end tells it apart truncates in the middle: `v-truncate.middle`. Never truncate a number, an amount or a date. "1 changes" is a bug: plural by count.
- **Content that jumps when it loads:** `Skeleton` in the shape of what's coming.
- **Smaller padding for density.** Density is `size` on `ConfigProvider` or on the component.

## Only when you're asked to design

These change how the screen looks. On someone's design they are suggestions for your reply, not edits.

- **Hierarchy before size.** Rank text by colour (`--ui-text` over `--ui-text-muted`) and weight first. Reach for a larger size last.
- **Large titles tighten:** `letter-spacing: -0.02em`, a line height near 1.1, `text-wrap: balance`. Body text takes `text-wrap: pretty`.
- **An edge on an image is pure black or white:** `outline: 1px solid rgb(0 0 0 / 0.1); outline-offset: -1px`, white at the same alpha in dark. A tinted grey reads as dirt on the picture.
- **Centre by eye where the box lies.** A play triangle, a chevron or an icon beside text often needs a pixel of offset to look centred.
- **Motion.** Nothing gets motion it didn't have: no `AnimatedNumber` in place of plain text, no entrance, no hover lift. If it was asked for, run the gate in `vael-motion` first.

## Before calling it done

Look at it in light and in dark, with the worst content it can get and at its narrowest ([Test it](../../SKILL.md#6-test-it)), and on a phone ([Phones and installed apps](./phones-and-pwa.md)). Then say in a line or two what you fixed and why, and what you noticed but left alone.
