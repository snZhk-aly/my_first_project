const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// База данных (в памяти)
let books = [
  { 
    id: 1, 
    title: "JavaScript для начинающих", 
    author: "Иван Иванов", 
    year: 2023, 
    isbn: "123-456-789", 
    genre: "Программирование", 
    available: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// ==================== ЧАСТЬ A: GET ====================

// GET /api/books - все книги с фильтрацией и пагинацией
app.get('/api/books', (req, res) => {
  const { author, genre, year, page = 1, limit = 10 } = req.query;
  let filteredBooks = books;

  if (author) filteredBooks = filteredBooks.filter(b => b.author.toLowerCase().includes(author.toLowerCase()));
  if (genre) filteredBooks = filteredBooks.filter(b => b.genre.toLowerCase() === genre.toLowerCase());
  if (year) filteredBooks = filteredBooks.filter(b => b.year === parseInt(year));

  // Пагинация
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = pageNum * limitNum;
  const paginatedBooks = filteredBooks.slice(startIndex, endIndex);

  res.status(200).json({
    data: paginatedBooks,
    pagination: {
      total: filteredBooks.length,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(filteredBooks.length / limitNum)
    }
  });
});

// GET /api/books/:id - книга по ID
app.get('/api/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const book = books.find(b => b.id === bookId);

  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  res.status(200).json({ data: book });
});

// ==================== ЧАСТЬ B: POST ====================

app.post('/api/books', (req, res) => {
  const { title, author, year, isbn, genre } = req.body;

  // Валидация обязательных полей
  if (!title || !author) {
    return res.status(400).json({ error: 'Поля title и author обязательны' });
  }

  // Проверка уникальности ISBN
  if (isbn && books.some(b => b.isbn === isbn)) {
    return res.status(409).json({ error: 'Книга с таким ISBN уже существует' });
  }

  const newBook = {
    id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
    title,
    author,
    year: year ? parseInt(year) : null,
    isbn: isbn || null,
    genre: genre || 'Не указан',
    available: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  books.push(newBook);
  res.status(201).json({ message: 'Книга создана', data: newBook });
});

// ==================== ЧАСТЬ C: PUT и PATCH ====================

// PUT - полное обновление (все поля должны быть переданы)
app.put('/api/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const { title, author, year, isbn, genre, available } = req.body;

  if (!title || !author) {
    return res.status(400).json({ error: 'Поля title и author обязательны при PUT-запросе' });
  }

  // Проверка ISBN на уникальность (кроме текущей книги)
  if (isbn && books.some(b => b.isbn === isbn && b.id !== bookId)) {
    return res.status(409).json({ error: 'Книга с таким ISBN уже существует' });
  }

  books[bookIndex] = {
    ...books[bookIndex],
    title,
    author,
    year: year ? parseInt(year) : books[bookIndex].year,
    isbn: isbn || books[bookIndex].isbn,
    genre: genre || books[bookIndex].genre,
    available: available !== undefined ? available : books[bookIndex].available,
    updatedAt: new Date().toISOString()
  };

  res.status(200).json({ message: 'Книга полностью обновлена', data: books[bookIndex] });
});

// PATCH - частичное обновление (передаем только то, что меняем)
app.patch('/api/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const updates = req.body;

  // Если меняем ISBN, проверяем уникальность
  if (updates.isbn && books.some(b => b.isbn === updates.isbn && b.id !== bookId)) {
    return res.status(409).json({ error: 'Книга с таким ISBN уже существует' });
  }

  books[bookIndex] = {
    ...books[bookIndex],
    ...updates,
    id: bookId, // ID менять нельзя
    updatedAt: new Date().toISOString()
  };

  res.status(200).json({ message: 'Книга частично обновлена', data: books[bookIndex] });
});

// ====================ЧАСТЬ D: DELETE====================

app.delete('/api/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const deletedBook = books.splice(bookIndex, 1)[0];
  res.status(200).json({ message: 'Книга удалена', data: deletedBook });
});

// ===============oБРАБОТКА 404 И ОШИБОК ==============

// 404 - Маршрут не найден
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден', path: req.originalUrl });
});

// Централизованная обработка ошибок (500)
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err.stack);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// =============ЗАПУСК==================

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`API доступен по адресу: http://localhost:${PORT}/api/books`);
});