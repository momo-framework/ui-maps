import { inject } from 'vue'
import type { InjectionKey } from 'vue'

export interface MapsOptions {
  tiles?: string
  glyphs?: string
  sprite?: string
  worker?: string
  center?: [number, number]
  zoom?: number
}

export const MAPS: InjectionKey<MapsOptions> = Symbol('momo-maps')

export const DEFAULTS = {
  glyphs: '/_maps/fonts/{fontstack}/{range}.pbf',
  sprite: '/_maps/sprites/v4',
  center: [44.5136, 40.1811] as [number, number],
  zoom: 12,
}

export function useMapsOptions(): MapsOptions {
  return inject(MAPS, {})
}
