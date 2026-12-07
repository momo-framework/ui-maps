---
name: momo-maps
description: Maps of Momo UI on MapLibre GL with PMTiles, package @momo-framework/maps (MMap, MLocationInput, pointOf, pointText). Use when a screen shows an address on a map or a form asks for a point, in a project where @momo-framework/maps is installed, instead of embedding Google Maps, Yandex Maps or Leaflet.
---

# @momo-framework/maps

A map that shows a point and a field that picks one, drawn from a PMTiles file the app serves itself, so no map provider sees the visitors. MapLibre loads on the client when the first map mounts.

## Rules

1. **A point is `{ latitude, longitude }`**, rounded to six places. Store it as two numbers, not as a string.
2. **Every map has a `label`** that says what it shows: "Clinic on Abovyan 12". The map is an image for a screen reader, the label is all it hears.
3. **A point in a form is `MLocationInput` inside `MField`.** It takes a click, a drag, a pasted link of Google Maps or Yandex Maps and two numbers typed by hand. Do not build that from `MMap` and an `MInput`.
4. **The tiles come from `tiles`** in the options, a PMTiles file read by HTTP Range. In Nuxt set it at run time with `NUXT_PUBLIC_MOMO_MAPS_TILES`. Fonts and icons of the basemap are served by the app at `/_maps/`.
5. **Without a point** the map opens on `center` and `zoom` of the options, Yerevan by default.

## Setup

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/maps/nuxt'],
  momoMaps: { tiles: '/api/maps/AM' },
})
```

Without Nuxt: `app.use(MomoMaps, { tiles })` from `@momo-framework/maps` and `@momo-framework/maps/styles.css`.

## Components

{{components}}

## Functions

{{functions}}
