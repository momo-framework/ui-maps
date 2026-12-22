import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import { defineExtension } from '@momo-framework/nuxt/extension'
import type { ExtensionOptions, ExtensionTools } from '@momo-framework/nuxt/extension'
import { catalog } from './catalog.ts'
import type { MapsOptions } from './config.ts'

export interface ModuleOptions extends MapsOptions, ExtensionOptions {
  assets?: boolean
}

export interface EngineFiles {
  css: string
  worker: string
  version: string
}

const YEAR = 60 * 60 * 24 * 365

const versionIn = (file: string): string => (JSON.parse(readFileSync(file, 'utf8')) as { version: string }).version

export function engineFiles(from: string): EngineFiles {
  const { resolve } = createRequire(from)
  return {
    css: resolve('maplibre-gl/dist/maplibre-gl.css'),
    worker: resolve('maplibre-gl/dist/maplibre-gl-worker.mjs'),
    version: versionIn(resolve('maplibre-gl/package.json')),
  }
}

export function mapsSetup({ options: { assets = true, ...options }, nuxt, self, addPlugin, serveFiles }: ExtensionTools<ModuleOptions>, engine: EngineFiles): void {
  if (!assets && !(options.glyphs && options.sprite)) {
    throw new Error('@momo-framework/maps: momoMaps.assets is false, so momoMaps.glyphs and momoMaps.sprite must name where the fonts and the sprites are')
  }
  const engineBase = `/_maplibre/${engine.version}`
  const assetsBase = `/_maps/${versionIn(join(self.root, 'package.json'))}`
  nuxt.options.css.push(engine.css)
  if (assets) {
    serveFiles(join(self.root, 'assets'), assetsBase, YEAR)
  }
  serveFiles(dirname(engine.worker), engineBase, YEAR)
  const settings: ModuleOptions = { ...options }
  delete settings.styles
  const { public: shared } = nuxt.options.runtimeConfig
  shared.momoMaps = { worker: '', glyphs: '', sprite: '', ...settings, ...(shared.momoMaps as MapsOptions | undefined) }
  const own = {
    worker: `${engineBase}/${basename(engine.worker)}`,
    ...(assets ? { glyphs: `${assetsBase}/fonts/{fontstack}/{range}.pbf`, sprite: `${assetsBase}/sprites/v4` } : {}),
  }
  addPlugin([
    `import { defineNuxtPlugin, useRuntimeConfig } from '#imports'`,
    `import { MAPS, mapsOptionsAt } from ${JSON.stringify(self.file())}`,
    `const own = ${JSON.stringify(own)}`,
    `export default defineNuxtPlugin((nuxtApp) => {`,
    `  const { app, public: { momoMaps } } = useRuntimeConfig()`,
    `  nuxtApp.vueApp.provide(MAPS, mapsOptionsAt(app.baseURL, own, momoMaps))`,
    `})`,
  ].join('\n'))
}

export default defineExtension<ModuleOptions>({
  name: '@momo-framework/maps',
  configKey: 'momoMaps',
  from: import.meta.url,
  components: catalog.map(entry => entry.name),
  setup: tools => mapsSetup(tools, engineFiles(import.meta.url)),
})
