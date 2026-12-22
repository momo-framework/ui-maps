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
  <b>Карты Momo UI на MapLibre GL со своим файлом PMTiles: без ключей, лимитов и стороннего сервиса тайлов.</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/maps/nuxt'],
  momoMaps: { tiles: '/api/maps/AM' },
})
```

Шрифты (Noto Sans, OFL) и значки карты идут в пакете, приложение отдаёт их с `/_maps/`. С `assets: false` и своими адресами `glyphs` и `sprite` эти 777 файлов в сборку не попадают.

`MMap` показывает точку, `MLocationInput` ставит её: щелчок или перетаскивание на карте, ссылка Google или Яндекс Карт, два числа руками.

## Storybook

Каждый компонент со всеми вариантами есть в [Storybook](https://momo-framework.github.io/ui-maps/). [Storybook кита](https://momo-framework.github.io/ui/) тоже показывает его в боковой панели.

## Скилл для ИИ-агентов

Пакет поставляет скилл `momo-maps` в `dist/skills/momo-maps`. Установщик кита копирует его в `.claude/skills` вместе со скиллом кита:

```bash
pnpm exec momo-ui-skills
```

Заметки `Map` и `LocationInput` лежат рядом с ними в `src/components`, сборка добавляет API из кода. Правила в [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Разработка

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test` запускает unit-тесты и каждую историю в Chromium с проверкой доступности и падает, если покрытие ниже 100%.

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
