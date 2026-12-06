# @anidzen/momo-maps

Карты Momo UI на MapLibre GL со своим файлом PMTiles: без ключей, лимитов и стороннего сервиса тайлов.

```ts
export default defineNuxtConfig({
  modules: ['@anidzen/momo-nuxt', '@anidzen/momo-maps/nuxt'],
  momoMaps: { tiles: '/api/maps/AM' },
})
```

Шрифты (Noto Sans, OFL) и значки карты идут в пакете, приложение отдаёт их с `/_maps/`.

`MMap` показывает точку, `MLocationInput` ставит её: щелчок или перетаскивание на карте, ссылка Google или Яндекс Карт, два числа руками.
