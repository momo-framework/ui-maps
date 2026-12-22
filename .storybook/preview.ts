import { setup } from '@storybook/vue3-vite'
import { follow, momoPreview } from '@momo-framework/themes/storybook/preview'
import { applyPreset, install, registerIconCollection, ToastViewport } from '@momo-framework/ui'
import icons from 'virtual:momo-story-icons'
import '@momo-framework/ui/styles.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@momo-framework/themes/storybook/stories.css'
import '@momo-framework/themes/storybook/docs.css'
import plugin from '../src/index.ts'
import '../src/styles.css'
import { pluginOptions } from './options.ts'

registerIconCollection('lucide', icons)

setup((app) => {
  follow(app, install(app, { preset: false, motion: false }))
  app.use(plugin, pluginOptions)
})

export default {
  ...momoPreview({
    paint: applyPreset,
    beside: { ToastViewport },
    tools: ['preset', 'primary', 'surface'],
    colours: import.meta.env.MODE === 'test' ? 'preset' : 'neutral',
  }),
  tags: ['autodocs'],
}
