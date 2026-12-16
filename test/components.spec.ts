import { CONFIG, createConfig } from '@momo-framework/ui'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h } from 'vue'
import { control, made, markers, reset } from './fake-engine.ts'

vi.mock('../src/engine.ts', () => import('./fake-engine.ts'))

const { default: MomoMaps, LocationInput, MAPS, Map } = await import('../src/index.ts')
type Point = { latitude: number, longitude: number }

const YEREVAN = { latitude: 40.181818, longitude: 44.5136 }

beforeEach(reset)

describe('Map', () => {
  it('shows a skeleton, then the map at the point with a marker and the language of the app', async () => {
    const config = createConfig()
    config.i18n.locale.value = 'hy-AM'
    document.documentElement.setAttribute('data-theme', 'dark')
    const wrapper = mount(Map, { props: { point: YEREVAN, label: 'Clinic' }, global: { provide: { [CONFIG as symbol]: Object.assign(config, { motion: false }), [MAPS as symbol]: { tiles: 'am.pmtiles' } } } })
    expect(wrapper.find('.m-skeleton').exists()).toBe(true)
    await flushPromises()
    expect(wrapper.find('.m-skeleton').exists()).toBe(false)
    expect(wrapper.attributes('aria-label')).toBe('Clinic')
    expect(made[0]!.canvas.getAttribute('role')).toBe('application')
    expect(made[0]!.canvas.getAttribute('aria-label')).toBe('Clinic')
    expect(made[0]!.options).toMatchObject({ center: [44.5136, 40.181818], zoom: 16, style: { dark: true, lang: 'hy', options: { tiles: 'am.pmtiles' } } })
    expect(markers[0]!.at).toEqual([44.5136, 40.181818])
    expect(markers[0]!.options).toEqual({ draggable: false })
    expect(made[0]!.handlers.click).toBeUndefined()
    document.documentElement.removeAttribute('data-theme')

    await wrapper.setProps({ point: { latitude: 40.2, longitude: 44.6 } })
    expect(markers).toHaveLength(1)
    expect(made[0]!.centers.at(-1)).toEqual([44.6, 40.2])
    await wrapper.setProps({ point: null })
    expect(markers[0]!.map).toBeNull()
    wrapper.unmount()
    expect(made[0]!.removed).toBe(true)
  })

  it('starts at the center of the options without a point and says when the map failed', async () => {
    const empty = mount(Map, { props: { label: 'x' } })
    await flushPromises()
    expect(made[0]!.options).toMatchObject({ center: [44.5136, 40.1811], zoom: 12 })
    expect(markers).toHaveLength(0)

    control.fail = true
    const failed = mount(Map, { props: { label: 'x' } })
    await flushPromises()
    expect(failed.text()).toContain('The map did not load')
    expect(failed.find('svg path[d^="m2 2"]').exists()).toBe(true)
    empty.unmount()
  })

  it('says the map failed when its tiles do not load, keeps it for a lost tile and shows any other fault', async () => {
    const wrapper = mount(Map, { props: { label: 'x' } })
    await flushPromises()
    const fault = made[0]!.handlers.error!
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    fault({ error: new Error('Bad response code: 404'), sourceId: 'protomaps', tile: {} })
    await flushPromises()
    expect(wrapper.text()).not.toContain('The map did not load')
    expect(error).not.toHaveBeenCalled()

    const style = new Error('bad style')
    fault({ error: style })
    expect(error).toHaveBeenCalledWith(style)

    fault({ error: new Error('Bad response code: 404'), sourceId: 'protomaps' })
    await flushPromises()
    expect(wrapper.text()).toContain('The map did not load')
    error.mockRestore()
    wrapper.unmount()
  })

  it('waits for the engine before it places a point and falls back to English for a language it does not know', async () => {
    const config = createConfig()
    config.i18n.locale.value = 'de'
    control.fail = true
    const wrapper = mount(Map, { props: { label: 'x' }, global: { provide: { [CONFIG as symbol]: Object.assign(config, { motion: false }) } } })
    await wrapper.setProps({ point: YEREVAN })
    await flushPromises()
    expect(markers).toHaveLength(0)
    expect(wrapper.text()).toContain('The map did not load')
  })

  it('does not draw a map for a component already gone', async () => {
    const wrapper = mount(Map, { props: { label: 'x' } })
    wrapper.unmount()
    await flushPromises()
    expect(made).toHaveLength(0)
  })

  it('takes a center and a zoom from the options of the app', async () => {
    mount(Map, { props: { label: 'x' }, global: { provide: { [MAPS as symbol]: { center: [10, 20], zoom: 5 } } } })
    await flushPromises()
    expect(made[0]!.options).toMatchObject({ center: [10, 20], zoom: 5 })
  })
})

