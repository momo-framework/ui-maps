import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        nuxt: fileURLToPath(new URL('./src/nuxt.ts', import.meta.url)),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: ['vue', /^@momo-framework\/(ui|themes)/, /^maplibre-gl/, /^pmtiles/, /^@protomaps\//, /^@nuxt\//, /^node:/],
    },
    sourcemap: true,
    minify: false,
    emptyOutDir: false,
  },
})
