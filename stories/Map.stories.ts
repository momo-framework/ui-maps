import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Map } from '../src/index.ts'
import { docs, kit, note } from './kit.ts'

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

This Storybook reads the tiles from \`STORYBOOK_MAPS_TILES\` at build time; without it the map shows the marker on an empty ground.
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
