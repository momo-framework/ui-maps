import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { onBeforeUnmount, provide } from 'vue'
import { pluginOptions } from '../.storybook/options.ts'
import { Map, MAPS } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'
import { serveTiles } from './tiles.ts'

const clinic = { latitude: 40.177628, longitude: 44.512555 }

const meta: Meta<typeof Map> = {
  title: 'Maps/Map',
  component: Map,
  args: { point: clinic, label: 'Smile clinic on Abovyan street', zoom: 16, height: '18rem', pickable: false },
  argTypes: { zoom: { control: { type: 'range', min: 3, max: 19 } } },
  parameters: docs(`
A map with one point on MapLibre and a Protomaps basemap. MapLibre loads on the client when the first map mounts, a skeleton holds the place until then.

- \`point\` is \`{ latitude, longitude }\`, \`label\` names the map for screen readers.
- \`pickable\` lets a click or a drag of the marker emit \`pick\`.
- Tiles come from \`tiles\`, the address of a PMTiles file, in the options of the plugin or \`momoMaps\` in Nuxt.
- Labels follow the language of the kit, the style follows the light or dark scheme.

This Storybook reads the tiles from \`STORYBOOK_MAPS_TILES\` at build time; without it the map says that it has no source of tiles.
`),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const City: Story = {
  args: { point: null, label: 'Yerevan' },
  parameters: note('Without a point the map shows the `center` and `zoom` of the options, Yerevan by default.'),
}

export const Pickable: Story = {
  parameters: note('`pickable`: a click moves the marker, a drag too, and `pick` gives the new point.'),
  render: () => ({
    components: kit,
    data: () => ({ point: clinic }),
    template: `
      <div class="sb-stack-sm">
        <Map :point="point" label="Pick the entrance" pickable @pick="point = $event" />
        <span class="sb-code">{{ point.latitude }}, {{ point.longitude }}</span>
      </div>`,
  }),
}

export const Small: Story = {
  args: { height: '10rem', zoom: 14 },
  parameters: note('A small map in a card of a branch.'),
  render: args => ({
    components: kit,
    setup: () => ({ args }),
    template: `
      <Card title="Smile on Abovyan" description="Abovyan 12, Yerevan" style="max-width: 24rem">
        <Map v-bind="args" />
      </Card>`,
  }),
}

export const Unstyled: Story = {
  args: { unstyled: true },
}

const center: [number, number] = [clinic.longitude, clinic.latitude]
const mapOf = (root: HTMLElement) => root.querySelector('[data-scope="map"][data-part="root"]') as HTMLElement
const drawn = { timeout: 15_000 }

export const Offline: Story = {
  parameters: note('A drawn city from tiles made in the story: no key, no address of a service. The marker follows `pickable` without a new map.'),
  render: () => ({
    components: kit,
    setup() {
      const { address, stop } = serveTiles('offline', center)
      provide(MAPS, { ...pluginOptions, tiles: address })
      onBeforeUnmount(stop)
    },
    data: () => ({ point: clinic, open: true }),
    template: `
      <div class="sb-stack-sm">
        <Checkbox v-model="open">The entrance can be moved</Checkbox>
        <Map :point="point" label="Entrance of the clinic" :pickable="open" @pick="point = $event" />
        <span class="sb-code">{{ point.latitude.toFixed(4) }}, {{ point.longitude.toFixed(4) }}</span>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(mapOf(canvasElement)).toHaveAttribute('data-state', 'ready'), drawn)
    const surface = canvas.getByRole('application', { name: 'Entrance of the clinic' })
    const { left, top } = surface.getBoundingClientRect()
    const press = () => userEvent.pointer([{ keys: '[MouseLeft]', target: surface, coords: { clientX: left + 60, clientY: top + 60 } }])
    const text = canvasElement.querySelector('.sb-code') as HTMLElement
    await userEvent.click(canvas.getByRole('checkbox', { name: 'The entrance can be moved' }))
    await press()
    await expect(text).toHaveTextContent('40.1776, 44.5126')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'The entrance can be moved' }))
    await press()
    await waitFor(() => expect(text).not.toHaveTextContent('40.1776, 44.5126'))
  },
}

export const Recovery: Story = {
  parameters: note('The server of tiles answers 503, the map says so and offers to try again. The second request goes to the same address and draws the map.'),
  render: () => ({
    components: kit,
    setup() {
      let asked = 0
      const { address, stop } = serveTiles('recovery', center, () => asked++ === 0)
      provide(MAPS, { ...pluginOptions, tiles: address })
      onBeforeUnmount(stop)
      return { clinic }
    },
    template: '<Map :point="clinic" label="Smile clinic on Abovyan street" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('alert', {}, drawn)).toHaveTextContent('The map did not load')
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(mapOf(canvasElement)).toHaveAttribute('data-state', 'ready'), drawn)
    await expect(canvas.queryByRole('alert')).toBeNull()
  },
}
