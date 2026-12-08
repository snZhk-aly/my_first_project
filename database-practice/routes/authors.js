const express = require('express');
const router = express.Router();
const Author = require('../models/Author');

router.get('/', async (req, res, next) => {
  try {
    const authors = await Author.getAll();
    res.status(200).json({ data: authors });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/books', async (req, res, next) => {
  try {
    const result = await Author.getWithBooks(req.params.id);
    if (!result) return res.status(404).json({ error: 'Автор не найден' });
    res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (!name) return res.status(400).json({ error: 'Поле name обязательно' });
    const author = await Author.create({ name, bio });
    res.status(201).json({ message: 'Автор создан', data: author });
  } catch (err) {
    next(err);
  }
});

module.exports = router;