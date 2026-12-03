# Плавность и физика

Готовые классы: [../assets/motion.css](../assets/motion.css). JS-физика:
[../assets/components/paper.js](../assets/components/paper.js).

## Кривые

| Токен | Значение | Длительность | Где |
|---|---|---|---|
| `--ease-rise` | `cubic-bezier(.22,.8,.28,1)` | .4–.9s | появление блоков, tooltip, смена текста |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | .35–.6s | перестановка masonry, hover листа, label иконки, прогрессивный блюр |
| `--ease-spring` | `cubic-bezier(.34,1.56,.64,1)` | .2s press · .25s hover-подъём · .5–.55s папка | всё нажимаемое, подъём плиток, раскрытие папки |
| `--ease-pill` | `cubic-bezier(.3,1.25,.5,1)` | .42s | подложка, ездящая за курсором в навигации лендинга |
| `--ease-slip` | `cubic-bezier(.2,1.15,.3,1)` | .9s | модалка-лист «прилетает» с поворотом |
| `--ease-dot` | `cubic-bezier(.5,0,.2,1)` | .4s | точка-индикатор активной ссылки |
| linear/ease | | .15s | смена цвета/фона на hover (всегда .15s) |

Framer Motion, где нужен `layoutId` (thumb фильтров): `{ type:'spring', stiffness:520, damping:38 }`.

## Паттерны

### 1. Rise — вход блока
```css
@keyframes rise { from { opacity:0; filter:blur(3px); transform:translateY(-6px) } }
.rise { animation: rise .7s var(--ease-rise) var(--d, 50ms) backwards; }
```
Сверху вниз (`-6px`), не снизу: элементы «опускаются на стол». Каскад сайдбара 40ms → 120ms.

### 2. Enter-каскад лендинга
nav 50ms → H1 150ms → лид 250ms → CTA 350ms → сцена 450ms; `.9s var(--ease-rise)`,
`translateY(-12u)` + `blur(4u)`.

### 3. Карточки ленты
```css
@keyframes card-rise { from { opacity:0; transform:translateY(6px) } }
.cell[data-shown] .paper { animation: card-rise .4s var(--ease-rise) calc(var(--i) * 25ms) backwards; }
```
Здесь снизу (+6px): лист кладут на стопку. Показываются только когда измерена высота
(`data-shown`), иначе прыгнут.

### 4. Перестройка masonry
Ячейки `position:absolute`, координаты считаются в JS, `transform: translate(x,y)` с
`transition: transform .4s var(--ease-out)`. При фильтре/поиске листы **переезжают**, а не мигают.

### 5. Press
```css
.pressable { transition: transform .2s var(--ease-spring), background-color .15s; }
.pressable:active { transform: scale(.96); }
```
Иконки 24–28px — `.92`, пилюли — `.96`, CTA — `.97`, nav-ссылки лендинга — `.94`, плитки — `.96`.
Hover-подъём: `translateY(-2px)` (соц-плитка, лист) или `translateY(-1u)` (CTA).

### 6. Лист hover
`translateY(-2px)` + тень растёт от `0 1px 2px` до `0 8px 16px` (через `filter: drop-shadow`),
`.35s var(--ease-out)`.

### 7. Модалка-лист (slip)
```css
@keyframes slip { from { opacity:0; transform: translateY(48px) rotate(-3.5deg) } }
.sheet { animation: slip .9s var(--ease-slip); }
.overlay { background: rgb(var(--tint)/.28); backdrop-filter: blur(4px); animation: fade .25s; }
```
Лист бумаги, брошенный на стол: снизу и чуть повёрнут, с перелётом.

### 8. Просмотр картинки
Оверлей `#0c0c0ce0 + blur(16px)`, `fade .2s ease-out`; фигура `scale .97 → 1`, `.28s var(--ease-rise)`.

### 9. Точка-индикатор (сайдбар)
8px круг справа от текста активной ссылки (+8px). При смене страницы едет **по дуге**:
```js
const bulge = Math.min(36, Math.hypot(dx, dy) * 0.23);
// t: 0→1 за 400ms, ease [.5,0,.2,1]
x = from.x + dx * t + bulge * Math.sin(Math.PI * t);
y = from.y + dy * t;
```
Пересчёт на `document.fonts.ready` и `resize`.

