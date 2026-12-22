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
  <b>Momo UI-ի քարտեզներ MapLibre GL-ով և սեփական PMTiles ֆայլով՝ առանց բանալիների և արտաքին ծառայության։</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

`MMap`-ը ցույց է տալիս կետը, `MLocationInput`-ը նշում է այն։ Տառատեսակներն (Noto Sans, OFL) ու պատկերակները փաթեթի մեջ են, հավելվածը տալիս է դրանք `/_maps/`-ից։ `assets: false`-ի և սեփական `glyphs` ու `sprite` հասցեների դեպքում այս 777 ֆայլերը չեն մտնում հավաքման մեջ։

## Storybook

Յուրաքանչյուր կոմպոնենտ իր բոլոր տարբերակներով [Storybook](https://momo-framework.github.io/ui-maps/)-ում է։ [Կիտի Storybook](https://momo-framework.github.io/ui/)-ը նույնպես ցույց է տալիս այն կողային վահանակում։

## Սքիլ ԱԲ գործակալների համար

Փաթեթում կա `momo-maps` սքիլը `dist/skills/momo-maps`-ում։ Կիտի տեղադրիչը այն պատճենում է `.claude/skills` կիտի սքիլի հետ միասին՝

```bash
pnpm exec momo-ui-skills
```

`Map`-ի և `LocationInput`-ի նշումները նրանց կողքին են՝ `src/components`-ում, build-ը կոդից ավելացնում է API-ն։ Կանոնները [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md)-ում են։

## Մշակում

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test`-ը գործարկում է unit թեստերը և յուրաքանչյուր պատմություն Chromium-ում՝ մատչելիության ստուգմամբ, և ձախողվում է 100%-ից ցածր ծածկույթի դեպքում։

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
