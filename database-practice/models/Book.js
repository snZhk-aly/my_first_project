const db = require('../db');

const Book = {
  async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const books = await db('books').select('*').limit(limit).offset(offset);
    const [{ count }] = await db('books').count('* as count');
    return {
      data: books,
      pagination: {
        total: parseInt(count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(parseInt(count) / limit)
      }
    };
  },

  async getById(id) {
    return db('books')
      .join('authors', 'books.author_id', 'authors.id')
      .join('categories', 'books.category_id', 'categories.id')
      .select('books.*', 'authors.name as author_name', 'categories.name as category_name')
      .where('books.id', id)
      .first();
  },

  async create(bookData) {
    const [id] = await db('books').insert(bookData).returning('id');
    return this.getById(id.id || id);
  },

  async update(id, bookData) {
    await db('books').where('id', id).update({ ...bookData, updated_at: db.fn.now() });
    return this.getById(id);
  },

  async delete(id) {
    return db('books').where('id', id).del();
  }
};

module.exports = Book;