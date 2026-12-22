import type { Map as MapLibreMap, MapOptions, Marker, MarkerOptions, StyleSpecification } from 'maplibre-gl'
import { DEFAULTS } from './config.ts'
import type { MapsOptions } from './config.ts'

export interface Engine {
  useWorker: (url: string) => void
  Map: new (options: MapOptions) => MapLibreMap
  Marker: new (options?: MarkerOptions) => Marker
  forget: (tiles: string) => void
  style: (options: MapsOptions & { tiles: string }, dark: boolean, lang: string) => StyleSpecification
}

let loading: Promise<Engine> | undefined
let workerInUse: string | undefined

function absolute(url: string): string {
  return url.startsWith('/') ? `${globalThis.location.origin}${url}` : url
}

async function load(): Promise<Engine> {
  const [maplibre, pmtiles, basemaps] = await Promise.all([import('maplibre-gl'), import('pmtiles'), import('@protomaps/basemaps')])
  const protocol = new pmtiles.Protocol()
  maplibre.addProtocol('pmtiles', protocol.tile)
  return {
    useWorker: url => maplibre.setWorkerUrl(url),
    Map: maplibre.Map,
    Marker: maplibre.Marker,
    forget: tiles => void protocol.tiles.delete(absolute(tiles)),
    style: (options, dark, lang) => ({
      version: 8,
      glyphs: absolute(options.glyphs ?? DEFAULTS.glyphs),
      sprite: absolute(`${options.sprite ?? DEFAULTS.sprite}/${dark ? 'dark' : 'light'}`),
      sources: { protomaps: { type: 'vector', url: `pmtiles://${absolute(options.tiles)}`, attribution: '© OpenStreetMap' } },
      layers: basemaps.layers('protomaps', basemaps.namedFlavor(dark ? 'dark' : 'light'), { lang }) as StyleSpecification['layers'],
    }),
  }
}

function agree(engine: Engine, worker: string): void {
  const url = absolute(worker)
  if (workerInUse === undefined) {
    engine.useWorker(url)
    workerInUse = url
  }
  else if (workerInUse !== url) {
    console.warn(`@momo-framework/maps: a page has one worker of MapLibre, ${workerInUse} stays and ${url} is not used. Give every app the same worker`)
  }
}

export async function loadEngine(worker?: string): Promise<Engine> {
  loading ??= load().catch((error: unknown) => {
    loading = undefined
    throw error
  })
  const engine = await loading
  if (worker) {
    agree(engine, worker)
  }
  return engine
}
