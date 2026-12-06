import type { Map as MapLibreMap, MapOptions, Marker, MarkerOptions, StyleSpecification } from 'maplibre-gl'
import { DEFAULTS } from './config.ts'
import type { MapsOptions } from './config.ts'

export interface Engine {
  Map: new (options: MapOptions) => MapLibreMap
  Marker: new (options?: MarkerOptions) => Marker
  style: (options: MapsOptions, dark: boolean, lang: string) => StyleSpecification
}

let loading: Promise<Engine> | undefined

function absolute(url: string): string {
  return url.startsWith('/') ? `${globalThis.location.origin}${url}` : url
}

async function load(worker: string | undefined): Promise<Engine> {
  const [maplibre, pmtiles, basemaps] = await Promise.all([import('maplibre-gl'), import('pmtiles'), import('@protomaps/basemaps')])
  const protocol = new pmtiles.Protocol()
  maplibre.addProtocol('pmtiles', protocol.tile)
  if (worker) {
    maplibre.setWorkerUrl(absolute(worker))
  }
  return {
    Map: maplibre.Map,
    Marker: maplibre.Marker,
    style: (options, dark, lang) => ({
      version: 8,
      glyphs: absolute(options.glyphs ?? DEFAULTS.glyphs),
      sprite: absolute(`${options.sprite ?? DEFAULTS.sprite}/${dark ? 'dark' : 'light'}`),
      sources: { protomaps: { type: 'vector', url: `pmtiles://${absolute(options.tiles ?? '')}`, attribution: '© OpenStreetMap' } },
      layers: basemaps.layers('protomaps', basemaps.namedFlavor(dark ? 'dark' : 'light'), { lang }) as StyleSpecification['layers'],
    }),
  }
}

export function loadEngine(worker?: string): Promise<Engine> {
  loading ??= load(worker).catch((error: unknown) => {
    loading = undefined
    throw error
  })
  return loading
}
