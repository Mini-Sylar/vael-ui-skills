---
name: vael-agent
description: Use whenever adding, changing, reviewing or debugging screens that an AI assistant builds in a Vue app with vael-agent ("vael-agent" or "vael-agent/vapor" imports, `defineCatalog`, `AgentScreen`, a `render_a2ui` tool, or vael-agent in package.json), and when someone asks to let an assistant or chat reply with tables, calendars, dashboards, timelines or settings in a vael-ui app. Covers setup in an existing codebase (finding its agent library, the rows its pages already load, its save code and its views), the shared `defineCatalog` file, the tool and prompt on the server, `AgentScreen` on the page, actions with Undo, the app's own components, screens in a chat, Vapor and lazy loading. Check it before writing a data endpoint, a JSON parser or a component description from scratch.
license: MIT
metadata:
  author: Mini-Sylar
  version: 1.0.0
---

# vael-agent `vael-agent@0.0.1`

vael-agent lets an AI assistant in a Vue app reply with screens people can use: a table they can sort, a calendar they can drag, a settings form that saves. The model writes each screen as [A2UI](https://a2ui.org) JSON through a `render_a2ui` tool. `AgentScreen` renders it with vael-ui and the app's own components, fills it with rows from the app's own API calls and runs the app's save code on actions. The model never receives rows.

The whole API is one function and one component:

| Export | Import from | Used on |
| --- | --- | --- |
| `defineCatalog()` | `vael-agent` | a shared file: describes the app's data, actions and components |
| `catalog.tool`, `catalog.check`, `catalog.prompt()` | (on its result) | the server: the tool, its handler and the system prompt |
| `AgentScreen` | `vael-agent` (`vael-agent/vapor` in Vapor) | the page: renders one screen |

vael-agent has no model layer. Use the agent library the app already has: TanStack AI, the OpenAI or Anthropic SDK, AG-UI, or anything that can call a tool. Peers: `vael-ui >=0.6.0`, `vue >=3.5`.

## Hard rules

1. **Rows never reach the model.** Don't put records, counts or totals in the prompt, the tool result or the chat history. The tool result is `catalog.check`'s result and nothing else.
2. **Rows come from the app's existing API calls.** Pass `AgentScreen` the arrays the page already loads (from TanStack Query, Pinia or a composable), so the app's permission checks apply. Don't add an endpoint that reads tables directly.
3. **Describe each source once, in `defineCatalog`.** Field kinds are `'text'`, `'number'`, `'boolean'`, `'date'`, `'money'` or `'percent'`. For a field with a short list of values, give the list instead: the model filters with those values.
4. **Every action the page handles is listed in `actions`.** Name it and say which values it takes. The model only uses listed actions.
5. **Actions reuse the app's save code.** The `@action` handler calls the same API client and mutations as the app's own pages. A change people can reverse gets Undo in a toast, with no confirm dialog. When the handler resolves, `AgentScreen` reloads its rows. An Undo runs later, so it refreshes the app's rows the way the app already does (for example by invalidating the query), and the screen follows.
6. **Import the shared file on both sides.** The server uses `catalog.tool`, `catalog.check` and `catalog.prompt()`; the page passes `catalog` to `AgentScreen`. The checks and the prompt load on first use, so the page never downloads them.
7. **App components take IDs and options.** The model writes their props as JSON. The component loads its own data the way it does elsewhere in the app.
8. **Import `AgentScreen` directly.** It loads its renderer, the A2UI library and each vael-ui component the first time a screen needs them, so don't wrap it in `defineAsyncComponent`. The server can import `vael-agent` too.
9. **Don't parse or edit the screen JSON yourself.** Pass the tool call's `arguments` string straight to `:args`: `AgentScreen` parses it while it streams. To change a screen, the model calls the tool again with the same `surfaceId`.

## Set up in an existing app

### 1. Read the app

- **The agent library and the chat route.** Search for `@tanstack/ai`, `openai`, `@anthropic-ai/sdk`, `@ag-ui`, `useChat`, `toolDefinition`. If the app has no agent yet, ask which library and model to use before adding one.
- **The rows its pages already load.** Find the composables, query hooks or stores behind its lists (for example `useBookings()`). These become `AgentScreen`'s `data`.
- **How it saves changes.** Find the API client and the mutations behind each save. The action handler calls these.
- **Views worth registering.** Find calendars, boards, lists and detail panels. When a request is about one record, such as one room's bookings, the app's own view for it is usually the best answer.
- **VDOM or Vapor.** Check for `vapor` in `<script setup>` tags or the `vapor` resolve condition in the Vite config.

### 2. Install

```sh
pnpm add vael-agent
```

### 3. Describe the app

```ts
// shared/catalog.ts: imported by the server and the page
import { defineCatalog } from 'vael-agent'

export const catalog = defineCatalog({
  sources: {
    bookings: {
      description: 'One row per stay.',
      fields: {
        id: 'text',
        guest: 'text',
        room: ['Garden 1', 'Garden 2', 'Sea view', 'Loft'],
        status: ['pending', 'confirmed', 'checked-in'],
        checkIn: 'date',
        checkOut: 'date',
      },
    },
  },
  actions: {
    confirmBooking: 'Confirms a pending booking. Values: id.',
    changeStay: "Changes a booking's dates. Values: id, checkIn, checkOut.",
  },
  // Optional: the app's own components, and anything else the model must know.
  components: {
    RoomCalendar: {
      description: "One room's bookings on a calendar, with drag to move a stay.",
      props: { room: 'text', view: ['week', 'month'] },
      required: ['room'],
    },
  },
  instructions: 'Call rooms by their names. Never show guests’ phone numbers.',
})
```

Field names must match the keys of the rows the page passes in. Dates are `YYYY-MM-DD` strings.

### 4. Give the model the tool and the prompt

```ts
// TanStack AI
import { chat, toolDefinition } from '@tanstack/ai'
import { catalog } from '../shared/catalog'

const renderScreen = toolDefinition(catalog.tool).server(catalog.check)

chat({
  adapter,
  messages,
  systemPrompts: [await catalog.prompt({ locale: 'en' })],
  tools: [renderScreen],
})
```

`catalog.tool` is plain JSON Schema (`name`, `description`, `inputSchema`). With the OpenAI SDK, pass `{ type: 'function', function: { name, description, parameters: inputSchema } }`, and with the Anthropic SDK `{ name, description, input_schema: inputSchema }`. In both, run `await catalog.check(args)` when the model calls the tool and return the result.

`catalog.prompt({ locale, today })` returns a string. `today` defaults to the server's date.

### 5. Render screens on the page

```vue
<!-- AgentScreenCard.vue: one per render_a2ui tool call -->
<template>
  <AgentScreen
    :catalog="catalog"
    :args="call.arguments"
    :data="{ bookings }"
    :components="{ RoomCalendar }"
    @action="save"
  />
</template>

<script setup lang="ts">
import { toast } from 'vael-ui'
import { AgentScreen } from 'vael-agent'
import { catalog } from '../shared/catalog'
import RoomCalendar from '@/components/RoomCalendar.vue'

defineProps<{ call: { arguments: string } }>()
const emit = defineEmits<{ unhandled: [text: string] }>()

const { data: bookings } = useBookings() // the rows the app already loads

async function save(name: string, values: Record<string, any>) {
  if (name === 'confirmBooking') {
    await api.confirmBooking(values.id)
    return toast('Booking confirmed', {
      action: { label: 'Undo', onClick: () => api.unconfirmBooking(values.id) },
    })
  }
  // Anything the page doesn't run goes back to the model.
  emit('unhandled', `(I used the screen: ${name} ${JSON.stringify(values)})`)
}
</script>
```

`AgentScreen` props:

- `catalog`: the result of `defineCatalog`.
- `args`: the tool call's arguments, as streaming text or a parsed object.
- `data`: each source's rows. Give an array, or a function that loads it; a function receives `{ where }`, the query's filters, for large tables. A misspelled source name fails the typecheck. When an array is replaced or a reactive array changes, the screen updates.
- `components`: the app's Vue components under the names in `defineCatalog`.
- `@action`: `(name, values)`. A misspelled action name fails the typecheck. When the handler resolves, the screen reloads its rows.

### 6. Screens in a chat

Render one card per `render_a2ui` call, under the message that made it. Keep only the latest screen mounted: fold earlier cards to their title with a vael-ui `Collapsible` and remove `AgentScreen` while folded; opening one renders it again with fresh rows. To expand a card, open it in a `maximized` `Dialog` with a shared `v-animate` `layoutId`, and return focus to the expand button in the Dialog's `@after-leave`. The root component's `title` is the screen title for the folded row.

### 7. Vapor apps

Import from `vael-agent/vapor`. If the Vite config resolves the `vapor` condition, as vael-ui's Vapor setup does, `vael-agent` resolves to the Vapor build on its own.

## What the model can build

Every vael-ui component, with its props, `v-model`s and events, plus page parts: `Page` (the root, with `title`, `description` and `width`), `Panes` and `Pane`, `NavList`, `ListItem`, `EmptyState`, `Stat`, `Show`, `Chart` (vael-ui's Chart from one bound list: `type` bar, line, area, pie or donut, `x`, `y`, `names`, `stacked`, `horizontal`, `referenceLines`; it needs `@tanstack/charts` installed in the app), and `Canvas` with `Bar`, `Label` and `Line` marks for timelines, Gantt charts and heatmaps.

`catalog.check` checks the shape against the catalog, then the design rules: the root is a `Page`; one title and one primary button; narrow width for forms and settings; no error before input; danger buttons inside a confirm dialog; no card inside a card; actions on a selection stay disabled until there is one. Queries may only name sources from `defineCatalog`.

## Check your work

1. Typecheck and lint the app with its own commands.
2. Ask the assistant for a table, a calendar, a timeline and a settings screen. Each renders, fills with rows and shows no check errors in the chat.
3. Sign in as a person with fewer permissions and repeat a request. The screen shows only that person's rows.
4. Run each action from a screen. The change saves, the app's other pages show it, and Undo restores it.
5. Check the production build: the entry chunk doesn't include `@a2ui`; the renderer is its own chunk.
6. Search the prompt, tool results and stored chat history for record values. None appear.
