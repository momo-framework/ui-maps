# @anidzen/momo-maps

Maps of Momo UI on MapLibre GL with a PMTiles file of your own: no keys, no limits, no outside tile service. It brings MapLibre, so it lives apart from the kit.

## Install

```bash
pnpm add @anidzen/momo-maps
```

```ts
export default defineNuxtConfig({
  modules: ['@anidzen/momo-nuxt', '@anidzen/momo-maps/nuxt'],
  momoMaps: { tiles: '/api/maps/AM' },
})
```

`tiles` is the address of a PMTiles file read by HTTP Range, such as `GET /maps/{country}` of the PHP package `anidzen/momo-maps`; set it at run time with `NUXT_PUBLIC_MOMO_MAPS_TILES`. The fonts (Noto Sans, OFL) and icons of the Protomaps basemap come with the package and are served by the app at `/_maps/`; `glyphs` and `sprite` point elsewhere if needed. `center` and `zoom` set the view without a point.

## Components

- `MMap` shows a point: `:point="{ latitude, longitude }"`, `label` for screen readers, `height`, `zoom`. MapLibre loads on the client when the first map mounts; until then a skeleton holds the place.
- `MLocationInput` picks a point in a form: a click or a drag on the map, a pasted link of Google Maps or Yandex Maps, or two numbers typed by hand. `v-model` is `{ latitude, longitude }` rounded to six places, or `null`. Put it in `MField`.

`pointOf(text)` reads a point from a link or a pair, `pointText(point)` writes it back.

## License

AGPL-3.0-or-later