describe('LocationInput', () => {
  const mountInput = (props: Record<string, unknown> = {}) => {
    const wrapper = mount(LocationInput, {
      props: { 'label': 'Entrance', 'modelValue': null, 'onUpdate:modelValue': (value: Point | null) => wrapper.setProps({ modelValue: value }), ...props },
      attrs: { class: 'own', name: 'point' },
    })
    return wrapper
  }

  it('takes a pasted link of Google Maps and shows the pair', async () => {
    const wrapper = mountInput()
    await flushPromises()
    const input = wrapper.get('input')
    expect(input.attributes('placeholder')).toBe('Click the map or paste a link')
    expect(input.attributes('name')).toBe('point')
    expect(wrapper.classes()).toContain('own')
    await input.setValue('https://www.google.com/maps/search/?api=1&query=40.181818,44.5136')
    expect(wrapper.props('modelValue')).toEqual(YEREVAN)
    await input.setValue('not yet')
    expect(wrapper.props('modelValue')).toEqual(YEREVAN)
    await input.setValue('  ')
    expect(wrapper.props('modelValue')).toBeNull()
  })

  it('takes a click or a drag on the map and clears with the button', async () => {
    const wrapper = mountInput({ placeholder: 'Point' })
    await flushPromises()
    expect(wrapper.get('input').attributes('placeholder')).toBe('Point')
    made[0]!.handlers.click!({ lngLat: { lng: 44.51360049, lat: 40.1818181 } })
    await flushPromises()
    expect(wrapper.props('modelValue')).toEqual(YEREVAN)
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('40.181818, 44.513600')
    expect(markers[0]!.options).toEqual({ draggable: true })

    markers[0]!.setLngLat([44.6, 40.2])
    markers[0]!.handlers.dragend!()
    await flushPromises()
    expect(wrapper.props('modelValue')).toEqual({ latitude: 40.2, longitude: 44.6 })

    await wrapper.get('button').trigger('click')
    expect(wrapper.props('modelValue')).toBeNull()
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('')
  })

  it('follows a value set from outside and ignores the map when disabled', async () => {
    const wrapper = mountInput({ disabled: true })
    await flushPromises()
    await wrapper.setProps({ modelValue: YEREVAN })
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('40.181818, 44.513600')
    expect(made[0]!.handlers.click).toBeUndefined()
    markers[0]!.handlers.dragend!()
    expect(wrapper.props('modelValue')).toEqual(YEREVAN)
  })
})

describe('MomoMaps', () => {
  it('installs the components with a prefix and gives the options to them', () => {
    let seen: unknown
    const app = createApp({ render: () => h('i') }).use(MomoMaps, { prefix: 'Ui', tiles: 'am.pmtiles' })
    app.runWithContext(() => {
      seen = app._context.provides[MAPS as symbol]
    })
    expect(app.component('UiMap')).toBeDefined()
    expect(app.component('UiLocationInput')).toBeDefined()
    expect(seen).toEqual({ tiles: 'am.pmtiles' })
    expect(createApp({}).use(MomoMaps).component('MMap')).toBeDefined()
  })
})
