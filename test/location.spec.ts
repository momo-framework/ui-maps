import { describe, expect, it } from 'vitest'
import { isPoint, pointOf, pointText, roundPoint } from '../src/location.ts'

const YEREVAN = { latitude: 40.181818, longitude: 44.5136 }

describe('a point from what a person pastes', () => {
  it('reads the links of Google Maps in each of their shapes', () => {
    expect(pointOf('https://www.google.com/maps/place/Clinic/@40.181818,44.5136,17z/data=!3d40.1818181!4d44.5136001')).toEqual(YEREVAN)
    expect(pointOf('https://www.google.com/maps/@40.181818,44.5136,17z')).toEqual(YEREVAN)
    expect(pointOf('https://www.google.com/maps/search/?api=1&query=40.181818,44.5136')).toEqual(YEREVAN)
    expect(pointOf('https://maps.google.com/?q=40.181818%2C44.5136')).toEqual(YEREVAN)
  })

  it('reads a link of Yandex, where the longitude goes first', () => {
    expect(pointOf('https://yandex.ru/maps/?pt=44.5136,40.181818&z=17')).toEqual(YEREVAN)
    expect(pointOf('https://yandex.ru/maps/?ll=44.5136%2C40.181818&z=17')).toEqual(YEREVAN)
    expect(pointOf('https://yandex.ru/maps/@40.181818,44.5136')).toEqual(YEREVAN)
  })

  it('reads two numbers typed by hand and refuses what is not a point', () => {
    expect(pointOf(' 40.181818, 44.5136 ')).toEqual(YEREVAN)
    expect(pointOf('40.181818 44.5136')).toEqual(YEREVAN)
    expect(pointOf('95, 44')).toBeNull()
    expect(pointOf('https://yandex.ru/maps/?pt=200,40')).toBeNull()
    expect(pointOf('Abovyan street 1')).toBeNull()
  })

  it('rounds to six places and writes the pair back', () => {
    expect(roundPoint({ latitude: 40.1818181, longitude: 44.51360049 })).toEqual(YEREVAN)
    expect(pointText(YEREVAN)).toBe('40.181818, 44.513600')
    expect(pointText(null)).toBe('')
    expect(isPoint(null)).toBe(false)
    expect(isPoint({ latitude: Number.NaN, longitude: 1 })).toBe(false)
    expect(isPoint({ latitude: 1, longitude: -181 })).toBe(false)
  })
})
