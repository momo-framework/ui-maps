import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, within } from 'storybook/test'
import { LocationInput, pointOf, pointText } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'

const meta: Meta<typeof LocationInput> = {
  title: 'Maps/LocationInput',
  component: LocationInput,
  args: { label: 'Location of the branch', height: '16rem', disabled: false, invalid: false },
  parameters: docs(`
Picks a point in a form: a click or a drag on the map, a pasted link of Google Maps or Yandex Maps, or two numbers typed by hand.

- \`v-model\` is \`{ latitude, longitude }\` rounded to six places, or \`null\`.
- The cross clears the point.
- Inside \`Field\` it takes the label, the error and \`disabled\` of the field.
`),
  render: args => ({
    components: kit,
    setup: () => ({ args }),
    data: () => ({ point: null }),
    template: `
      <div class="sb-form" style="max-width: 32rem">
        <Field label="Location"><LocationInput v-bind="args" v-model="point" /></Field>
        <span class="sb-code">v-model: {{ point ?? 'null' }}</span>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Filled: Story = {
  render: () => ({
    components: kit,
    data: () => ({ point: { latitude: 40.177628, longitude: 44.512555 } }),
    template: `
      <div class="sb-form" style="max-width: 32rem">
        <Field label="Location"><LocationInput v-model="point" label="Location of the branch" /></Field>
      </div>`,
  }),
}

export const States: Story = {
  render: () => ({
    components: kit,
    data: () => ({ empty: null, locked: { latitude: 40.785, longitude: 43.841 } }),
    template: `
      <div class="sb-form" style="max-width: 32rem">
        <Field label="Location" required error="Pick the entrance on the map"><LocationInput v-model="empty" label="Location of the branch" height="12rem" /></Field>
        <Field label="Location" disabled hint="The branch in Gyumri is closed"><LocationInput v-model="locked" label="Location of the closed branch" height="12rem" /></Field>
      </div>`,
  }),
}

export const Links: Story = {
  parameters: note('`pointOf` reads a point from a link of Google Maps, Yandex Maps or two numbers; `pointText` writes it back. Paste any of them into the field above.'),
  render: () => ({
    components: kit,
    setup: () => ({
      rows: [
        'https://www.google.com/maps/@40.177628,44.512555,17z',
        'https://yandex.ru/maps/?ll=44.512555%2C40.177628&z=17',
        '40.177628, 44.512555',
        'not a place',
      ].map((text) => {
        const point = pointOf(text)
        return { key: text, label: text, value: point ? pointText(point) : 'null', ltr: true }
      }),
    }),
    template: '<DescriptionList :items="rows" :columns="1" />',
  }),
}

export const Typed: Story = {
  parameters: note('Two numbers by hand become a point. A half of a pair turns red when the focus leaves the field and keeps the last point in `v-model`. A disabled field keeps its point.'),
  render: () => ({
    components: kit,
    data: () => ({ point: null as { latitude: number, longitude: number } | null, off: false }),
    template: `
      <div class="sb-form" style="max-width: 32rem">
        <Switch v-model="off">The branch is closed</Switch>
        <Field label="Location" :disabled="off"><LocationInput v-model="point" label="Location of the branch" height="12rem" /></Field>
        <span class="sb-code">{{ point ? point.latitude + ', ' + point.longitude : 'null' }}</span>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const field = canvas.getByRole('textbox', { name: 'Location' })
    const model = canvasElement.querySelector('.sb-code') as HTMLElement
    await userEvent.type(field, '40.785')
    await expect(field).not.toHaveAttribute('aria-invalid', 'true')
    await userEvent.tab()
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(model).toHaveTextContent('null')
    await userEvent.type(field, ', 43.841')
    await expect(field).not.toHaveAttribute('aria-invalid', 'true')
    await expect(model).toHaveTextContent('40.785, 43.841')
    await userEvent.click(canvas.getByRole('switch', { name: 'The branch is closed' }))
    await expect(field).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Clear the point' })).toBeDisabled()
    await expect(model).toHaveTextContent('40.785, 43.841')
  },
}
