# Database Practice API

## Запуск
1. `npm install`
2. `npx knex migrate:latest`
3. `npx knex seed:run`
4. `node app.js`

## Структура БД
- `authors` (id, name, bio, created_at)
- `categories` (id, name, description)
- `books` (id, title, author_id, category_id, isbn, year, created_at, updated_at)

## Endpoints
- `GET /api/books?page=1&limit=10` — список книг
- `GET /api/books/:id` — книга по ID
- `POST /api/books` — создание книги
- `PUT /api/books/:id` — обновление книги
- `DELETE /api/books/:id` — удаление книги
- `GET /api/authors` — список авторов
- `GET /api/authors/:id/books` — книги автора
- `POST /api/authors` — создание автора