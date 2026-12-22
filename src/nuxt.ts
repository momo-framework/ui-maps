import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addComponent, addPluginTemplate, defineNuxtModule } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'
import type { MapsOptions } from './config.ts'
import { mapNames } from './names.ts'

interface KitOptions {
  prefix?: string
  unstyled?: boolean
}

export interface ModuleOptions extends MapsOptions {
  assets?: boolean
}

interface NuxtLike {
  options: {
    alias: Record<string, string>
    css: string[]
    build: { transpile: (string | RegExp)[] }
    runtimeConfig: { public: Record<string, unknown> }
    nitro: { publicAssets?: { dir: string, baseURL: string, maxAge: number }[] }
  } & Record<string, unknown>
}

export interface EngineFiles {
  css: string
  worker: string
  version: string
  assetsVersion: string
}

const YEAR = 60 * 60 * 24 * 365

export function mapsSetup(dist: string, nuxt: NuxtLike, { assets = true, ...options }: ModuleOptions, engine: EngineFiles): void {
  if (!assets && !(options.glyphs && options.sprite)) {
    throw new Error('@momo-framework/maps: momoMaps.assets is false, so momoMaps.glyphs and momoMaps.sprite must name where the fonts and the sprites are')
  }
  const kit = (nuxt.options.momoUI ?? {}) as KitOptions
  const prefix = kit.prefix ?? 'M'
  const root = dirname(dist)
  const entry = join(dist, 'index.js')
  nuxt.options.alias['@momo-framework/maps'] ??= root
  nuxt.options.build.transpile.push('@momo-framework/maps', root)
  nuxt.options.css.push(engine.css)
  nuxt.options.nitro.publicAssets ??= []
  const engineBase = `/_maplibre/${engine.version}`
  const assetsBase = `/_maps/${engine.assetsVersion}`
  if (assets) {
    nuxt.options.nitro.publicAssets.push({ dir: join(root, 'assets'), baseURL: assetsBase, maxAge: YEAR })
  }
  nuxt.options.nitro.publicAssets.push({ dir: dirname(engine.worker), baseURL: engineBase, maxAge: YEAR })
  if (!kit.unstyled) {
    nuxt.options.css.push(join(dist, 'styles.css'))
  }
  nuxt.options.runtimeConfig.public.momoMaps = { worker: '', glyphs: '', sprite: '', ...options, ...(nuxt.options.runtimeConfig.public.momoMaps as MapsOptions | undefined) }
  const own = {
    worker: `${engineBase}/${basename(engine.worker)}`,
    ...(assets ? { glyphs: `${assetsBase}/fonts/{fontstack}/{range}.pbf`, sprite: `${assetsBase}/sprites/v4` } : {}),
  }
  for (const name of mapNames) {
    addComponent({ name: `${prefix}${name}`, export: name, filePath: entry })
  }
  addPluginTemplate({
    filename: 'momo-maps/plugin.mjs',
    getContents: () => [
      `import { defineNuxtPlugin, useRuntimeConfig } from '#imports'`,
      `import { MAPS, mapsOptionsAt } from ${JSON.stringify(entry)}`,
      `const own = ${JSON.stringify(own)}`,
      `export default defineNuxtPlugin((nuxtApp) => {`,
      `  const { app, public: { momoMaps } } = useRuntimeConfig()`,
      `  nuxtApp.vueApp.provide(MAPS, mapsOptionsAt(app.baseURL, own, momoMaps))`,
      `})`,
    ].join('\n'),
  })
}

const module: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@momo-framework/maps',
    configKey: 'momoMaps',
    compatibility: { nuxt: '>=4.1.0' },
  },
  moduleDependencies: {
    '@momo-framework/nuxt': {},
  },
  setup(options, nuxt) {
    const require = createRequire(import.meta.url)
    const engine = {
      css: require.resolve('maplibre-gl/dist/maplibre-gl.css'),
      worker: require.resolve('maplibre-gl/dist/maplibre-gl-worker.mjs'),
      version: (require('maplibre-gl/package.json') as { version: string }).version,
      assetsVersion: (require('../package.json') as { version: string }).version,
    }
    mapsSetup(dirname(fileURLToPath(import.meta.url)), nuxt as never, options, engine)
  },
})

export default module
