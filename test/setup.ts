import { CONFIG, createConfig } from '@momo-framework/ui'
import { config, enableAutoUnmount } from '@vue/test-utils'
import { afterEach, vi } from 'vitest'

class TestResizeObserver {
  observe() {}
  disconnect() {}
}

vi.stubGlobal('ResizeObserver', TestResizeObserver)
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))

config.global.provide = { [CONFIG as symbol]: Object.assign(createConfig(), { motion: false }) }

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})
