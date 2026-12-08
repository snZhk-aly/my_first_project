const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const booksRouter = require('./routes/books');
const authorsRouter = require('./routes/authors');

app.use(express.json());

// Логирование
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Роуты
app.use('/api/books', booksRouter);
app.use('/api/authors', authorsRouter);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработка ошибок (включая ошибки БД)
app.use((err, req, res, next) => {
  console.error('Ошибка:', err.message);
  
  // Нарушение уникальности (например, ISBN)
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(409).json({ error: 'Конфликт данных: запись с такими данными уже существует' });
  }

  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`API доступен по адресу: http://localhost:${PORT}/api/books`);
});