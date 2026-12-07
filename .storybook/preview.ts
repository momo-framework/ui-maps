import { colors, createTheme, presets, surfaces } from '@momo-framework/themes'
import type { PresetName, ThemeOptions } from '@momo-framework/themes'
import type { ArgTypesEnhancer, Preview, VueRenderer } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import { icons as lucide } from '@iconify-json/lucide'
import { applyPreset, install, registerIconCollection, ToastViewport } from '@momo-framework/ui'
import type { MomoUIConfig } from '@momo-framework/ui'
import '@momo-framework/ui/styles.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import plugin from '../src/index.ts'
import '../src/styles.css'
import '../stories/stories.css'
import './docs.css'
import { NEUTRAL, storedScheme } from './brand.ts'
import { storedLanguage } from './language.ts'
import { MomoDocsContainer, MomoDocsPage } from './docs.ts'
import { pluginOptions } from './options.ts'

registerIconCollection('lucide', lucide)

applyPreset(createTheme(presets.material, NEUTRAL))

const configs = new Set<MomoUIConfig>()

setup((app) => {
  configs.add(install(app, { preset: false, motion: false }))
  app.use(plugin, pluginOptions)
})

const item = (value: string, title = value) => ({ value, title })

const quietControls: ArgTypesEnhancer<VueRenderer> = context => Object.fromEntries(
  Object.entries(context.argTypes).map(([name, argType]) => {
    const category = argType.table?.category
    const silent = name === 'pt' || category === 'slots' || category === 'events' || category === 'expose'
    return [name, silent ? { ...argType, control: false as const } : argType]
  }),
)

const preview: Preview = {
  globalTypes: {
    preset: { description: 'Preset: the design language', toolbar: { title: 'Preset', icon: 'paintbrush', items: Object.keys(presets).map(n => item(n)), dynamicTitle: true } },
    primary: { description: 'Primary colour', toolbar: { title: 'Primary', icon: 'circle', items: [item('default'), item('noir'), ...Object.keys(colors).map(n => item(n))], dynamicTitle: true } },
    surface: { description: 'Greys of surfaces and text', toolbar: { title: 'Surface', icon: 'contrast', items: [item('default'), ...Object.keys(surfaces).map(n => item(n))], dynamicTitle: true } },
    scheme: { description: 'Colour scheme', toolbar: { title: 'Scheme', icon: 'mirror', items: [item('light'), item('dark')], dynamicTitle: true } },
    dir: { description: 'Direction of the text', toolbar: { title: 'Direction', icon: 'transfer', items: [item('ltr', 'LTR'), item('rtl', 'RTL')], dynamicTitle: true } },
    locale: { description: 'Words the components say', toolbar: { title: 'Language', icon: 'globe', items: [item('en', 'English'), item('ru', 'Русский'), item('hy', 'Հայերեն')], dynamicTitle: true } },
  },
  initialGlobals: { preset: 'material', primary: NEUTRAL.primary, surface: NEUTRAL.surface, scheme: storedScheme(), dir: 'ltr', locale: storedLanguage() },
  argTypesEnhancers: [quietControls],
  decorators: [
    (story, context) => {
      const g = context.globals
      const options: ThemeOptions = {}
      if (g.primary !== 'default') options.primary = g.primary
      if (g.surface !== 'default') options.surface = g.surface
      applyPreset(createTheme(presets[g.preset as PresetName] ?? presets.material, options))
      for (const config of configs) {
        void config.i18n.setLocale(g.locale as string)
      }
      document.documentElement.dataset.theme = g.scheme
      document.documentElement.lang = g.locale
      document.documentElement.dir = g.dir

      const docs = context.viewMode === 'docs'
      const classes = ['sb-momo', context.parameters.bleed ? 'sb-momo--bleed' : '', docs ? 'sb-momo--docs' : ''].filter(Boolean).join(' ')
      return {
        components: { story, ToastViewport },
        template: `<div class="${classes}" dir="${g.dir}"><story /><ToastViewport /></div>`,
      }
    },
  ],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true, sort: 'none' },
    a11y: { test: 'error' },
    docs: { container: MomoDocsContainer, page: MomoDocsPage, toc: { headingSelector: 'h2, h3', title: 'On this page' }, canvas: { sourceState: 'hidden', withToolbar: false } },
  },
  tags: ['autodocs'],
}

export default preview
