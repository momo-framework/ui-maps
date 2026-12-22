import { zxyToTileId } from 'pmtiles'

type Ring = [number, number][]
interface Shape {
  kind: string
  line?: boolean
  rings: Ring[]
}

const ZOOM = 12
const EXTENT = 4096
const NONE = 1
const MVT = 1
const HEADER = 127

const varint = (value: number): number[] => (value < 128 ? [value] : [(value % 128) + 128, ...varint(Math.floor(value / 128))])
const field = (number: number, body: number[]) => [...varint(number * 8 + 2), ...varint(body.length), ...body]
const whole = (number: number, value: number) => [...varint(number * 8), ...varint(value)]
const text = (value: string) => [...new TextEncoder().encode(value)]
const zigzag = (value: number) => (value < 0 ? -value * 2 - 1 : value * 2)

function geometryOf({ rings, line }: Shape): number[] {
  let [x, y] = [0, 0]
  const step = ([nextX, nextY]: [number, number]) => {
    const moved = [zigzag(nextX - x), zigzag(nextY - y)]
    ;[x, y] = [nextX, nextY]
    return moved
  }
  return rings.flatMap(([first, ...rest]) => [9, ...step(first as [number, number]), rest.length * 8 + 2, ...rest.flatMap(step), ...(line ? [] : [15])]).flatMap(varint)
}

function layer(name: string, shapes: Shape[]): number[] {
  const features = shapes.flatMap((shape, index) => field(2, [...field(2, [0, index]), ...whole(3, shape.line ? 2 : 3), ...field(4, geometryOf(shape))]))
  const kinds = shapes.flatMap(({ kind }) => field(4, field(1, text(kind))))
  return field(3, [...whole(15, 2), ...field(1, text(name)), ...features, ...field(3, text('kind')), ...kinds, ...whole(5, EXTENT)])
}

const square = (left: number, top: number, right: number, bottom: number): Ring => [[left, top], [right, top], [right, bottom], [left, bottom]]

function streets(): Shape[] {
  const every = Array.from({ length: 42 }, (_, index) => index * 100)
  return every.flatMap((at, index) => {
    const kind = index % 5 === 0 ? 'major_road' : 'minor_road'
    return [{ kind, line: true, rings: [[[at, 0], [at, EXTENT]] as Ring] }, { kind, line: true, rings: [[[0, at], [EXTENT, at]] as Ring] }]
  })
}

function parks(): Shape[] {
  return Array.from({ length: 36 }, (_, index) => {
    const [left, top] = [(index % 6) * 700 + 110, Math.floor(index / 6) * 700 + 210]
    return { kind: 'park', rings: [square(left, top, left + 180, top + 80)] }
  })
}

function tileOf([longitude, latitude]: [number, number]): [number, number] {
  const size = 2 ** ZOOM
  const angle = latitude * Math.PI / 180
  return [Math.floor((longitude + 180) / 360 * size), Math.floor((1 - Math.asinh(Math.tan(angle)) / Math.PI) / 2 * size)]
}

export function demoTiles(center: [number, number]): Uint8Array<ArrayBuffer> {
  const [x, y] = tileOf(center)
  const ids = [-1, 0, 1].flatMap(down => [-1, 0, 1].map(right => zxyToTileId(ZOOM, x + right, y + down))).sort((a, b) => a - b)
  const tile = [...layer('earth', [{ kind: 'earth', rings: [square(0, 0, EXTENT, EXTENT)] }]), ...layer('landuse', parks()), ...layer('roads', streets())]
  const directory = [
    ...varint(ids.length),
    ...ids.flatMap((id, index) => varint(id - (ids[index - 1] ?? 0))),
    ...ids.flatMap(() => varint(1)),
    ...ids.flatMap(() => varint(tile.length)),
    ...ids.flatMap(() => varint(1)),
  ]
  const metadata = text('{}')
  const archive = new Uint8Array(HEADER + directory.length + metadata.length + tile.length)
  const view = new DataView(archive.buffer)
  const long = (at: number, value: number) => view.setBigUint64(at, BigInt(value), true)
  const degrees = (at: number, value: number) => view.setInt32(at, Math.round(value * 1e7), true)
  archive.set([...text('PMTiles'), 3])
  long(8, HEADER)
  long(16, directory.length)
  long(24, HEADER + directory.length)
  long(32, metadata.length)
  long(56, HEADER + directory.length + metadata.length)
  long(64, tile.length)
  ;[72, 80].forEach(at => long(at, ids.length))
  long(88, 1)
  archive.set([1, NONE, NONE, MVT, ZOOM, ZOOM], 96)
  ;[[102, center[0] - 0.5], [106, center[1] - 0.5], [110, center[0] + 0.5], [114, center[1] + 0.5], [119, center[0]], [123, center[1]]].forEach(([at, value]) => degrees(at as number, value as number))
  archive[118] = ZOOM
  archive.set([...directory, ...metadata, ...tile], HEADER)
  return archive
}

export function serveTiles(name: string, center: [number, number], broken: () => boolean = () => false): { address: string, stop: () => void } {
  const archive = demoTiles(center)
  const real = globalThis.fetch
  const own: typeof fetch = async (input, init) => {
    if (input !== address) {
      return await real(input, init)
    }
    if (broken()) {
      return new Response(null, { status: 503 })
    }
    const [from, to] = (new Headers(init?.headers).get('range') as string).replace('bytes=', '').split('-').map(Number) as [number, number]
    return new Response(archive.slice(from, to + 1), { status: 206 })
  }
  const address = `${globalThis.location.origin}/${name}.pmtiles`
  globalThis.fetch = own
  return {
    address,
    stop: () => {
      if (globalThis.fetch === own) {
        globalThis.fetch = real
      }
    },
  }
}
