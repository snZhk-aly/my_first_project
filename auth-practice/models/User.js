const db = require('../db');
const bcrypt = require('bcryptjs');

const User = {
  // Создание пользователя с хешированием пароля
  async create(email, password, role = 'user') {
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [id] = await db('users').insert({ email, password_hash, role }).returning('id');
    return this.findById(id.id || id);
  },

  // Поиск по email
  async findByEmail(email) {
    return db('users').where({ email }).first();
  },

  // Поиск по ID
  async findById(id) {
    return db('users').where({ id }).select('id', 'email', 'role', 'created_at').first();
  },

  // Проверка пароля
  async verifyPassword(plainPassword, hash) {
    return bcrypt.compare(plainPassword, hash);
  },

  // Обновление данных (например, email или роль)
  async update(id, data) {
    await db('users').where({ id }).update({ ...data, updated_at: db.fn.now() });
    return this.findById(id);
  }
};

module.exports = User;