# Textarea

A multi-line text field that can auto-grow with its content.

```ts
import { Textarea } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `start` `<span>`: #start
  - `textarea` `<textarea>`
  - (no `ui` key) `<span>` `.ui-textarea-display`
    - (no `ui` key) `<span>` `.ui-textarea-display-track`: #display
  - `end` `<span>`: #end
  - (no `ui` key) `<div>` `.ui-textarea-bottom`
    - `bottomStart` `<span>`: #bottom-start
    - `bottomEnd` `<span>`: #bottom-end

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`size` | `"sm" \| "md" \| "lg" \| undefined` | `'md'` | Control size.
`variant` | `"outline" \| "ghost" \| "plain" \| undefined` | `'outline'` | `'ghost'` drops the frame's border and background, like Input's, for a field inline in a row or card; hover fills it and focus brings the border back. `'plain'` drops the whole frame (border, background, padding, hover and focus ring), for a field inside your own frame; keyboard focus still rings the textarea itself.
`disabled` | `boolean \| undefined` | `false` | Disables the textarea and blocks interaction. A disabled parent Field also disables it.
`readonly` | `boolean \| undefined` | `false` | Makes the value read-only while keeping it focusable and selectable.
`invalid` | `boolean \| undefined` | `false` | Standalone override; ORed with the nearest Field's `error` state.
`placeholder` | `string \| undefined` |  | Text shown while the textarea is empty.
`rows` | `number \| undefined` | `3` | Native `rows` attribute; also sets the auto-grow minimum.
`autoGrow` | `boolean \| undefined` | `false` | Grows the textarea to fit its content.
`maxRows` | `number \| undefined` |  | Maximum rows `autoGrow` grows to; unset means no cap.
`motion` | `TextareaMotion \| undefined` |  | How it moves: its appearance (`{ initial: { root: { opacity: 0, y: 4 } } }`) and its states (`{ states: { invalid: { root: { x: [0, -6, 6, 0] } } } }`). `false` turns its own animation off.
`ui` | `Partial<{ root: UiPartValue; textarea: UiPartValue; start: UiPartValue; end: UiPartValue; bottomStart: UiPartValue; bottomEnd: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`modelValue` | `string \| undefined` | `''` | Textarea value. Supports the `.trim` and `.lazy` modifiers.
`inputmode` | `"search" \| "none" \| "text" \| "tel" \| "url" \| "email" \| "numeric" \| "decimal" \| undefined` |  | Hints at the type of data that might be entered by the user while editing the element or its contents

## Slots

Name | Type | Description
--- | --- | ---
`start` | `any` | Inline leading content (centered on the resting height).
`end` | `any` | Inline trailing content (centered on the resting height).
`bottom-start` | `any` | Bottom-left of the action strip, such as an attachment button.
`bottom-end` | `any` | Bottom-right of the action strip, such as a character counter or send button.
`display` | `{ value: string; placeholder: string; focused: boolean; }` | Draws the text yourself, over the textarea's own text and following its wrapping and scroll, for highlighted mentions, tags or syntax. The textarea underneath keeps the caret, selection and screen reader text; its own text is hidden. Give an element `pointer-events: auto` to let it take hover.

## Events

Name | Type | Description
--- | --- | ---
`update:modelValue` | `[value: string]` | Fires when `modelValue` changes (`v-model`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element (the frame around the textarea).
`textareaEl` | `HTMLTextAreaElement \| null` | Native `<textarea>` element.
`parts` | `Record<string, HTMLElement \| HTMLElement[] \| null>` | Its elements by part name, for your own animation; a repeated part is an array.

## Motion

`motion` takes `TextareaMotion` (exported from `'vael-ui'`); `false` turns it off. Textarea: its appearance and states.

- Parts: `root`, `textarea`
- States: `invalid`, `disabled`, `focus`
- Keys: `spring`, `duration`, `easing`, `initial`, `states`, `replay`, `appear`, `onAfterEnter`

See the [Motion guide](../guides/motion.md) for what each key does.

