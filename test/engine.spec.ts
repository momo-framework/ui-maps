import { beforeEach, describe, expect, it, vi } from 'vitest'

const fails = vi.hoisted(() => ({ next: false }))
const addProtocol = vi.hoisted(() => vi.fn())
const held = vi.hoisted(() => new Map<string, unknown>())
const setWorkerUrl = vi.hoisted(() => vi.fn())

vi.mock('maplibre-gl', () => ({ addProtocol, setWorkerUrl, Map: 'Map', Marker: 'Marker' }))
vi.mock('pmtiles', () => ({
  Protocol: class {
    tile = 'tile'
    tiles = held
    constructor() {
      if (fails.next) {
        fails.next = false
        throw new Error('no WebGL')
      }
    }
  },
}))
vi.mock('@protomaps/basemaps', () => ({
  namedFlavor: (name: string) => ({ name }),
  layers: (source: string, flavor: { name: string }, options: { lang: string }) => [{ id: `${source}-${flavor.name}-${options.lang}` }],
}))

describe('engine', () => {
  beforeEach(() => vi.resetModules())

  it('loads MapLibre with the PMTiles protocol once and builds the style of the theme and language', async () => {
    const { loadEngine } = await import('../src/engine.ts')
    const engine = await loadEngine('/_maplibre/6.20.0/maplibre-gl-worker.mjs')
    expect(await loadEngine()).toBe(engine)
    expect(addProtocol).toHaveBeenCalledWith('pmtiles', 'tile')
    expect(setWorkerUrl).toHaveBeenCalledWith(`${location.origin}/_maplibre/6.20.0/maplibre-gl-worker.mjs`)

    const light = engine.style({ tiles: 'https://tiles/am.pmtiles' }, false, 'hy')
    expect(light.sources).toEqual({ protomaps: { type: 'vector', url: 'pmtiles://https://tiles/am.pmtiles', attribution: '© OpenStreetMap' } })
    expect(light.layers).toEqual([{ id: 'protomaps-light-hy' }])
    expect(light.sprite).toBe(`${location.origin}/_maps/sprites/v4/light`)
    expect(light.glyphs).toBe(`${location.origin}/_maps/fonts/{fontstack}/{range}.pbf`)
    expect(engine.style({ tiles: '/api/maps/AM' }, false, 'hy').sources).toEqual({ protomaps: { type: 'vector', url: `pmtiles://${location.origin}/api/maps/AM`, attribution: '© OpenStreetMap' } })

    const dark = engine.style({ tiles: 'https://cdn.test/am.pmtiles', glyphs: 'https://cdn.test/fonts/{fontstack}/{range}.pbf', sprite: 'https://cdn.test/sprites' }, true, 'ru')
    expect(dark.sprite).toBe('https://cdn.test/sprites/dark')
    expect(dark.glyphs).toBe('https://cdn.test/fonts/{fontstack}/{range}.pbf')
    expect(dark.layers).toEqual([{ id: 'protomaps-dark-ru' }])
    expect((dark.sources.protomaps as { url: string }).url).toBe('pmtiles://https://cdn.test/am.pmtiles')
  })

  it('drops an archive that did not open, so the next map asks for it again', async () => {
    const { loadEngine } = await import('../src/engine.ts')
    const engine = await loadEngine()
    held.set(`${location.origin}/am.pmtiles`, 'refused').set('https://cdn.test/ge.pmtiles', 'opened')
    engine.forget('/am.pmtiles')
    expect([...held.keys()]).toEqual(['https://cdn.test/ge.pmtiles'])
  })

  it('tries again after a failed load', async () => {
    fails.next = true
    setWorkerUrl.mockClear()
    const { loadEngine } = await import('../src/engine.ts')
    await expect(loadEngine()).rejects.toThrow('no WebGL')
    await expect(loadEngine()).resolves.toHaveProperty('Map')
    expect(setWorkerUrl).not.toHaveBeenCalled()
  })

  it.each([[undefined, '/a.mjs', '/a.mjs', '/b.mjs'], ['/a.mjs', undefined, '/b.mjs', '/a.mjs']])('keeps one worker for the page and says when another app asks for its own: %s, %s, %s, %s', async (...asked) => {
    setWorkerUrl.mockClear()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const { loadEngine } = await import('../src/engine.ts')
    for (const worker of asked) {
      await loadEngine(worker)
    }
    expect(setWorkerUrl.mock.calls).toEqual([[`${location.origin}/a.mjs`]])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]![0]).toContain(`${location.origin}/a.mjs stays and ${location.origin}/b.mjs is not used`)
    warn.mockRestore()
  })
})
