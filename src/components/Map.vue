<script setup lang="ts">
import { Button, EmptyState, Icon, Skeleton, usePart, useLocale } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import type { ErrorEvent, Map as MapLibreMap, Marker } from 'maplibre-gl'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DEFAULTS, useMapsOptions } from '../config.ts'
import { loadEngine } from '../engine.ts'
import { MAP_ICON } from '../icons.ts'
import type { Engine } from '../engine.ts'
import type { Point } from '../location.ts'
import { languageOf, useMapText } from '../messages.ts'

const props = withDefaults(defineProps<{
  point?: Point | null
  label: string
  zoom?: number
  height?: string
  pickable?: boolean
  pt?: PassThrough<'root' | 'canvas' | 'state'>
  unstyled?: boolean
}>(), { point: null, zoom: 16, height: '18rem', pickable: false })

const emit = defineEmits<{ pick: [point: Point] }>()

const part = usePart('map', props)
const t = useMapText()
const options = useMapsOptions()
const { code: locale } = useLocale()

const canvas = ref<HTMLElement>()
const state = ref<'loading' | 'ready' | 'failed'>('loading')
let map: MapLibreMap | undefined
let engine: Engine | undefined
let marker: Marker | undefined
let schemes: MutationObserver | undefined
let attempt = 0
let drawn = ''

const language = computed(() => languageOf(locale.value))

const lngLat = (point: Point): [number, number] => [point.longitude, point.latitude]

function failedSource(event: ErrorEvent & { sourceId?: string, tile?: unknown }) {
  if (event.sourceId && !event.tile) {
    state.value = 'failed'
    return
  }
  if (!event.tile) {
    console.error(event.error)
  }
}

function picked(longitude: number, latitude: number) {
  if (props.pickable) {
    emit('pick', { latitude, longitude })
  }
}

function isDark(): boolean {
  return canvas.value?.closest('[data-theme]')?.getAttribute('data-theme') === 'dark'
}

function styleOf(loaded: Engine, tiles: string) {
  drawn = `${isDark()} ${language.value}`
  return loaded.style({ ...options, tiles }, isDark(), language.value)
}

function redraw() {
  if (map && engine && options.tiles && drawn !== `${isDark()} ${language.value}`) {
    map.setStyle(styleOf(engine, options.tiles))
  }
}

function place(point: Point | null) {
  if (!map || !engine) {
    return
  }
  if (!point) {
    marker?.remove()
    marker = undefined
    return
  }
  if (!marker) {
    const made = new engine.Marker({ draggable: props.pickable })
    made.on('dragend', () => {
      const at = made.getLngLat()
      picked(at.lng, at.lat)
    })
    marker = made
  }
  marker.setLngLat(lngLat(point)).addTo(map)
  map.easeTo({ center: lngLat(point) })
}

function close() {
  attempt += 1
  marker = undefined
  map?.remove()
  map = undefined
}

async function open() {
  close()
  const current = attempt
  if (!options.tiles) {
    state.value = 'failed'
    return
  }
  state.value = 'loading'
  try {
    engine = await loadEngine(options.worker)
    if (current !== attempt) {
      return
    }
    const view = new engine.Map({
      container: canvas.value as HTMLElement,
      style: styleOf(engine, options.tiles),
      center: props.point ? lngLat(props.point) : options.center ?? DEFAULTS.center,
      zoom: props.point ? props.zoom : options.zoom ?? DEFAULTS.zoom,
      attributionControl: { compact: true },
    })
    map = view
    view.getCanvas().setAttribute('role', 'application')
    view.getCanvas().setAttribute('aria-label', props.label)
    view.on('error', failedSource)
    view.on('click', event => picked(event.lngLat.lng, event.lngLat.lat))
    view.on('load', () => {
      if (state.value === 'loading') {
        state.value = 'ready'
      }
    })
    place(props.point)
  }
  catch {
    if (current === attempt) {
      state.value = 'failed'
    }
  }
}

function retry() {
  engine?.forget(options.tiles as string)
  void open()
}

onMounted(() => {
  schemes = new MutationObserver(redraw)
  schemes.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] })
  void open()
})

watch(() => props.point, place)
watch(() => props.pickable, pickable => marker?.setDraggable(pickable))
watch(() => props.label, label => map?.getCanvas().setAttribute('aria-label', label))
watch(language, redraw)

onBeforeUnmount(() => {
  schemes?.disconnect()
  close()
})
</script>

<template>
  <div v-bind="part('root', { state })" :style="{ height }" role="region" :aria-label="label">
    <div ref="canvas" v-bind="part('canvas')" />
    <div v-if="state !== 'ready'" v-bind="part('state')">
      <Skeleton v-if="state === 'loading'" :height="height" />
      <EmptyState v-else :title="t(options.tiles ? 'failed' : 'source')" role="alert">
        <template #icon>
          <Icon :name="MAP_ICON.failed" />
        </template>
        <template v-if="options.tiles" #actions>
          <Button variant="soft" tone="neutral" size="sm" @click="retry">{{ t('retry') }}</Button>
        </template>
      </EmptyState>
    </div>
  </div>
</template>
