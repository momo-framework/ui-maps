import { fileURLToPath } from 'node:url'
import { momoStorybook } from '@momo-framework/themes/storybook/main'

process.env.STORYBOOK = 'true'

export default momoStorybook({
  root: fileURLToPath(new URL('..', import.meta.url)),
  staticDirs: ['./public', { from: '../assets', to: '/_maps' }],
})
