<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/maps
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-maps/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-maps/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Maps of Momo UI on MapLibre GL with a PMTiles file of your own: no keys, no limits, no outside tile service.</b>
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

It brings MapLibre, so it lives apart from the kit.

## Install

```bash
pnpm add @momo-framework/maps
```

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/maps/nuxt'],
  momoMaps: { tiles: '/api/maps/AM' },
})
```

`tiles` is the address of a PMTiles file read by HTTP Range, such as `GET /maps/{country}` of the PHP package `anidzen/momo-maps`; set it at run time with `NUXT_PUBLIC_MOMO_MAPS_TILES`. The fonts (Noto Sans, OFL) and icons of the Protomaps basemap come with the package and are served by the app under `/_maps/`; `glyphs` and `sprite` point elsewhere if needed, and `assets: false` then leaves the 777 files out of the build. `center` and `zoom` set the view without a point.

## Components

- `MMap` shows a point: `:point="{ latitude, longitude }"`, `label` for screen readers, `height`, `zoom`. MapLibre loads on the client when the first map mounts; until then a skeleton holds the place.
- `MLocationInput` picks a point in a form: a click or a drag on the map, a pasted link of Google Maps or Yandex Maps, or two numbers typed by hand. `v-model` is `{ latitude, longitude }` rounded to six places, or `null`. Put it in `MField`.

`pointOf(text)` reads a point from a link or a pair, `pointText(point)` writes it back.

## Storybook

Every component with its variants is in the [Storybook](https://momo-framework.github.io/ui-maps/). The [Storybook of the kit](https://momo-framework.github.io/ui/) shows it in the sidebar too.

## Skill for AI agents

The package ships the skill `momo-maps` in `dist/skills/momo-maps`. The installer of the kit copies it into `.claude/skills` with the skill of the kit:

```bash
pnpm exec momo-ui-skills
```

The notes of `Map` and `LocationInput` sit next to them in `src/components`, the build adds the API from the code. The rules are in [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Development

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` runs the unit tests and every story in Chromium with an accessibility check, and fails below 100% coverage.

## License

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
