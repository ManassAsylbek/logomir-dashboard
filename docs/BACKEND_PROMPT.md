# Промт для бэкенда «Логомир» (Django REST)

> Скопируйте всё ниже в задачу бэкенд-разработчику или AI-агенту, который работает в репозитории бэкенда.
> Требования собраны из кода фронтенда `logomir-admin` и сверены с живым API и его OpenAPI-схемой
> (`https://api.logomir.org/api/schema/`, проверено 30.11.2026). Пути вида `src/...` указывают, где фронт использует поле или эндпоинт.

---

## Контекст

Ты работаешь над бэкендом логопедического центра «Логомир» (Бишкек): Django REST Framework, SimpleJWT, drf-spectacular. Базовый URL: `https://api.logomir.org/api`. Схема: `/api/schema/`, Swagger: `/api/schema/swagger-ui/`.

Клиенты API:

1. **Админка сотрудников** (React): ученики, расписание, оплаты, заявки, контент для мобильного приложения.
2. **Публичный лендинг**: новости, филиалы, тарифы, форма заявки на консультацию.
3. **Кабинет ученика** (`/lessons`) и мобильное приложение.

Фронт уже обновлён и ждёт новые поля как **необязательные**: пока их нет, показывает заглушки («Клиент #12»), а когда они появятся, сразу начнёт их выводить. Текущие поля не ломать, только добавлять и исправлять.

Работай по приоритетам P0 → P1 → P2. По каждому пункту: реализация, миграции, тесты (pytest или DRF APITestCase), запись в CHANGELOG. Схему `/api/schema/` держи актуальной: фронт сверяется по ней.

---

## P0 — безопасность (проверено на проде, исправить первым)

### 1. Анонимная запись в новости и тарифы — критично
Без токена `OPTIONS` отдаёт разрешённые действия: `POST /mobile/news/` → `actions: ["POST"]`, `POST /mobile/tariffs/` → `["POST"]`, `PUT /mobile/tariffs/1/` → `["PUT"]`. В схеме у POST/PUT/PATCH/DELETE этих вью в `security` стоит `{}`. Значит, кто угодно может публиковать новости и менять или удалять тарифы с ценами. Записи на проде не проверялись, только права.
- Чтение (`GET`) публичное, запись — только сотрудникам: `IsAuthenticatedOrReadOnly` плюс проверка роли (см. п. 4).
- Проверь остальные вью на тот же паттерн (`presentations`, `branches`, `achievements`, `games`, `logoped`, `logoped_slot`).

### 2. Уроки доступны без авторизации
`GET /activity/lessons/` без токена отвечает 200 со списком: `user` (id ученика), `description`, `meet_link`, `record_file`. Это персональные данные и ссылки на видеовстречи.
- Аноним — 401. Сотрудник видит все уроки, ученик — только свои (даже если передаст чужой `?user=`). То же для `GET /activity/lessons/{id}/`.

### 3. Публичные эндпоинты не должны проверять токен
С невалидным `Authorization: Bearer …` эндпоинты `GET /mobile/news/`, `/activity/branches/`, `/mobile/tariffs/` отвечают **401**, хотя они публичные. Посетитель с протухшим токеном в браузере теряет новости и филиалы.
- Для публичных вью: `permission_classes = [AllowAny]` **и** `authentication_classes = []` (или аутентификатор, который при невалидном токене не падает). Список: `GET /mobile/news/`, `GET /mobile/news/{id}/`, `GET /activity/branches/`, `GET /mobile/tariffs/`, `POST /web-admin/consultation-requests/` (только POST), `POST /accounts/login/`, `POST /accounts/refresh/`.
- Лендинг уже ходит на них без токена (`publicRequester` в `src/shared/api/news/getNews.ts`, `src/shared/api/branches/getBranches.ts`).

### 4. Роль пользователя и проверка на сервере
В схеме есть `RolesEnum: admin | manager | employee | child`, но **в `GET /accounts/me/` (Profile) поля `roles` нет**, и ответ `POST /accounts/login/` в схеме не описан. Поэтому фронт угадывает роль по `is_child`.
- Добавить `roles` в Profile и в ответ логина. Описать ответ логина в схеме: `{access, refresh, id, roles}`. Фронт уже понимает этот enum (`src/shared/lib/session.ts`).
- Все `/web-admin/*`, а также управление учениками, уроками, оплатами, контентом и логопедами — под permission-классом «сотрудник» (`admin|manager|employee`). Гард на фронте — только UX.
- `POST /accounts/register/` доступен анонимно (так и задумано для приложения). Анонимно можно создать **только** `child`; `is_child=false` без прав админа запрещён.
- Ученик в `/mobile/user-tariffs/`, `/activity/user-achievements/` и `/accounts/children/{id}/*` видит только себя.

### 5. Выход и refresh-токены
Эндпоинта logout в API нет: refresh-токен живёт до истечения срока даже после выхода.
- `POST /accounts/logout/` с телом `{ "refresh": "..." }` → blacklist (`rest_framework_simplejwt.token_blacklist`), ответ 205.
- `POST /accounts/refresh/` отдаёт `access` (уже так) и `refresh` при включённой ротации.

### 6. Оплаты: один путь подтверждения, сумма и слот на сервере
Сейчас два пути с непонятными побочными эффектами:
- «Заявки на оплату» подтверждают через `PATCH /mobile/payments/{id}/` с `status=success` (`src/pages/PaymentRequests/ui/PaymentRequestsPage.tsx`);
- «Записать клиента» делает `POST /mobile/payments/` и затем `POST /mobile/payments/{id}/confirm/`, который создаёт `user_tariff` и первый урок (`src/pages/ClientBooking/ui/ClientBookingPage.tsx`).

Нужно:
- **Ответить фронту:** создаёт ли `PATCH status=success` тариф ученику и урок? Если нет, клиент оплатил и ничего не получил.
- Свести подтверждение к одному сервису: `PATCH status=success` вызывает ту же логику, что `/confirm/`, или запрещён (400 с понятным `detail`). Повторное подтверждение не создаёт второй тариф.
- Описать в схеме реальный ответ `/confirm/`: `{payment, user_tariff, lesson}` (сейчас указан `Payment`). Фронт ждёт `ConfirmPaymentResponse` из `src/shared/api/payments/types.ts`.
- `amount` считать на сервере по тарифу, присланное клиентом игнорировать или сверять.
- Бронь слота атомарно: `select_for_update` + проверка `is_booked` в одной транзакции.
- Желательно `POST /mobile/payments/book/` с `{user, tariff, specialist, first_slot, lesson_type, branch?}`: оплата, подтверждение, тариф и урок в одной транзакции. Для оффлайн-урока принимать `branch`.

### 7. Публичная форма заявки на консультацию
- Троттлинг по IP (фронт обрабатывает 429) и honeypot `website`: если не пустое — ответить 201 и ничего не сохранять.
- Ответ публичному POST минимальный: `{ "id": 1, "status": "new" }`, без `note`, `processed_by` и других внутренних полей.

### 8. Старый хост
Во фронте был прописан `https://api.logomir.info/api`: он не отдаёт CORS-заголовки для `localhost`. Если хост ещё жив, перенаправь его на `api.logomir.org` или отключи, чтобы старые сборки не ходили в никуда. На `api.logomir.org` CORS сейчас `*`. Cookie не используются, так что это работает, но в проде лучше ограничить известными доменами.

---

## P1 — поля и фильтры, которых ждёт админка

| Ресурс | Что уже есть (по схеме) | Что добавить | Где на фронте |
| --- | --- | --- | --- |
| `/accounts/children/` | список (только `page`), деталь `{id}/` (`joined_at`, `is_active`, `attendance`), `{id}/history/` | фильтры `search` (full_name, username, phone_number) и `phone` (точно по цифрам); в ChildDetail — `username`, `gender`; описать формат `attendance`; в history — `lessons_count`, `amount_som` числами | профиль ученика (`StudentProfilePage.tsx`) уже читает деталь и историю; мастер записи ищет клиента, перебирая до 10 страниц (`findStudentByPhone`) |
| `/activity/lessons/` | фильтры по `user`, `lesson_status`, `lesson_type`, `branch`, `time_slot__start_time__*`; `PATCH {id}/` | поля `user_name`, `specialist_name`, `lessons_used`, `lessons_total`; `OrderingFilter` по `time_slot__start_time`; `search`; описать разницу `available / scheduled / active` в `LessonStatusEnum` | карточки сейчас показывают «Ученик #7»; заметка логопеда сохраняется через `PATCH {description}` (`updateLesson.ts`) — подтвердить, что сотрудник может её менять |
| `/mobile/payments/` | список (только `page`) | поля `user_name`, `user_phone`, `tariff_name`; фильтры `status`, `status__in`, `ordering=-created_at`; `amount` одного типа на входе и выходе | таблица оплат сейчас показывает «Клиент #ID»; вкладка «Ожидают» = `pending` + `pay_pending` |
| `/mobile/user-tariffs/` | список (только `page`), `active/` | фильтр `user` (сейчас фронт шлёт `?user=`, но в схеме его нет, поэтому фронт дофильтровывает сам); `lessons_left` — целое число, а не строка | `useUserTariffs.ts` |
| `/accounts/register/` | возвращает `id` | при дубликате номера — 409 `{ "code": "user_exists", "user_id": 123 }` | сейчас дубликат распознаётся по тексту «уже существует» |
| Заявки | — | `GET /web-admin/consultation-requests/stats/` → счётчики по статусам; `POST .../{id}/convert/` → ученик + `linked_user` + `status=converted`; запись бронирует `time_slot` | бейдж в сайдбаре грузит целый список |
| Google Calendar | `oauth2/start/` | всегда `{ "authorization_url": "..." }`; `GET /activity/google/status/` → `{ "connected": true, "email": "..." }` | кнопка «Привязать» видна и тем, кто уже привязал |
| Списки | пагинация `{count, next, previous, results}` | параметр `page_size` (≤ 100) для выпадающих списков | селекты видят только первую страницу учеников и логопедов |

---

## P2 — качество контракта

1. **Схема**: описать реальные ответы там, где сейчас стоит заглушка: `/accounts/login/`, `/mobile/payments/analytics/` (указан `Payment`), `/mobile/payments/{id}/confirm/`, `/mobile/user-tariffs/active/`. Заменить текст в `info.description` схемы на нормальное описание проекта: сейчас там шуточная подпись, а схема публичная.
   Схема расходится с реальными ответами (проверено с токеном админа): `ChildDetail.attendance` приходит объектом `{attended, total, percent}`, а не строкой; `gender` приходит как `"male"`, хотя `GenderEnum` — `Male | Female`; `UserTariff.lessons_left` и поля истории ученика приходят числами, хотя в схеме это строки. Привести либо данные, либо схему к одному виду. Фронт сейчас принимает оба варианта.
   **Аналитика**: KPI `upcoming_lessons` в `/web-admin/analytics/` считает и прошедшие уроки со статусом `scheduled` (урок от 19.11 засчитан как предстоящий, а список `upcoming_lessons` при этом пустой). Считать по дате. Прошедшие уроки автоматически переводить в `completed`/`cancelled` или дать эндпоинт отметки посещения.
2. **Опечатки в полях** с обратной совместимостью: новости `decription` → `description`, логопеды `raiting` → `rating`.
3. **Очистка полей через PATCH**: пустая строка или `null` очищает текст; `image: null` / `file: null` удаляет файл.
4. **Единый формат ошибок**: `{"detail": "...", "code": "...", "<field>": ["..."]}`.
5. **Загрузка файлов**: проверять размер и MIME по содержимому (новости — изображения; презентации — pdf/pptx; чеки — jpg/png/pdf; игры — изображения и аудио mp3/wav/ogg).
6. **Публичные тарифы для лендинга**: сейчас на лендинге 4 формата × планы захардкожены в переводах фронта. Добавить в `Tariff` поля `format` и `plan`, тексты на ru/kg; в заявку на консультацию — `tariff` (id) вместо текста в `message`.
7. **Аватар**: загрузка файлом в `PATCH /accounts/me/` (сейчас только строка).
8. **Пути аналитики**: алиас `/web-admin/analytics/payments/` для `/mobile/payments/analytics/`.

---

## Критерии готовности

- [ ] Без токена: `OPTIONS /mobile/news/` и `/mobile/tariffs/` не показывают `POST`/`PUT`; `GET /activity/lessons/` → 401.
- [ ] С невалидным токеном публичные `GET` новостей, филиалов и тарифов → 200.
- [ ] `/accounts/me/` и логин возвращают `roles`; анонимная регистрация не создаёт сотрудника; ученик не видит чужие уроки и тарифы.
- [ ] После `POST /accounts/logout/` старый refresh-токен не обновляется.
- [ ] Подтверждение оплаты любым путём создаёт тариф ровно один раз; сумма считается на сервере; из двух параллельных броней одного слота успешна только одна.
- [ ] Новые поля из P1 есть в `/api/schema/`.
- [ ] Тесты на всё перечисленное зелёные.

В ответе перечисли, что сделано, какие поля и эндпоинты появились (с примерами JSON) и что требует решения продукта. Особенно жду ответ на вопрос из п. 6 про `PATCH status=success`.
