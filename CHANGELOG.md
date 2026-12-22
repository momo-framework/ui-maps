# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.4.0] - 2026-12-22

### Added

- `momoMaps.styles` keeps or drops the CSS of the package whatever `unstyled` of the kit says; the CSS of MapLibre always stays.
- "Try again" on a map that did not load.
- `validity` of `LocationInput`.
- `momoMaps.assets: false` keeps the 777 fonts and sprites out of the build of a Nuxt app, for an app with its own `glyphs` and `sprite`.

### Changed

- The Nuxt module needs `@momo-framework/nuxt` 0.12 and shares its base with the other packages of the kit. `@nuxt/kit` is no longer installed with the package, so an app on plain Vue gets no Nuxt.
- Works with `@momo-framework/ui` 0.21 and 0.22.
- Needs `@momo-framework/ui` 0.21: a text that is not a point is an error of the `Field`, `Form` does not submit it and a reset gives the last point back.
- The map follows a change of the theme, the language and the `label` without a new map: the centre, the zoom and the marker stay. The scheme is the one of the nearest `ThemeScope`.
- The skeleton stays until the first picture of the map, not until the engine is loaded.
- The Nuxt module serves the fonts and sprites under `/_maps/<version>`, so a browser that kept the old ones for a year asks for the new ones.

### Fixed

- "Try again" asks the server of tiles again. The first answer was kept, so a map that failed once stayed failed until the page was loaded anew.
- With `@momo-framework/ui` 0.22 two coordinates that are still being typed are not red: the reason appears when the focus leaves the field or the form is sent.
- Without `tiles` the map says so and does not load MapLibre. It used to ask for `pmtiles://` with no address.
- `pickable` can change on a drawn map: the marker and the click follow it.
- A `LocationInput` disabled by its `Field` or `Form` can no longer be cleared.
- The fonts, the sprites and the worker load in an app with `app.baseURL`.
- Two apps on one page that ask for different workers of MapLibre get a warning with both addresses.

## [0.3.2] - 2026-12-16

### Fixed

- `Map` says "The map did not load" when its tiles do not load (no `maps:install` yet, a 404 on the tiles), instead of an empty grey canvas and a MapLibre error in the console. A tile lost later keeps the map; any other MapLibre error still reaches the console.
- The icon of the failed map ships with the package (`src/icons.ts`, like charts and media) instead of `lucide:map-pin-off`, which no app had registered; `LocationInput` clears with the `x` of the kit.

## [0.3.1] - 2026-12-08

### Changed

- Works with `@momo-framework/ui` 0.20: the peer range takes `^0.20.0` too.
- The logo in the READMEs is the mark of Momo again, `png/mark/momo-mark-480.png` from `momo-framework/design-assets`.

### Fixed

- Storybook opens the stories on the colours of the preset again: Primary and Surface start on `default` and switch the colours of the components. `noir` and `neutral` stay in the sidebar, the toolbar and the docs pages of Storybook.

## [0.3.0] - 2026-12-07

### Added

- The skill `momo-maps` for AI agents in `dist/skills/momo-maps`, installed by `momo-ui-skills` of the kit. The note of each component sits next to it in `src/components/<Name>.md`, the build adds the API from the code.

### Changed

- Storybook opens on neutral greys and a black primary colour, shows the drawn logo of Momo, and the Language switch translates Storybook itself into Russian.
- Works with `@momo-framework/ui` 0.19.

## [0.2.3] - 2026-12-07

### Added

- Storybook with every component and its variants at https://momo-framework.github.io/ui-maps/, also shown in the Storybook of the kit. `pnpm test` runs each story in Chromium with an accessibility check.

### Changed

- Works with `@momo-framework/ui` 0.18.

### Fixed

- Two maps on one page made two landmarks with the same name `Map`: MapLibre gives its canvas `role="region"`. The canvas is `role="application"` with the `label` of the map now, the region around it keeps the name.

## [0.2.2] - 2026-12-06

### Changed

- Works with `@momo-framework/ui` 0.17.
- `SECURITY.md`: how to report a vulnerability privately on GitHub.

## [0.2.1] - 2026-12-04

### Fixed

- The map draws in a Nuxt app: the module serves the worker of MapLibre at `/_maplibre/<version>/` and the engine points `setWorkerUrl` to it (`worker` option), since a bundled MapLibre cannot find its worker next to itself. The canvas keeps the height of the map although the unlayered `maplibre-gl.css` makes it `position: relative`.

## [0.2.0] - 2026-12-04

### Changed

- The fonts (Noto Sans Regular, Medium and Italic, OFL) and the light and dark icons of the Protomaps basemap come with the package: the Nuxt module serves them at `/_maps/`, so a map needs no outside host. A path such as `/api/maps/AM` for `tiles`, `glyphs` or `sprite` is read from the origin of the page.

## [0.1.0] - 2026-12-04

### Added

- `MMap`: a point on a MapLibre GL map drawn from a PMTiles file with the Protomaps basemap, light or dark by the theme, in the language of the app; MapLibre loads on the client.
- `MLocationInput`: a point for a form from a click, a drag, a pasted link of Google Maps or Yandex Maps, or two numbers.
- `pointOf`, `pointText`, `roundPoint`, `isPoint`.
- `@momo-framework/maps/nuxt`: the Nuxt module; it needs `@momo-framework/nuxt`, registers the components, the styles of MapLibre and the kit, and passes `momoMaps` options through the public runtime config.
