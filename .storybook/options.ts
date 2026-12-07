import 'maplibre-gl/dist/maplibre-gl.css'
import worker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import type { MomoMapsOptions } from '../src/index.ts'

const base = `${globalThis.location.origin}${globalThis.location.pathname.replace(/[^/]*$/, '')}_maps`

export const pluginOptions: MomoMapsOptions = {
  tiles: import.meta.env.STORYBOOK_MAPS_TILES,
  glyphs: `${base}/fonts/{fontstack}/{range}.pbf`,
  sprite: `${base}/sprites/v4`,
  worker: new URL(worker, globalThis.location.href).href,
}
