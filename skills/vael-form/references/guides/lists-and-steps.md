# Lists, steps and unions

Nothing registers or unregisters: values live in the form, not in the inputs.

## Lists

A list's rows and operations live on its field:

```vue
<script setup lang="ts">
import { nextTick } from 'vue'
import { z } from 'zod'
import { useForm } from 'vael-form'
import { Button, Field, Input } from 'vael-ui'

const { field, handleSubmit } = useForm({
  schema: z.object({
    members: z
      .array(z.object({ name: z.string().min(2), email: z.email() }))
      .min(1, 'Add at least one member'),
  }),
  defaultValues: { members: [{ name: '', email: '' }] },
  onSubmit: (values) => api.invite(values.members),
})
const members = field('members')

async function add() {
  members.push({ name: '', email: '' })
  await nextTick()
  document.getElementById(members.items.at(-1)!.field.name.id)?.focus()
}
</script>

<template>
  <form novalidate @submit="handleSubmit">
    <fieldset v-bind="members.attrs">
      <legend>Members</legend>
      <div v-for="item in members.items" :key="item.key">
        <Field label="Name" :error="item.field.name.error">
          <Input v-model="item.field.name.value" v-bind="item.field.name.attrs" />
        </Field>
        <Field label="Email" :error="item.field.email.error">
          <Input v-model="item.field.email.value" v-bind="item.field.email.attrs" type="email" />
        </Field>
        <Button variant="ghost" :aria-label="`Remove member ${item.index + 1}`" @click="members.remove(item.index)">×</Button>
      </div>
    </fieldset>
    <p :id="members.attrs.errorId">{{ members.error }}</p>
    <Button variant="outline" @click="add">Add member</Button>
    <Button type="submit">Send invites</Button>
  </form>
</template>
```

- `items`: `{ key, index, field }`. `item.key` is stable through edits, moves and removals: always the `v-for` key. Touched and edited state, and a row's server errors, follow the row.
- Operations: `push`, `insert(index, value)`, `remove(index)`, `move(from, to)`, `swap(a, b)`, `replace(values)`, `clear()`. Each counts as an edit of the list (reported to `watch`, list touched) and clears the list's own server error. To change one row: `setValue('members.2', row)`; to prepend: `insert(0, row)`.
- The list's own error (`.min(1, …)`) is `errors.members` / `members.error`. Show it accessibly as a checkbox group's: `members.attrs` on a `<fieldset>` (or `role="group"`) around the rows, named by a `<legend>`, and the error in `<p :id="members.attrs.errorId">`. A failed submit then focuses the first row's first enabled control, or the empty list's wrapper itself, and a screen reader reads the error. Don't add `role="alert"`.
- To focus a just-pushed row: `await nextTick()`, then `document.getElementById(members.items.at(-1)!.field.name.id)?.focus()`. The row's input carries that id through `v-bind="item.field.name.attrs"`.
- `errors` and `attrs` treat a list as one leaf (`attrs.members` is the list's own): `attrs.members[0]` doesn't exist. Per-row wiring is `item.field.name.attrs` (or ``field(`members.${i}.name`).attrs``). The model's `v-model="row.name"` in a `v-for` over `model.members` writes values, but still take attrs and errors from the row's field. Array methods on a model list (`model.members.value.splice(1, 1)`, `push`, `sort`) are list operations like these, keys and all, and like them they touch the list, so its own error (`.max(3)`) shows at once.
- `rules` and `validate` paths take `*` for any index: `'members.*.email'`. `showErrors` doesn't: give it the list (`members: 'submit'`, which covers every row) or one row (`'members.0.name'`).
- A row added after a submit (`push`, `insert`) stays quiet until it's left, or until the next submit. Rows from `replace` are new data, not additions: after a submit they show their errors at once.
- A list of checkboxes bound to one array field is not this: that's one field (`v-model="tags"` on each checkbox, `attrs.tags` on the fieldset).

## Steps

A step is a group in the same schema; one form holds all of them.

```ts
const { model, errors, attrs, validate, handleSubmit } = useForm({
  schema: z.object({
    account: z.object({ email: z.email(), password: z.string().min(8) }),
    profile: z.object({ name: z.string().min(2), role: z.enum(['designer', 'engineer']) }),
  }),
  onSubmit: (values) => api.signUp(values),
})
const { account, profile } = model
const steps = ['account', 'profile'] as const
const step = ref(0)
const last = computed(() => step.value === steps.length - 1)

async function next() {
  if (await validate(steps[step.value]!)) step.value++
}
```

```vue
<form novalidate @submit.prevent="last ? handleSubmit($event) : next()">
  <template v-if="step === 0">
    <Field label="Email" :error="errors.account.email">
      <Input v-model="account.email" v-bind="attrs.account.email" />
    </Field>
  </template>
  <template v-else>…</template>
  <Button v-if="step > 0" @click="step--">Back</Button>
  <Button type="submit">{{ last ? 'Create account' : 'Next' }}</Button>
</form>
```

- `validate(group)` checks one group and shows only its errors. It works when the form has no `defaultValues` for that group with Zod 4 (classic), Valibot or ArkType (a required group the data doesn't have yet is checked as an empty object). With Zod Mini, Zod 3 or another library, give each step a default (`account: {}`).
- A step not on the page keeps what was typed. The final submit checks every step.
- `field('profile').valid` tells a step indicator which steps still have problems.
- `errorList` holds only what the user has earned; `allErrors` holds everything, including unreached steps.
- Which step is current is your own `ref`. A step in its own component reads the form with `useFormContext<typeof schema>()`.
- `@submit.prevent` is right here because the handler isn't `handleSubmit` itself; `handleSubmit($event)` still prevents and focuses.

## Unions

A discriminated union has the fields of every branch in `model`, `errors` and `attrs`; the schema validates the active one. A group in the active branch (`card.number`) shows its fields' errors before the data has it, in a list's rows too.

```ts
const schema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('card'), number: z.string().min(12) }),
  z.object({ method: z.literal('bank'), iban: z.string().min(15) }),
])
const { model, attrs, errors } = useForm({ schema, defaultValues: { method: 'card' } })
const { method, number, iban } = model // both branches are there
```

`v-if="method === 'card'"` on the branch's inputs. Values typed in the other branch are kept (switching back restores them); `onSubmit` receives only the active branch with Zod and Valibot, which drop unknown keys; ArkType keeps them.

## A schema that changes

```ts
const schema = ref(schemas.personal)
const form = useForm({ schema })
form.model.kind.watch(({ value }) => (schema.value = schemas[value])) // re-validates the same values
```
