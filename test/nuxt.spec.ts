import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import type { ExtensionTools } from '@momo-framework/nuxt/extension'
import { catalog } from '../src/catalog.ts'
import { components, mapsOptionsAt } from '../src/index.ts'
import type { ModuleOptions } from '../src/nuxt.ts'

vi.mock('@momo-framework/nuxt/extension', () => ({ defineExtension: (definition: unknown) => definition }))

const { engineFiles, mapsSetup, default: extension } = await import('../src/nuxt.ts')

const root = mkdtempSync(join(tmpdir(), 'momo-maps-'))
writeFileSync(join(root, 'package.json'), JSON.stringify({ version: '0.4.0' }))
afterAll(() => rmSync(root, { recursive: true }))

const engine = { css: '/engine.css', worker: '/maplibre/dist/maplibre-gl-worker.mjs', version: '6.20.0' }

function toolsWith(options: ModuleOptions = {}, momoMaps?: Record<string, unknown>) {
  const plugins: string[] = []
  const served: [string, string, number][] = []
  const settings = { css: [] as string[], runtimeConfig: { public: (momoMaps ? { momoMaps } : {}) as Record<string, unknown> } }
  const tools = {
    options,
    nuxt: { options: settings },
    self: { name: '@momo-framework/maps', root, file: () => '/pkg/dist/index.js', aliases: {} },
    addPlugin: (code: string) => void plugins.push(code),
    serveFiles: (...file: [string, string, number]) => void served.push(file),
  } as unknown as ExtensionTools<ModuleOptions>
  return { tools, settings, plugins, served }
}

describe('the Nuxt module of the maps', () => {
  it('names every component of the package', () => {
    expect(catalog.map(entry => entry.name).sort()).toEqual(Object.keys(components).sort())
  })

  it('serves the files of the engine and hands the options over at run time', () => {
    const { tools, settings, plugins, served } = toolsWith({ tiles: 'am.pmtiles', zoom: 14, styles: true }, { tiles: 'from-env.pmtiles' })
    mapsSetup(tools, engine)
    expect(settings.css).toEqual(['/engine.css'])
    expect(settings.runtimeConfig.public.momoMaps).toEqual({ worker: '', glyphs: '', sprite: '', tiles: 'from-env.pmtiles', zoom: 14 })
    expect(served).toEqual([[join(root, 'assets'), '/_maps/0.4.0', 31536000], ['/maplibre/dist', '/_maplibre/6.20.0', 31536000]])
    expect(plugins).toHaveLength(1)
    expect(plugins[0]).toContain('provide(MAPS, mapsOptionsAt(app.baseURL, own, momoMaps))')
    expect(plugins[0]).toContain('"glyphs":"/_maps/0.4.0/fonts/{fontstack}/{range}.pbf","sprite":"/_maps/0.4.0/sprites/v4"')
  })

  it('leaves the fonts and sprites out of the build when they have an address of their own', () => {
    const { tools, plugins, served } = toolsWith({ assets: false, glyphs: 'https://cdn.test/{fontstack}/{range}.pbf', sprite: 'https://cdn.test/sprites' })
    mapsSetup(tools, engine)
    expect(served.map(([dir]) => dir)).toEqual(['/maplibre/dist'])
    expect(plugins[0]).toContain('const own = {"worker":"/_maplibre/6.20.0/maplibre-gl-worker.mjs"}')
    expect(() => mapsSetup(toolsWith({ assets: false, glyphs: 'https://cdn.test' }).tools, engine)).toThrow('momoMaps.glyphs and momoMaps.sprite')
  })

  it('puts its own files under the base of the app and leaves the given addresses alone', () => {
    const own = { worker: '/_maplibre/1/w.mjs', sprite: '/_maps/1/sprites' }
    expect(mapsOptionsAt('/shop/', own, { tiles: '/tiles/am.pmtiles', worker: '', sprite: 'https://cdn.test/s', center: undefined })).toEqual({ worker: '/shop/_maplibre/1/w.mjs', sprite: 'https://cdn.test/s', tiles: '/tiles/am.pmtiles' })
    expect(mapsOptionsAt('/', own, {}).worker).toBe('/_maplibre/1/w.mjs')
  })

  it('finds the installed engine and gives its name, its key and its components to the base of the modules', () => {
    expect(engineFiles(import.meta.url)).toMatchObject({ css: expect.stringMatching(/maplibre-gl\.css$/), version: expect.stringMatching(/^\d+\.\d+\.\d+$/) })
    expect(extension).toMatchObject({ name: '@momo-framework/maps', configKey: 'momoMaps', components: ['Map', 'LocationInput'] })
    const { tools, settings } = toolsWith()
    ;(extension as unknown as { setup: (tools: ExtensionTools<ModuleOptions>) => void }).setup(tools)
    expect(settings.css[0]).toMatch(/maplibre-gl\.css$/)
  })
})
