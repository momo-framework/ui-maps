import { beforeEach, describe, expect, it, vi } from 'vitest'
import { components, mapsOptionsAt } from '../src/index.ts'
import { mapNames } from '../src/names.ts'

const kit = vi.hoisted(() => ({
  addComponent: vi.fn(),
  addPluginTemplate: vi.fn(),
  defineNuxtModule: vi.fn((definition: unknown) => definition),
}))
vi.mock('@nuxt/kit', () => kit)

const { mapsSetup, default: module } = await import('../src/nuxt.ts')

function nuxtWith(momoUI?: Record<string, unknown>, momoMaps?: Record<string, unknown>) {
  return { options: { alias: {} as Record<string, string>, css: [] as string[], build: { transpile: [] as (string | RegExp)[] }, runtimeConfig: { public: (momoMaps ? { momoMaps } : {}) as Record<string, unknown> }, nitro: {} as { publicAssets?: { dir: string, baseURL: string, maxAge: number }[] }, ...(momoUI ? { momoUI } : {}) } }
}

describe('the Nuxt module of the maps', () => {
  beforeEach(() => {
    kit.addComponent.mockClear()
    kit.addPluginTemplate.mockClear()
  })

  it('names every component of the package', () => {
    expect([...mapNames].sort()).toEqual(Object.keys(components).sort())
  })

  it('registers the components, the styles of the engine and the kit, and hands the options over at run time', () => {
    const nuxt = nuxtWith(undefined, { tiles: 'from-env.pmtiles' })
    mapsSetup('/pkg/dist', nuxt, { tiles: 'am.pmtiles', zoom: 14 }, { css: '/engine.css', worker: '/maplibre/dist/maplibre-gl-worker.mjs', version: '6.20.0', assetsVersion: '0.4.0' })
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'MMap', export: 'Map', filePath: '/pkg/dist/index.js' })
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'MLocationInput', export: 'LocationInput', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual(['/engine.css', '/pkg/dist/styles.css'])
    expect(nuxt.options.runtimeConfig.public.momoMaps).toEqual({ worker: '', glyphs: '', sprite: '', tiles: 'from-env.pmtiles', zoom: 14 })
    expect(nuxt.options.alias['@momo-framework/maps']).toBe('/pkg')
    expect(nuxt.options.nitro.publicAssets).toEqual([{ dir: '/pkg/assets', baseURL: '/_maps/0.4.0', maxAge: 31536000 }, { dir: '/maplibre/dist', baseURL: '/_maplibre/6.20.0', maxAge: 31536000 }])
    const plugin = kit.addPluginTemplate.mock.calls[0]![0] as { filename: string, getContents: () => string }
    expect(plugin.filename).toBe('momo-maps/plugin.mjs')
    expect(plugin.getContents()).toContain('provide(MAPS, mapsOptionsAt(app.baseURL, own, momoMaps))')
    expect(plugin.getContents()).toContain('"glyphs":"/_maps/0.4.0/fonts/{fontstack}/{range}.pbf","sprite":"/_maps/0.4.0/sprites/v4"')
  })

  it('leaves the fonts and sprites out of the build when they have an address of their own', () => {
    const nuxt = nuxtWith()
    const engine = { css: '/engine.css', worker: '/maplibre/dist/maplibre-gl-worker.mjs', version: '6.20.0', assetsVersion: '0.4.0' }
    mapsSetup('/pkg/dist', nuxt, { assets: false, glyphs: 'https://cdn.test/{fontstack}/{range}.pbf', sprite: 'https://cdn.test/sprites' }, engine)
    expect(nuxt.options.nitro.publicAssets!.map(({ dir }) => dir)).toEqual(['/maplibre/dist'])
    expect((kit.addPluginTemplate.mock.calls[0]![0] as { getContents: () => string }).getContents()).toContain('const own = {"worker":"/_maplibre/6.20.0/maplibre-gl-worker.mjs"}')
    expect(() => mapsSetup('/pkg/dist', nuxtWith(), { assets: false, glyphs: 'https://cdn.test' }, engine)).toThrow('momoMaps.glyphs and momoMaps.sprite')
  })

  it('puts its own files under the base of the app and leaves the given addresses alone', () => {
    const own = { worker: '/_maplibre/1/w.mjs', sprite: '/_maps/1/sprites' }
    expect(mapsOptionsAt('/shop/', own, { tiles: '/tiles/am.pmtiles', worker: '', sprite: 'https://cdn.test/s', center: undefined })).toEqual({ worker: '/shop/_maplibre/1/w.mjs', sprite: 'https://cdn.test/s', tiles: '/tiles/am.pmtiles' })
    expect(mapsOptionsAt('/', own, {}).worker).toBe('/_maplibre/1/w.mjs')
  })

  it('follows the prefix and the unstyled kit of momo-nuxt but keeps the styles of the engine', () => {
    const nuxt = nuxtWith({ prefix: 'Ui', unstyled: true })
    mapsSetup('/pkg/dist', nuxt, {}, { css: '/engine.css', worker: '/maplibre/dist/maplibre-gl-worker.mjs', version: '6.20.0', assetsVersion: '0.4.0' })
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'UiMap', export: 'Map', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual(['/engine.css'])
    expect(nuxt.options.runtimeConfig.public.momoMaps).toEqual({ worker: '', glyphs: '', sprite: '' })
  })

  it('is a module of its own that needs momo-nuxt', () => {
    const definition = module as unknown as { meta: { name: string }, moduleDependencies: Record<string, unknown>, setup: (options: unknown, nuxt: unknown) => void }
    expect(definition.meta.name).toBe('@momo-framework/maps')
    expect(Object.keys(definition.moduleDependencies)).toEqual(['@momo-framework/nuxt'])
    const nuxt = nuxtWith()
    definition.setup({}, nuxt)
    expect(nuxt.options.css[0]).toMatch(/maplibre-gl\.css$/)
  })
})
