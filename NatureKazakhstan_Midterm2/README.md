# NatureKazakhstan — Final Assessment

Сайт о природных местах Казахстана. Final Assessment: HTML, CSS, Vanilla JavaScript, Node.js, Express и PostgreSQL.

## Team
- Әсіреп Ералы
- Рабхат Алманияз
- Кенжабай Равиль

## Features
- Адаптивные страницы главная / горы / озёра; поиск, фильтры, сортировка, избранное, модальное окно и тема.
- Карточки загружаются через `GET /api/items` из PostgreSQL.
- Форма поездки проверяется в браузере и сохраняется через `POST /api/requests`.
- `admin.html`: просмотр заявок, добавление и удаление карточек.

| Участник | Feature 1 | Feature 2 |
|---|---|---|
| Әсіреп Ералы | R1 · Бургер-меню | Кнопка «Наверх» |
| Рабхат Алманияз | R3 · Карточки из данных с поиском и фильтром | Модальное окно с подробностями |
| Кенжабай Равиль | R4 · Валидация формы | R2 · Тёмная/светлая тема (localStorage) |


| Feature | Страница | Файл |
|---|---|---|
| R1 Бургер-меню | все страницы | `js/common.js` |
| R2 Тема (класс на `<body>`, выбор в `localStorage`) | все страницы | `js/common.js`, `js/theme-init.js` |
| Кнопка «Наверх» | все страницы | `js/common.js` |
| Анимация появления при прокрутке | все страницы | `js/common.js` |
| R3 Карточки из массива (30 мест), поиск, фильтр, «Ничего не найдено» | главная, горы, озёра | `js/data.js`, `js/cards.js` |
| Сортировка по названию (А→Я, Я→А) | главная, горы, озёра | `js/cards.js` |
| Кнопка «Показать ещё» (по 6 карточек) | главная, горы, озёра | `js/cards.js` |
| Модальное окно (×, клик вне окна, Esc) | главная, горы, озёра | `js/cards.js` |
| Избранное: сердечко, счётчик в шапке, раздел «Избранное» | все страницы (раздел — на главной) | `js/favorites.js`, `js/cards.js` |
| R4 Форма «Запланируйте поездку» (с выбором направления) | главная | `js/form.js` |


## Requirements
- Node.js 18
- PostgreSQL 16

## Run on a new computer
1. Install Node.js and PostgreSQL.
2. Create database `naturekazakhstan` in PostgreSQL.
3. Copy `.env.example` to `.env` and enter your local PostgreSQL username and password.
4. Install packages: `npm install`.
5. Create tables: `psql -U postgres -d naturekazakhstan -f database/schema.sql`.
6. Add initial places: `psql -U postgres -d naturekazakhstan -f database/seed.sql`.
7. Start server: `npm start`.
8. Open `http://localhost:3000`; admin page: `http://localhost:3000/admin.html`.

## API
| Method | Route | Description |
|---|---|---|
| GET | `/api/items` | Returns all places |
| POST | `/api/items` | Adds a place (admin) |
| DELETE | `/api/items/:id` | Deletes a place (admin) |
| POST | `/api/requests` | Validates and saves a visitor request |
| GET | `/api/requests` | Returns visitor requests (admin) |

## Database tables
### items
`id`, `name`, `category`, `pages`, `image`, `location`, `summary`, `details`, `see`, `best`, `tips`, `eco`, `facts`.

### requests
`id`, `name`, `email`, `phone`, `destination`, `trip_date`, `guests`, `comment`, `created_at`.

## Security notes
- All visitor values in SQL queries use PostgreSQL placeholders (`$1`, `$2`, ...).
- Database credentials are stored in `.env`; never commit `.env`.
- `node_modules/` is ignored by Git.
- Visitor text is inserted into the admin page using `textContent`, not `innerHTML`.

