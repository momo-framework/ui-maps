<script setup lang="ts">
import { Button, ICON, Icon, Input, useField, usePart } from '@momo-framework/ui'
import type { PassThrough } from '@momo-framework/ui'
import { ref, watch } from 'vue'
import { pointOf, pointText, roundPoint } from '../location.ts'
import type { Point } from '../location.ts'
import { useMapText } from '../messages.ts'
import MapView from './Map.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  label: string
  placeholder?: string
  height?: string
  id?: string
  invalid?: boolean
  disabled?: boolean
  pt?: PassThrough<'root' | 'row' | 'map'>
  unstyled?: boolean
}>(), { placeholder: undefined, height: '18rem', id: undefined, invalid: undefined, disabled: undefined })

const model = defineModel<Point | null>({ default: null })

const part = usePart('location-input', props)
const field = useField(props)
const t = useMapText()

const text = ref(pointText(model.value))

watch(model, (point) => {
  if (pointText(point) !== pointText(pointOf(text.value))) {
    text.value = pointText(point)
  }
})

function typed(value: string) {
  text.value = value
  const point = pointOf(value)
  if (point || value.trim() === '') {
    model.value = point
  }
}

function pick(point: Point) {
  if (!field.disabled.value) {
    model.value = roundPoint(point)
    text.value = pointText(model.value)
  }
}

function clear() {
  model.value = null
  text.value = ''
}
</script>

<template>
  <div v-bind="part('root', { disabled: field.disabled.value })" :class="$attrs.class" :style="$attrs.style as string">
    <div v-bind="part('row')">
      <Input
        :id="id"
        v-bind="{ ...$attrs, class: undefined, style: undefined }"
        :model-value="text"
        :placeholder="placeholder ?? t('pick')"
        :invalid="invalid"
        :disabled="disabled"
        :unstyled="unstyled"
        inputmode="decimal"
        autocomplete="off"
        @update:model-value="typed(String($event))"
      />
      <Button
        v-if="model"
        variant="ghost"
        tone="neutral"
        square
        :disabled="disabled"
        :aria-label="t('clear')"
        @click="clear"
      >
        <Icon :name="ICON.x" />
      </Button>
    </div>
    <MapView v-bind="part('map')" :point="model" :label="label" :height="height" :pickable="!field.disabled.value" @pick="pick" />
  </div>
</template>
