<script setup lang="ts">
import { EmptyState, Icon, Skeleton, usePart, useLocale } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import type { ErrorEvent, Map as MapLibreMap, Marker } from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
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
const map = shallowRef<MapLibreMap>()
let engine: Engine | undefined
let marker: Marker | undefined
let gone = false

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
  emit('pick', { latitude, longitude })
}

function place(point: Point | null) {
  const view = map.value
  if (!view || !engine) {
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
  marker.setLngLat(lngLat(point)).addTo(view)
  view.easeTo({ center: lngLat(point) })
}

onMounted(async () => {
  try {
    engine = await loadEngine(options.worker)
    if (gone || !canvas.value) {
      return
    }
    const dark = document.documentElement.getAttribute('data-theme') === 'dark'
    const view = new engine.Map({
      container: canvas.value,
      style: engine.style(options, dark, languageOf(locale.value)),
      center: props.point ? lngLat(props.point) : options.center ?? DEFAULTS.center,
      zoom: props.point ? props.zoom : options.zoom ?? DEFAULTS.zoom,
      attributionControl: { compact: true },
    })
    const surface = view.getCanvas()
    surface.setAttribute('role', 'application')
    surface.setAttribute('aria-label', props.label)
    view.on('error', failedSource)
    if (props.pickable) {
      view.on('click', event => picked(event.lngLat.lng, event.lngLat.lat))
    }
    map.value = view
    place(props.point)
    state.value = 'ready'
  }
  catch {
    state.value = 'failed'
  }
})

watch(() => props.point, point => place(point))

onBeforeUnmount(() => {
  gone = true
  map.value?.remove()
})
</script>

<template>
  <div v-bind="part('root', { state })" :style="{ height }" role="region" :aria-label="label">
    <div ref="canvas" v-bind="part('canvas')" />
    <div v-if="state !== 'ready'" v-bind="part('state')">
      <Skeleton v-if="state === 'loading'" :height="height" />
      <EmptyState v-else :title="t('failed')">
        <template #icon>
          <Icon :name="MAP_ICON.failed" />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
