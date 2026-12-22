import { CONFIG, createConfig, Field, Form } from '@momo-framework/ui'
import { config, flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'
import { control, made, markers, reset } from './fake-engine.ts'

vi.mock('../src/engine.ts', () => import('./fake-engine.ts'))

const { default: MomoMaps, LocationInput, MAPS, Map } = await import('../src/index.ts')
type Point = { latitude: number, longitude: number }

const YEREVAN = { latitude: 40.181818, longitude: 44.5136 }

const TILES = { tiles: 'am.pmtiles' }

beforeEach(() => {
  reset()
  config.global.provide = { ...config.global.provide, [MAPS as symbol]: TILES }
})

describe('Map', () => {
  it('shows a skeleton, then the map at the point with a marker and the language of the app', async () => {
    const app = createConfig()
    app.i18n.locale.value = 'hy-AM'
    document.documentElement.setAttribute('data-theme', 'dark')
    const wrapper = mount(Map, { attachTo: document.body, props: { point: YEREVAN, label: 'Clinic' }, global: { provide: { [CONFIG as symbol]: Object.assign(app, { motion: false }), [MAPS as symbol]: { tiles: 'am.pmtiles' } } } })
    expect(wrapper.find('.m-skeleton').exists()).toBe(true)
    await flushPromises()
    expect(wrapper.find('.m-skeleton').exists()).toBe(false)
    expect(wrapper.attributes('aria-label')).toBe('Clinic')
    expect(made[0]!.canvas.getAttribute('role')).toBe('application')
    expect(made[0]!.canvas.getAttribute('aria-label')).toBe('Clinic')
    expect(made[0]!.options).toMatchObject({ center: [44.5136, 40.181818], zoom: 16, style: { dark: true, lang: 'hy', options: { tiles: 'am.pmtiles' } } })
    expect(markers[0]!.at).toEqual([44.5136, 40.181818])
    expect(markers[0]!.options).toEqual({ draggable: false })
    document.documentElement.removeAttribute('data-theme')
    await flushPromises()
    expect(made[0]!.styles).toEqual([{ dark: false, lang: 'hy', options: TILES }])
    app.i18n.locale.value = 'ru'
    await wrapper.setProps({ label: 'Клиника' })
    expect(made[0]!.styles.at(-1)).toEqual({ dark: false, lang: 'ru', options: TILES })
    expect(made[0]!.canvas.getAttribute('aria-label')).toBe('Клиника')
    document.body.setAttribute('data-theme', 'dark')
    await flushPromises()
    expect(made[0]!.styles).toHaveLength(3)
    expect(made[0]!.styles.at(-1)).toMatchObject({ dark: true, lang: 'ru' })
    document.body.removeAttribute('data-theme')
    expect(made).toHaveLength(1)
    expect(markers).toHaveLength(1)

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
    expect(failed.find('svg path[d*="M2 2l20 20"]').exists()).toBe(true)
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
    const app = createConfig()
    app.i18n.locale.value = 'de'
    control.fail = true
    const wrapper = mount(Map, { props: { label: 'x' }, global: { provide: { [CONFIG as symbol]: Object.assign(app, { motion: false }) } } })
    await wrapper.setProps({ point: YEREVAN })
    await flushPromises()
    expect(markers).toHaveLength(0)
    expect(wrapper.text()).toContain('The map did not load')
  })

  it('asks for no engine without a source of tiles and says so', async () => {
    const { loadEngine } = await import('./fake-engine.ts')
    loadEngine.mockClear()
    const wrapper = mount(Map, { props: { label: 'x', point: YEREVAN }, global: { provide: { [MAPS as symbol]: {} } } })
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe('The map has no source of tiles')
    expect(wrapper.find('button').exists()).toBe(false)
    expect(loadEngine).not.toHaveBeenCalled()
    document.documentElement.setAttribute('data-theme', 'dark')
    await flushPromises()
    document.documentElement.removeAttribute('data-theme')
  })

  it('waits for the first picture of a slow map and draws a new one after a failure', async () => {
    control.slow = true
    const wrapper = mount(Map, { props: { label: 'x', point: YEREVAN } })
    await flushPromises()
    expect(wrapper.attributes('data-state')).toBe('loading')
    const error = { error: new Error('Bad response code: 404'), sourceId: 'protomaps' }
    made[0]!.handlers.error!(error)
    made[0]!.handlers.load!({})
    await flushPromises()
    expect(wrapper.attributes('data-state')).toBe('failed')
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(made[0]!.removed).toBe(true)
    expect(made).toHaveLength(2)
    expect(markers.at(-1)!.map).toBe(made[1])
    made[1]!.handlers.load!({})
    await flushPromises()
    expect(wrapper.attributes('data-state')).toBe('ready')
  })

  it('forgets the failure of a map already gone', async () => {
    control.fail = true
    const wrapper = mount(Map, { props: { label: 'x' } })
    wrapper.unmount()
    await flushPromises()
    expect(made).toHaveLength(0)
  })

  it('does not draw a map for a component already gone', async () => {
    const wrapper = mount(Map, { props: { label: 'x' } })
    wrapper.unmount()
    await flushPromises()
    expect(made).toHaveLength(0)
  })

  it('takes a center and a zoom from the options of the app', async () => {
    mount(Map, { props: { label: 'x' }, global: { provide: { [MAPS as symbol]: { ...TILES, center: [10, 20], zoom: 5 } } } })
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
    made[0]!.handlers.click!({ lngLat: { lng: 10, lat: 10 } })
    markers[0]!.handlers.dragend!()
    await wrapper.get('button').trigger('click')
    expect(wrapper.props('modelValue')).toEqual(YEREVAN)
    expect(markers[0]!.options.draggable).toBe(false)
    await wrapper.setProps({ disabled: false })
    expect(markers[0]!.options.draggable).toBe(true)
    made[0]!.handlers.click!({ lngLat: { lng: 10, lat: 10 } })
    await flushPromises()
    expect(wrapper.props('modelValue')).toEqual({ latitude: 10, longitude: 10 })
    await wrapper.setProps({ disabled: true })
    made[0]!.handlers.click!({ lngLat: { lng: 20, lat: 20 } })
    expect(wrapper.props('modelValue')).toEqual({ latitude: 10, longitude: 10 })
    expect(made).toHaveLength(1)
  })

  it('marks a text it cannot read once the field is left, and clears it', async () => {
    const wrapper = mountInput()
    const input = wrapper.get<HTMLInputElement>('input')
    await input.setValue('somewhere')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    await input.trigger('blur')
    expect(wrapper.attributes('data-invalid')).toBeDefined()
    await wrapper.get('[aria-label="Clear the point"]').trigger('click')
    expect(input.element.value).toBe('')
    expect(wrapper.attributes('data-invalid')).toBeUndefined()
    await wrapper.setProps({ invalid: true })
    expect(input.attributes('aria-invalid')).toBe('true')
  })

  it('stops a form with a text it cannot read, keeps the point and gives it back on a reset', async () => {
    const sent = vi.fn()
    const point = ref<Point | null>(YEREVAN)
    const off = ref(false)
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { onSubmit: sent, disabled: off.value }, () => h(Field, { label: 'Entrance' }, () => h(LocationInput, { 'label': 'Entrance', 'modelValue': point.value, 'onUpdate:modelValue': (value: Point | null) => (point.value = value) }))),
    }), { attachTo: document.body })
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input')
    const submit = async () => {
      await wrapper.get('form').trigger('submit')
      await flushPromises()
    }
    await input.setValue('95, 200')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    await input.trigger('blur')
    expect(input.attributes('aria-invalid')).toBe('true')
    await submit()
    expect(sent).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Enter two coordinates or a link to a map')
    expect(wrapper.findComponent(LocationInput).emitted('validity')).toEqual([[false]])
    wrapper.get<HTMLFormElement>('form').element.reset()
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve))
    expect(input.element.value).toBe('40.181818, 44.513600')
    await submit()
    expect(sent).toHaveBeenCalledTimes(1)
    off.value = true
    await flushPromises()
    expect(wrapper.get('[aria-label="Clear the point"]').attributes('disabled')).toBeDefined()
    made[0]!.handlers.click!({ lngLat: { lng: 10, lat: 10 } })
    expect(point.value).toEqual(YEREVAN)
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