### 10. Подложка навигации (лендинг)
Одна абсолютная плашка `tint/.06`, переезжает под ссылку при `mouseenter`:
`transform`/`width .42s var(--ease-pill)`, `opacity .25s`. На уходе мыши из навигации гаснет.

### 11. Thumb фильтров
Белая «бумажная» пилюля (`--surface` + `--shadow-thumb`) под активным чипом; без framer — CSS:
`transition: transform .28s var(--ease-spring), width .28s var(--ease-spring)` и позиция из `offsetLeft/offsetWidth`.

### 12. Магнитные плитки (лендинг)
Плитки-иконки тянутся к курсору, наклоняются и приподнимаются. Своя пружина (полу-неявный Эйлер):
```js
// step: v += ((target - x) * k - v * c) * dt; x += v * dt;   dt ≤ 1/30
const MAGNET = { k: 120, c: 15 };  // мягко, с лёгким перелётом
const PRESS  = { k: 520, c: 17 };  // упруго
// радиус влияния 120u, сила smoothstep(1 - dist/120), сдвиг min(dist*.28, 7u),
// наклон ±9deg по rotateX/rotateY, подъём 2.5u, press → scale(1 - .08*p)
```
Всё пишется в CSS-переменные `--gx --gy --rx --ry --lift --s`, а transform собирается в CSS:
`translate(var(--gx),var(--gy)) perspective(220u) rotateX(var(--rx)) rotateY(var(--ry)) rotate(var(--r)) scale(var(--s))`.
rAF крутится только пока пружины не успокоились (|v| и |Δ| > .001).

### 13. Левитация
```css
@keyframes levitate { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-2.2u) rotate(.6deg)} }
animation: levitate calc(5.6s + var(--i) * .45s) ease-in-out infinite; animation-delay: calc(var(--i) * -1.7s);
```
Разные периоды и отрицательные задержки — плитки никогда не синхронизируются.

### 14. Папка 3D (портфолио RJX)
`perspective:520px`; передний клапан `rotateX(-34deg)` от `transform-origin:50% 100%`;
три листа веером `rotate((i-1)*7deg)`, вылет `-26px - i*4px`, задержка `i*40ms`, всё
`.5–.55s var(--ease-spring)`; вся папка `translateY(2px) scale(1.04)`; звук `folderOpen` на hover.

### 15. Прогрессивный блюр
8 слоёв `backdrop-filter: blur()` с удвоением `.195 → 25px`, каждый под своей маской-градиентом
(шаг 12.5%). Сверху у липкой шапки (появляется `--k` 0→1 за .6s при скролле, `@property --k`),
сверху и снизу у ридера (100px, на тач — 72px и 4 слоя). Компонент:
[../assets/components/progressive-blur.css](../assets/components/progressive-blur.css).

### 16. Смена темы
`document.startViewTransition()` + `::view-transition-old/new(root) { animation-duration:.28s }`;
на время переключения `html[data-theme-switch] * { transition:none !important }` — чтобы цвета
не ползли по отдельности. Без view-transition (или reduced-motion, или тач) — мгновенно.

### 17. CTA с самолётиком
`@property --fly` 0→1 за .7s на hover; самолётик качается `flight 2.4s` по rotateX/Y/Z × `--fly`,
подпрыгивает `bob 1.2s`, сзади 4 полоски «ветра» `wind .8s linear infinite` с задержками 0/.2/.4/.6s.
Звук: `swish` на hover, `puff` на нажатие.

## Правила
- Ничего не анимировать дольше .9s, кроме фоновых бесконечных (левитация, текстура 3s fade-in).
- Вход — с blur, выход — без анимации (пропадает сразу) либо обратный fade .2s.
- Только `transform`, `opacity`, `filter`. Не анимировать `top/left/height`.
- `@media (prefers-reduced-motion: reduce) { *,:before,:after { transition-duration:.01ms!important; animation-duration:.01ms!important } }`.
