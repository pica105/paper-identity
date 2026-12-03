---
name: paper-identity
description: >-
  Айдентика «paper»: тихий монохромный интерфейс в духе sdkhub.org и ленты постов портфолио RJX.
  Бумажные листы с загнутым уголком, masonry, пилюли-фильтры со скользящим thumb, 3D-папки,
  серифный дисплей (Young Serif / Source Serif 4) + Inter, пружинная физика, тактильный
  Web Audio звук на каждое нажатие, прогрессивный блюр, анти-слоп копирайт.
  Use whenever building or restyling ANY web page, landing, catalog, feed, article/reader page,
  about page, modal, dashboard or component that should look and feel like this system.
  Triggers: «в моём стиле», «как sdkhub», «paper стиль», «как лента постов», «собери страницу
  в моей айдентике», «добавь звук/плавность как у меня», paper-identity.
---

# Paper Identity

Тихий, бумажный, тактильный интерфейс. Почти без цвета: тёплый офисный белый `#fbfbfb`,
чернила `oklch(15% 0 0)`, всё остальное — прозрачность одного и того же тинта.
Характер дают три вещи, а не декор: **физика** (пружины, листы, папки), **звук**
(короткие синтезированные клики на `pointerdown`) и **типографика** (серифный дисплей
против мелкого 13px Inter).

Источники системы: живой sdkhub.org (CSS/JS разобраны 2026-10-20) и вкладка постов
в `~/portfolio-v2` (3D-папки, звук `audio.js`).

## Как работать со скиллом

1. **Определи тип страницы** → открой [references/layouts.md](references/layouts.md), возьми
   один из 5 шаблонов (gate-лендинг / shell с сайдбаром / masonry-лента / ридер / about).
2. **Подключи базу**: [assets/tokens.css](assets/tokens.css) (токены, шрифты, курсор, reduced-motion),
   [assets/motion.css](assets/motion.css) (кейфреймы и утилиты), [assets/sound.js](assets/sound.js) (звук).
3. **Собери из компонентов** → [references/components.md](references/components.md) +
   готовые файлы в `assets/components/`.
4. **Анимации** → [references/motion.md](references/motion.md). **Звук** → [references/sound.md](references/sound.md).
5. **Тексты** → [references/voice-and-antislop.md](references/voice-and-antislop.md).
6. **Перед сдачей** прогони [checklist.md](checklist.md) и посмотри страницу в браузере
   в светлой и тёмной теме, на 1440 и 375.

Быстрый старт без фреймворка: [assets/starter.html](assets/starter.html) — одна страница,
где уже работают токены, шрифты, сайдбар, фильтры, masonry листов, звук и тема.
Копируй её и меняй контент.

## Нерушимые правила

