const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET /api/books
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const result = await Book.getAll(page, limit);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.getById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Книга не найдена' });
    res.status(200).json({ data: book });
  } catch (err) {
    next(err);
  }
});

// POST /api/books
router.post('/', async (req, res, next) => {
  try {
    const { title, author_id, category_id, isbn, year } = req.body;
    if (!title || !author_id) {
      return res.status(400).json({ error: 'Поля title и author_id обязательны' });
    }
    const book = await Book.create({ title, author_id, category_id, isbn, year });
    res.status(201).json({ message: 'Книга создана', data: book });
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id
router.put('/:id', async (req, res, next) => {
  try {
    const book = await Book.update(req.params.id, req.body);
    if (!book) return res.status(404).json({ error: 'Книга не найдена' });
    res.status(200).json({ message: 'Книга обновлена', data: book });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Book.delete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Книга не найдена' });
    res.status(200).json({ message: 'Книга удалена' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;