import { vi } from 'vitest'

type Handler = (event: Record<string, unknown>) => void

export const made: FakeMap[] = []
export const markers: FakeMarker[] = []
export const control = { fail: false, slow: false }

export class FakeMap {
  handlers: Record<string, Handler> = {}
  centers: [number, number][] = []
  removed = false
  styles: unknown[] = []
  canvas = document.createElement('canvas')
  constructor(public options: Record<string, unknown>) {
    made.push(this)
    this.canvas.setAttribute('role', 'region')
    this.canvas.setAttribute('aria-label', 'Map')
  }

  getCanvas() {
    return this.canvas
  }

  on(name: string, handler: Handler) {
    this.handlers[name] = handler
    if (name === 'load' && !control.slow) {
      handler({})
    }
  }

  setStyle(style: unknown) {
    this.styles.push(style)
  }

  easeTo({ center }: { center: [number, number] }) {
    this.centers.push(center)
  }

  remove() {
    this.removed = true
  }
}

export class FakeMarker {
  handlers: Record<string, () => void> = {}
  at: [number, number] = [0, 0]
  map: FakeMap | null = null
  constructor(public options: Record<string, unknown> = {}) {
    markers.push(this)
  }

  on(name: string, handler: () => void) {
    this.handlers[name] = handler
  }

  setDraggable(draggable: boolean) {
    this.options.draggable = draggable
  }

  setLngLat(at: [number, number]) {
    this.at = at
    return this
  }

  getLngLat() {
    return { lng: this.at[0], lat: this.at[1] }
  }

  addTo(map: FakeMap) {
    this.map = map
    return this
  }

  remove() {
    this.map = null
  }
}

export const forget = vi.fn()

export const loadEngine = vi.fn(async () => {
  if (control.fail) {
    throw new Error('no WebGL')
  }
  return { Map: FakeMap, Marker: FakeMarker, forget, style: (options: object, dark: boolean, lang: string) => ({ options, dark, lang }) }
})

export function reset() {
  made.length = 0
  markers.length = 0
  control.fail = false
  control.slow = false
}
