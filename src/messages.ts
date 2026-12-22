import { useConfig } from '@momo-framework/ui'

const MESSAGES = {
  en: { failed: 'The map did not load', source: 'The map has no source of tiles', retry: 'Try again', wrong: 'Enter two coordinates or a link to a map', clear: 'Clear the point', none: 'No point on the map', pick: 'Click the map or paste a link' },
  ru: { failed: 'Карта не загрузилась', source: 'Для карты не задан источник тайлов', retry: 'Повторить', wrong: 'Введите две координаты или ссылку на карту', clear: 'Убрать точку', none: 'Точки на карте нет', pick: 'Щёлкните по карте или вставьте ссылку' },
  hy: { failed: 'Քարտեզը չբեռնվեց', source: 'Քարտեզի սալիկների աղբյուրը նշված չէ', retry: 'Կրկնել', wrong: 'Մուտքագրեք երկու կոորդինատ կամ քարտեզի հղում', clear: 'Հեռացնել կետը', none: 'Քարտեզին կետ չկա', pick: 'Սեղմեք քարտեզին կամ տեղադրեք հղումը' },
}

export type MapMessage = keyof typeof MESSAGES.en

export function languageOf(locale: string): string {
  return locale.toLowerCase().split('-')[0] as string
}

export function useMapText(): (key: MapMessage) => string {
  const config = useConfig()
  return (key) => {
    const language = languageOf(config.i18n.locale.value)
    return (Object.hasOwn(MESSAGES, language) ? MESSAGES[language as keyof typeof MESSAGES] : MESSAGES.en)[key]
  }
}
