# useFileDrop

The drag-and-drop and file-picker half of FileUpload. It makes any element a drop target for files from the desktop, tracks whether a drag is over it, and passes the dropped files to `onFiles`. A dropped folder is read through, so `onFiles` gets the files inside it. It counts nested `dragenter` and `dragleave` events, so moving over a child element doesn't flicker the state. It doesn't validate anything: check type, size and count yourself, as FileUpload does with `accept`, `maxSize` and `maxFiles`. Keyboard and touch users can't drag files, so give them a button that calls `browse()`, which opens the file picker and passes the picked files to `onFiles` too. For a picker with no drop target, such as an Upload button, call `useFileDrop({ onFiles })` with no element.

```ts
import { useFileDrop } from 'vael-ui' // or 'vael-ui/vapor'
```

## Parameters

Name | Type | Description
--- | --- | ---
`targetEl` | `Ref<HTMLElement \| null> \| null` | The drop target. The listeners follow it when the ref changes. Leave it out, or pass `null`, for `browse()` alone.
`onFiles` | `(files: File[]) => void` | Receives every dropped file. A drop with no files, such as dragged text, doesn't call it.
`disabled` | `MaybeRefOrGetter<boolean>` | Ignores every drag event while `true`. The browser then handles a drop itself, which usually opens the file in the tab.
`paste` | `MaybeRefOrGetter<boolean>` | Also takes files pasted with Ctrl or Cmd+V while focus is inside the target or the pointer is over it. Default `false`.
`accept` | `MaybeRefOrGetter<string \| undefined>` | The picker's native `accept`, as on FileUpload: `.pdf`, `image/png`, `image/*`, comma-separated. It filters what the picker shows; dropped files aren't checked against it.
`multiple` | `MaybeRefOrGetter<boolean \| undefined>` | `false` lets the picker choose one file, and passes only the first file of a drop or a paste. Default `true`.

## Returns

Name | Type | Description
--- | --- | ---
`isDragOver` | `Ref<boolean>` | `true` while a drag with files is over the target. Other drags, such as selected text, are ignored, and turning `disabled` on clears it.
`browse` | `() => void` | Opens the browser's file picker and passes the picked files to `onFiles`. Call it from a click or a key press: browsers only open the picker for one. It does nothing while `disabled`.
