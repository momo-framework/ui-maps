export interface Point {
  latitude: number
  longitude: number
}

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`
const LAT_LNG = [
  new RegExp(String.raw`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(String.raw`@${NUMBER},${NUMBER}`),
  new RegExp(String.raw`[?&](?:query|q|ll|destination|center)=${NUMBER}(?:,|%2C)\s*${NUMBER}`, 'i'),
  new RegExp(String.raw`^\s*${NUMBER}\s*[,;\s]\s*${NUMBER}\s*$`),
]
const LNG_LAT = [new RegExp(String.raw`[?&](?:pt|ll)=${NUMBER}(?:,|%2C)${NUMBER}`, 'i')]

export function isPoint(point: Point | null | undefined): point is Point {
  return !!point && Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
    && Math.abs(point.latitude) <= 90 && Math.abs(point.longitude) <= 180
}

export function roundPoint(point: Point): Point {
  const round = (value: number) => Math.round(value * 1e6) / 1e6
  return { latitude: round(point.latitude), longitude: round(point.longitude) }
}

function found(patterns: RegExp[], text: string, swap: boolean): Point | null {
  for (const pattern of patterns) {
    const match = pattern.exec(text)
    if (match) {
      const [first, second] = [Number(match[1]), Number(match[2])]
      const point = swap ? { latitude: second, longitude: first } : { latitude: first, longitude: second }
      return isPoint(point) ? roundPoint(point) : null
    }
  }
  return null
}

export function pointOf(text: string): Point | null {
  const yandex = /yandex\.|ya\.ru/i.test(text)
  return yandex ? found(LNG_LAT, text, true) ?? found(LAT_LNG, text, false) : found(LAT_LNG, text, false)
}

export function pointText(point: Point | null): string {
  return point ? `${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}` : ''
}
