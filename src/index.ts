import type { App, Plugin } from 'vue'
import LocationInput from './components/LocationInput.vue'
import Map from './components/Map.vue'
import { MAPS } from './config.ts'
import type { MapsOptions } from './config.ts'

declare module '@momo-framework/ui' {
  interface PartNames {
    'location-input': 'root' | 'row' | 'map'
    'map': 'root' | 'canvas' | 'state'
  }
}

export const components = { Map, LocationInput }

export interface MomoMapsOptions extends MapsOptions {
  prefix?: string
}

export const MomoMaps: Plugin<[MomoMapsOptions?]> = {
  install(app: App, options: MomoMapsOptions = {}) {
    const { prefix = 'M', ...maps } = options
    app.provide(MAPS, maps)
    for (const [name, component] of Object.entries(components)) {
      app.component(`${prefix}${name}`, component)
    }
  },
}

export default MomoMaps

export { LocationInput, Map }
export { MAPS, mapsOptionsAt } from './config.ts'
export type { MapsOptions } from './config.ts'
export { isPoint, pointOf, pointText, roundPoint } from './location.ts'
export type { Point } from './location.ts'
