# Дизайн-система «Логомир»

Короткие правила, по которым собраны экраны админки. Компоненты — в `src/shared/ui/kit/index.tsx`, токены — в `tailwind.config.js`.

## Цвета

| Токен | Значение | Где |
| --- | --- | --- |
| `brand-500` (и шкала `brand-50…900`) | `#22bb79` | бренд, подтверждения, активные состояния, прогресс |
| `ink` / `ink-soft` | `#1c1d1f` / `#2a2b2e` | сайдбар, главная кнопка страницы, заголовки |
| `canvas` | `#f5f6f4` | фон админки |
| `mint-light` | `#CFF2E8` | мягкий акцент лендинга |

HeroUI `color="primary"` и `color="success"` — это тот же бренд-зелёный. Хардкод `#22bb79`, `#2d2d2d`, `#272727` в классах не использовать: только `brand-*` и `ink`.

Тоны статусов (`Tone` в ките): оплачено, проведено, активно → `brand`; ожидает → `amber`; отказ, ошибка, отмена → `rose`; запланировано, инфо → `sky`; онлайн → `violet`; офлайн → `orange`; нейтральное → `gray`.

## Типографика

- Заголовок страницы: `PageHeader` (26/30px, bold).
- Заголовок карточки: `Panel title` (15px, semibold).
- Основной текст: 14px; подписи: 13px `text-gray-500`; шапка таблицы: 11px uppercase.
- Числа в таблицах и KPI: класс `tabular-nums`.

## Поверхности и отступы

- Фон страницы — `canvas`, контент — в `Panel` (белый, `rounded-2xl`, тонкая рамка, мягкая тень).
- Страница: `<div className="flex flex-col gap-6">`; сетки карточек: `gap-4`–`gap-6`.
- KPI — `StatCard`, иконки в цветной плашке — `IconTile`.

## Кнопки (`Btn`)

| `tone` | Когда |
| --- | --- |
| `dark` | одно главное действие страницы («Добавить урок», «Создать игру»); можно с `AccentIcon` |
| `brand` | подтверждение («Подтвердить оплату», «Записать», «Открыть Meet») |
| `outline` | второстепенное |
| `soft` / `ghost` | третьестепенное, иконки в строках |
| `danger` | удаление, отказ |

Кнопки всегда-pill (`Btn` делает это сам). Иконки lucide 16–18px.

## Формы и модалки

- Поля HeroUI: `variant="bordered"`, `labelPlacement="outside"`; на `md+` две колонки, на телефоне одна.
- Модалки — `AppModal`: иконка + заголовок + подзаголовок, тело, футер «Отмена» (`ghost`) + главное действие (`dark` или `brand`).
- Ошибки — toast или `errorMessage` у поля, без `alert()`.

## Списки

`Panel flush` + `DataTable` + `Th` / `Td` / `TR`. Действия — в последней колонке справа. Над списком — `Toolbar` (`SearchInput` + `Segmented`), под ним — `Pager`. Загрузка, ошибка и пустой список — `QueryState`.

## Шаблон страницы

```tsx
<div className="flex flex-col gap-6">
  <PageHeader title="…" subtitle="…" actions={<Btn tone="dark" startContent={<Plus size={18} />}>…</Btn>} />
  <Toolbar>
    <SearchInput value={q} onValueChange={setQ} placeholder="…" />
    <Segmented value={tab} onChange={setTab} options={[…]} />
  </Toolbar>
  <Panel flush>
    <QueryState …>
      <DataTable>
        <thead><tr><Th>…</Th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className={TR}><Td>…</Td></tr>)}</tbody>
      </DataTable>
    </QueryState>
  </Panel>
  <Pager … />
</div>
```

## Нельзя

- Новые зависимости, стоковые картинки, `pravatar`/`unsplash`.
- Заголовки страницы внутри карточки (`<CardHeader><h3 className="text-3xl…">`).
- Разные стили одной и той же кнопки на разных страницах.
