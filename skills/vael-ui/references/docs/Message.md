# Message

An inline banner for status text: info, success, warning, or error.

```ts
import { Message } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `icon` `<span>`: #icon
  - `content` `<div>`
    - `title` `<p>`
    - `description` `<div>`: #default
  - `actions` `<div>`: #actions
  - `close` `<button>`

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`title` | `string \| undefined` |  | Bold heading above the default slot content.
`variant` | `'default' \| 'success' \| 'warning' \| 'info' \| 'error' \| undefined` | `'default'` | Color variant; sets the icon and border.
`appearance` | `"default" \| "bare" \| undefined` | `'default'` | `'bare'` drops the border, background and padding, leaving only the icon and colored text. Use it inline, such as for form field validation, instead of as a standalone banner.
`closable` | `boolean \| undefined` | `false` | Renders the built-in dismiss button.
`beforeClose` | `BeforeClose<MessageCloseReason> \| undefined` |  | Runs before the message closes. Return `true` to close it, `false` to keep it open, or a promise of either, like `() => confirmAction(…).result`. `v-model` stays `true` while the promise is pending.
`forceMount` | `boolean \| undefined` | `false` | Keeps it mounted while closed, toggled with `v-show`, so its content keeps its state. It opens and closes with its own motion, as without it.
`motion` | `MessageMotion \| undefined` | `true` | How it comes and goes. `false` shows and hides it at once. An object moves it your way: values for the `root` part (`{ exit: { root: { opacity: 0, x: 24 } } }`), `{ spring }`, or `enter` / `leave` hooks for your own library. Its space opens as it enters, and closes after it leaves.
`showIcon` | `boolean \| undefined` | `true` | Shows the leading status icon (or the `#icon` slot).
`role` | `"status" \| "alert" \| undefined` |  | Defaults to `'alert'` for `'error'` and `'warning'`, `'status'` otherwise.
`ui` | `Partial<{ root: UiPartValue; icon: UiPartValue; content: UiPartValue; title: UiPartValue; description: UiPartValue; actions: UiPartValue; close: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`open` | `boolean \| undefined` | `true` | Whether the message is shown.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `any` | Description body, under the optional title.
`icon` | `any` | Replaces the default status icon.
`actions` | `any` | Trailing action row, before the close button.

## Events

Name | Type | Description
--- | --- | ---
`open-change` | `[value: boolean, details: MessageOpenChangeDetails]` | Fires before the model flips to false; `details.cancel()` vetoes the close.
`update:open` | `[value: boolean]` | Fires when `open` changes (`v-model:open`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element (null while closed unless `forceMount`).
`close` | `() => void` | Closes the message, running `@open-change` and `beforeClose` first.
`isClosing` | `boolean` | `true` while a `beforeClose` close is pending.
`cancelClose` | `() => void` | Cancels a close pending in `beforeClose` and keeps the message open.

## Motion

`motion` takes `MessageMotion` (exported from `'vael-ui'`); `false` turns it off. Message coming and going: values or hooks for `root`.

- Parts: `root`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `targets`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

