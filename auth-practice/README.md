# Auth Practice API

## Установка
1. `npm install`
2. `npx knex migrate:latest`
3. `node app.js`

## Endpoints
- `POST /api/auth/register` — регистрация
- `POST /api/auth/login` — логин (возвращает JWT)
- `GET /api/protected` — защищенный роут (требует токен)
- `GET /api/admin` — только для роли admin

## Тестирование
Используйте файл `requests.http` или Postman.