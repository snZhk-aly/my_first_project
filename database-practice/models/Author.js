const db = require('../db');

const Author = {
  async getAll() {
    return db('authors').select('*');
  },

  async getById(id) {
    return db('authors').where('id', id).first();
  },

  async getWithBooks(id) {
    const author = await this.getById(id);
    if (!author) return null;
    const books = await db('books').where('author_id', id);
    return { ...author, books };
  },

  async create(authorData) {
    const [id] = await db('authors').insert(authorData).returning('id');
    return this.getById(id.id || id);
  }
};

module.exports = Author;