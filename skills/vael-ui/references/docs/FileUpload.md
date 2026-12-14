# FileUpload

A drop zone and file list for picking files, with validation and progress.

```ts
import { FileUpload } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parts

Each `ui` key, its element and what sits inside it. Only the parts marked "takes a plain scoped class" carry your scoped-CSS id; every other part needs `:deep()` from an element of yours around it.

- `root` `<div>`: root, takes a plain scoped class, gets your `class`
  - `dropzone` `<div>`: #default
    - (no `ui` key) `<Button>`
  - (no `ui` key) `<input type="file">` `.ui-file-upload-input`
  - `list` `<ul>`
    - `item` `<li>`: #item
      - `remove` `<button>`

## CSS variables

Set them on the component (its `class` or `ui.root`) or any element around it.

Variable | Default | Description
--- | --- | ---
`--ui-file-upload-gap` | `0.75rem` |

## Props

Name | Type | Default | Description
--- | --- | --- | ---
`accept` | `string \| undefined` |  | Native `accept` syntax: `.pdf`, `image/png`, `image/*`, comma-separated.
`capture` | `boolean \| "user" \| "environment" \| undefined` |  | Native `capture`: opens the camera instead of the picker on mobile. `'user'`/`'environment'` pick the facing side; `true` lets the browser choose.
`multiple` | `boolean \| undefined` | `true` | Accepts several files that add to the list. When `false`, a new file replaces the current one.
`maxSize` | `number \| undefined` |  | Maximum size per file, in bytes. Larger files fire `@reject` with `'maxSize'`.
`maxFiles` | `number \| undefined` |  | Maximum number of files in the list. Files past it fire `@reject` with `'maxFiles'`.
`disabled` | `boolean \| undefined` | `false` | Disables the dropzone, browse button and file input.
`name` | `string \| undefined` |  | Native `name` on the file input.
`motion` | `FileUploadMotion \| undefined` | `true` | How file rows come and go. `false` adds and removes them at once. An object animates them your way: values for the `item` part (`{ initial: { item: { opacity: 0, y: 6 } } }`), `stagger`, or `enter` / `leave` hooks for your own library.
`ui` | `Partial<{ root: UiPartValue; dropzone: UiPartValue; browse: UiPartValue; list: UiPartValue; item: UiPartValue; remove: UiPartValue; }> \| undefined` |  | Class and style overrides for each part.
`files` | `File[] \| undefined` | `[]` | Accepted files.
`form` | `string \| undefined` |  | The `id` of the `<form>` the control belongs to, when it sits outside it.

## Slots

Name | Type | Description
--- | --- | ---
`default` | `{ isDragOver: boolean; browse: () => void; }` | Custom dropzone content; the dropzone keeps its drag-and-drop handling. Receives `isDragOver` and `browse`.
`item` | `{ file: File; remove: () => void; index: number; }` | Replaces one file row's content; the library keeps the `<li>`.

## Events

Name | Type | Description
--- | --- | ---
`add` | `[files: File[]]` | Fires with the files accepted from a pick, a drop or a paste.
`remove` | `[file: File]` | Fires when you remove a file from the list.
`reject` | `[{ file: File; reason: FileRejectReason; }]` | Fires for each file that `accept`, `maxSize` or `maxFiles` rejects, with the reason.
`update:files` | `[value: File[]]` | Fires when `files` changes (`v-model:files`).

## Exposed

Name | Type | Description
--- | --- | ---
`el` | `HTMLElement \| null` | Root element.
`dropzoneEl` | `HTMLElement \| null` | Dropzone element.
`inputEl` | `HTMLInputElement \| null` | Native file input.
`listEl` | `HTMLElement \| null` | File list element (`null` until the first file is added).
`browse` | `() => void` | Opens the native file picker (no-op while disabled).

## Motion

`motion` takes `FileUploadMotion` (exported from `'vael-ui'`); `false` turns it off. FileUpload's rows: values or hooks for `item`, and the list's `stagger` and `leaving`.

- Parts: `item`
- Keys: `spring`, `duration`, `easing`, `initial`, `exit`, `enter`, `leave`, `stagger`, `leaving`, `appear`, `onAfterEnter`, `onAfterLeave`

See the [Motion guide](../guides/motion.md) for what each key does.

