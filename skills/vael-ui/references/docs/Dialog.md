# Dialog

A modal overlay that interrupts the page until the user responds or dismisses it.

```ts
import { Dialog } from 'vael-ui' // or 'vael-ui/vapor'
```

The backdrop's colour is `--ui-overlay` (set it on `:root` or on the Dialog); a `background` on `ui.overlay` doesn't change it. The body's padding under a header comes from a layered `.ui-dialog-header + .ui-dialog-body` rule: an unlayered class on `ui.body` overrides it. In a `<style scoped>` block, write it as `:deep(.x-body)` or put it in a global stylesheet: Vue adds the scope attribute only to a child component's root, never to the Dialog's teleported body, so a plain scoped `.x-body` never matches.

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- (no `ui` key) `<div>` `.ui-dialog`: teleported to `body`, takes a plain scoped class
  - `overlay` `<div>`: takes a plain scoped class
  - `panel` `<div>`: takes a plain scoped class, gets your `class`
    - `maximize` `<button>`: takes a plain scoped class
    - `close` `<button>`: takes a plain scoped class
    - `header` `<header>`: takes a plain scoped class, #header
      - `title` `<h2>`: takes a plain scoped class, #title
      - `description` `<p>`: takes a plain scoped class
    - `body` `<div>`: takes a plain scoped class, #default
    - `footer` `<footer>`: takes a plain scoped class, #footer

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-dialog-t` | unset |

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`title` | `string \| undefined` |  | Renders the default header and wires `aria-labelledby` automatically.
`role` | `"dialog" \| "alertdialog" \| undefined` | `'dialog'` | Use `'alertdialog'` for urgent messages that need a response, such as confirmations. Screen readers announce it more assertively.
`size` | `'sm' \| 'md' \| 'lg' \| undefined` | `'md'` | Panel width: `'sm'` is 22rem, `'md'` is 28rem, `'lg'` is 38rem.
`modal` | `boolean \| undefined` | `true` | `false` turns off the overlay, scroll lock, focus trap and the inert page behind it, and a dialog you press or focus comes to the front of the other open ones. Escape-close, layer stacking, focus on open and focus return still apply.
`ui` | `Partial<{ overlay: UiPartValue; panel: UiPartValue; header: UiPartValue; title: UiPartValue; description: UiPartValue; body: UiPartValue; footer: UiPartValue; maximize: UiPartValue; close: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`origin` | `"center" \| "trigger" \| undefined` | `'center'` | `'trigger'` zooms the panel out of the element that opened it, and back into it on close, for a dialog that expands from a card or a button. Centred dialogs only.
`closeOnEsc` | `boolean \| undefined` | `true` | Escape key closes the panel.
`closeOnHistoryBack` | `boolean \| undefined` | `false` | The browser or mobile back action closes the panel instead of leaving the page. Opening pushes a history entry, and any other close removes it.
`beforeClose` | `BeforeClose<DialogCloseReason> \| undefined` |  | Runs before the dialog closes. Return `true` to close it, `false` to keep it open, or a promise of either, like `() => confirmAction(…).result`. The dialog stays open while the promise is pending.
`forceMount` | `boolean \| undefined` | `false` | Keeps it mounted while closed, toggled with `v-show`, so its content keeps its state. It opens and closes with its own motion, as without it.
`teleportTo` | `string \| undefined` |  | Teleport target: a CSS selector. Wins over `container` either way.
`scrollFade` | `boolean \| undefined` | `true` | Masks the panel's top/bottom edge as its content scrolls under it, signaling there's more.
`description` | `string \| undefined` |  | Muted line under the title; wires `aria-describedby` automatically.
`container` | `DOMTarget \| undefined` |  | Scopes the panel to an element instead of the viewport. The overlay, scroll lock and modality apply only inside it. It's also the teleport target unless you set `teleportTo`.
`position` | `'top' \| 'right' \| 'bottom' \| 'left' \| 'center' \| undefined` | `'center'` | Where the panel anchors in the viewport.
`initialFocus` | `(() => HTMLElement \| null \| undefined) \| undefined` |  | Returns the element to focus on open. Return `null` or `undefined` to focus an `[autofocus]` element, else the first control in the body or footer.
`showClose` | `boolean \| undefined` | `true` | Shows the built-in close button (×). Hide it when the footer carries the only sensible actions.
`flush` | `boolean \| undefined` | `false` | `true` removes edge padding: a `top`/`bottom` Dialog sits flush to the viewport edge instead of floating (a Drawer's always does).
`closeOnOverlay` | `boolean \| undefined` | `true` | Clicking the overlay closes the panel. Has no effect when `modal` is `false` (no overlay to click).
`scrollTarget` | `DOMTarget \| undefined` |  | Element to scroll-lock while open. Defaults to `container`; pass the inner scroller when the container itself doesn't scroll.
`maximizable` | `boolean \| undefined` | `false` | Adds a maximize/restore toggle to the header, filling the viewport when active.
`motion` | `DialogMotion<N> \| undefined` |  | How it moves: `false` for instantly, `{ spring }` to retime the built-in motion, states by part (`initial: { panel: { … } }`), your `targets`, or `enter`/`leave` hooks for a library. Unset, it follows the nearest ConfigProvider's style.
`open` | `boolean \| undefined` | `false` | Whether the dialog is open.
`maximized` | `boolean \| undefined` | `false` | Whether the panel fills the viewport. The built-in toggle manages it unless you bind `v-model:maximized`.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ close: () => void; open: boolean; isClosing: boolean; cancelClose: () => void; panelEl: HTMLElement \| null; target: (name: N) => MotionRef; phase: MotionPhase; }` | Body content; receives `close`, `open`, `isClosing`, `cancelClose`, `panelEl`, `target` and `phase`.
`header` | `{ close: () => void; }` | Replaces the default title/description header.
`title` | `any` | The title's content, inside its heading: a long name with `v-truncate` on it, an icon.
`footer` | `{ close: () => void; }` | Action row at the end of the panel.

## Events

Name | Type | Description
--- | --- | ---
`open-change` | `[value: boolean, details: DialogOpenChangeDetails]` | Fires when a close is requested; call `details.cancel()` to keep the dialog open.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).
`after-enter` | `[]` | Fires once it has finished opening.
`after-leave` | `[]` | Fires once it has finished closing.
`update:maximized` | `[value: boolean]` | Fires when `maximized` changes (`v-model:maximized`).

## Exposed

Name | Type | Description
--- | --- | ---
`panelEl` | `HTMLElement \| null` | Panel element (`null` while closed).
`phase` | `MotionPhase` | `'entering' \| 'entered' \| 'leaving' \| 'left'`.
`overlayEl` | `HTMLElement \| null` | Backdrop element. `null` while closed or when `modal` is `false`.
`isClosing` | `boolean` | `true` while a `beforeClose` close is pending.
`close` | `() => void` | Closes the dialog, running `@open-change` and `beforeClose` first.
`cancelClose` | `() => void` | Cancels a close pending in `beforeClose` and keeps the dialog open.
`maximized` | `boolean` | Whether the panel is maximized.

## Motion

`motion` takes `DialogMotion` (exported from `'vael-ui'`); `false` turns it off. Dialog's `motion`, and Drawer's and BottomSheet's: values or hooks for its parts (DialogPart), how it opens and closes (`morph`, `linked`, `exitOrder`, `resize`) and swapped content.

- Parts: `overlay`, `panel`, `header`, `title`, `description`, `body`, `footer`, `maximize`, `close`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `targets`, `morph`, `exitOrder`, `resize`, `onAfterEnter`, `onAfterLeave`, `linked`, `swap`, `direction`, `onAfterSwap`

See the [Motion guide](../guides/motion.md) for what each key does.