**Всегда**
1. Фон `--k-bg` (#fbfbfb / #141414), чернила `--hub-ink`. Все серые — это `rgb(var(--tint) / α)`,
   а не новые hex. Тема переключается заменой `--tint` с `0 0 0` на `255 255 255`.
2. Базовый кегль интерфейса **13px** Inter Variable. Заголовок раздела 16px/500. Мелочь 12–12.5px.
   Крупно только дисплей-серифом.
3. Дисплей: `Young Serif` 400 для латиницы, кириллица падает в `Source Serif 4 Variable`
   (Young Serif не имеет кириллицы — проверь глазами). Ридер статей — Source Serif 4, 18/24, вес 350.
4. Кнопки-контролы — пилюли `border-radius: 999px`, высота 28px (desktop) / 34–44px (touch).
   Главная CTA — тёмная `--hub-button` с белым текстом, radius 8px.
5. Каждый интерактивный элемент: `:active { transform: scale(.92–.97) }` через
   `transform .2s cubic-bezier(.34,1.56,.64,1)` **и** звук на `onPointerDown`.
6. Появление блоков: `rise` — opacity 0 + `blur(3px)` + `translateY(-6px)`, `.5–.7s
   cubic-bezier(.22,.8,.28,1)`, каскад 40–120ms. Карточки — 25ms на индекс.
7. Тени — волосяные: `0 0 0 .5px #0000001f, 0 1px 2px #00000014`. Объём только у
   поднятого (hover листа, модалка).
8. `prefers-reduced-motion` гасит анимации; звук выключается тумблером и помнит выбор в `localStorage('sound')`.
9. Копирайт по-русски, строчными, разговорно, конкретно. Числа с правильным склонением
   (`1 пост / 2 поста / 5 постов`).

**Никогда**
1. Никаких градиентных фонов-блобов, фиолетового AI-индиго, неона, glassmorphism ради декора.
   Стекло (backdrop-blur) — только у липких панелей поверх контента.
2. Никаких рамок 1px серым у карточек. Отделение — заливкой `tint/.04–.06` или волосяной тенью.
3. Никаких Roboto/Arial/system-ui как главного шрифта, никакого `font-weight: 700+` в UI
   (максимум 600, обычно 400–500).
4. Никаких эмодзи как иконок интерфейса; иконки — 16px stroke SVG 1.5px, `currentColor`.
5. Не копировать бренд sdk-hub: имя, логотип-папку «sdk-hub», голову-коллаж, маскота Clawd,
   их тексты. Берём систему, а не личность. Контент и бренд — твои (RJX).
6. Не озвучивать hover у каждого элемента (только лендинг-иконки), не играть звук на `click`
   (только `pointerdown` — иначе задержка), не превышать громкость пресетов.
7. Никаких «🚀 Революционное решение», «Добро пожаловать», «Узнать больше», Title Case.

## Шпаргалка токенов

```css
--k-bg:#fbfbfb;  --hub-ink:oklch(15% 0 0);  --tint:0 0 0;
--hub-muted:rgb(var(--tint)/.486); --hub-faint:rgb(var(--tint)/.267); --hub-grey:#999;
--surface:#fff; --surface-2:#f3f3f3; --surface-3:#eee;
--pill:#eeeeeee0; --pill-hover:#e4e4e4f2; --hub-pill:#eaeaea;
--hub-button:#181818; --hub-button-ink:#fff; --hub-button-hover:#333; --link:#1a6dff;
--paper:#fff; --paper-ink:#000; --paper-body:#4d4d4d;
/* dark: bg #141414, ink #ededed, tint 255 255 255, muted .55, faint .3, surface #1e1e1f … */

--ease-rise:   cubic-bezier(.22,.8,.28,1);   /* появление */
--ease-out:    cubic-bezier(.22,1,.36,1);    /* перестройка, hover листа */
--ease-spring: cubic-bezier(.34,1.56,.64,1); /* press, папки, мелкие пружины */
--ease-pill:   cubic-bezier(.3,1.25,.5,1);   /* скользящая подложка навигации */
--ease-slip:   cubic-bezier(.2,1.15,.3,1);   /* модалка-лист прилетает */
```

Радиусы: 999 пилюли · 5 обложка/kbd · 6 tooltip · 8 лист/CTA/кнопка модалки · 12 медиа/плитка дока ·
14 соц-плитка/лого · 16 hero-обложка · 18 модалка · 22.5% иконка-приложение.

## Карта файлов

| Файл | Что внутри |
|---|---|
| [references/tokens.md](references/tokens.md) | Палитры light/dark, система тинта, радиусы, тени, отступы, z-index, брейкпоинт 820px |
| [references/typography.md](references/typography.md) | 4 гарнитуры, шкала, трекинг, кириллица, подключение шрифтов |
| [references/motion.md](references/motion.md) | Все кривые и длительности, rise/slip/pop, пружинный интегратор, дуга точки, прогрессивный блюр, view-transition темы |
| [references/sound.md](references/sound.md) | Аудиодвижок, все пресеты, карта «событие → звук», правила громкости |
| [references/components.md](references/components.md) | Сайдбар, поиск, фильтры, лист с уголком, masonry, ридер, модалка, док, папка 3D, CTA |
| [references/layouts.md](references/layouts.md) | 5 шаблонов страниц с размерами и адаптивом |
| [references/voice-and-antislop.md](references/voice-and-antislop.md) | Голос, словарь, запреты, примеры до/после |
| [checklist.md](checklist.md) | Проверка перед сдачей |
| `assets/` | tokens.css, motion.css, sound.js, starter.html, components/* |
