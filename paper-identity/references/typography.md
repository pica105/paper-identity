# Типографика

## Гарнитуры

| Роль | Шрифт | Стек |
|---|---|---|
| UI, всё по умолчанию | **Inter Variable** 100–900 | `"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif` |
| Дисплей, лого, заголовок лендинга | **Young Serif** 400 | `"Young Serif", "Source Serif 4 Variable", "Source Serif 4", Georgia, serif` |
| Чтение статьи | **Source Serif 4 Variable** 200–900 | `"Source Serif 4 Variable", "Source Serif 4", Georgia, serif` |
| Код, команды, текстура | **JetBrains Mono Variable** 100–800 | `"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace` |

### Кириллица
Young Serif — только latin/latin-ext. Русский текст в дисплейной роли автоматически
падает во второй шрифт стека, поэтому **Source Serif 4 идёт сразу вторым**: так смешанная строка
«Meet RJX — портфолио» выглядит цельно. Если весь заголовок кириллический, ставь
Source Serif 4 явно с весом 500–600 и `letter-spacing:-.02em`, чтобы получить ту же «плотную мягкую» массу.
Проверяй глазами в браузере: смешение может прыгнуть по базовой линии.

### Подключение
Self-host (как у sdkhub, через `@fontsource-variable/inter`, `@fontsource/young-serif`,
`@fontsource-variable/source-serif-4`, `@fontsource-variable/jetbrains-mono`) или Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300..700&family=Source+Serif+4:opsz,wght@8..60,300..700&family=Young+Serif&family=JetBrains+Mono:wght@400..600&display=swap" rel="stylesheet">
```

Глобально: `-webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;`
`font-variant-numeric: tabular-nums` у дат, счётчиков, мета.

## Шкала (desktop)

| Роль | Размер / интерлиньяж | Вес | Трекинг |
|---|---|---|---|
| H1 лендинга (Young Serif) | `calc(56.75 * var(--u))` ≈ 66px, lh 1 | 400 | `-.0176em`, `nowrap` |
| Лид под H1 | `calc(12.5 * var(--u))` ≈ 14.5px, lh 1.2 | 400 | `-.016em` |
| CTA лендинга | ≈ 12.75u, | 450 | `-.03em` |
| Навигация лендинга | ≈ 10.83u ≈ 12.6px | 400 | `-.01em` |
| Лого в сайдбаре (Young Serif) | 18 / 28 | 400 | `-.01em` |
| Имя на about | 22 | 600 | `-.02em` |
| Заголовок поста в hero / plain | 26 / 1.18 | 500 | `-.01em` |
| Тело статьи (Source Serif 4) | 18 / 24 | **350** | 0 |
| Заголовок раздела (Каталог/Посты) | 16 / 28 | 500 | 0 |
| Заголовок модалки | 15 / 1.2 | 600 | `-.01em` |
| Название в листе | 14 / 1.35, clamp 3 | 500 | `-.005em` |
| **База UI** | **13** / 1.4 | 400 | 0 |
| Чипы, поиск, кнопки модалки | 12.5–13 | 400–500 | 0 |
| Excerpt в листе | 12.5 / 1.45, clamp 2 | 400 muted | 0 |
| Мета / дата / caption | 12 | 400 muted, tabular | 0 |
| Заголовок группы в сайдбаре | 11.5 | 400 faint | 0 |
| kbd `/` | 11 | 400 | 0 |
| Код в модалке | 12.5 / 1.65 mono | 400 | 0 |

## Mobile (≤820px) — шрифт растёт, а не сжимается

- заголовок раздела 20 / 600 / `-.01em`, лид 14.5;
- название листа 16 / 1.3, excerpt 14 / 1.4, мета 13;
- навигация 16, чипы 14.5, кнопка «ещё» 15;
- input всегда 16px (iOS не зумит).

## Правила
- Иерархия держится **размером и цветом** (ink / muted / faint), а не жирностью. Жирнее 600 нет.
- Акцент внутри текста: `strong { font-weight:500; color: var(--hub-ink) }` при теле `--paper-body`.
  В about — так выделяются ключевые слова, это фирменный приём.
- Ссылки в тексте: цвет текста + `text-decoration-color: rgb(var(--tint)/.25)`, `underline-offset:3px`,
  на hover подчёркивание становится `currentColor`.
- Цитата: `border-left:1px solid tint/.15; padding-left:16px`, без фона и курсива.
- Обрезка строк — `-webkit-line-clamp`, длинные слова `overflow-wrap:anywhere`.
- Смена языка/текста: span с классом `.tr-swap` (blur 3px + y 4px, .42s).
