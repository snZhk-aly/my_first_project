const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const authRoutes = require('./routes/auth');
const { authenticateToken, requireRole } = require('./middleware/auth');

app.use(express.json());

// Логирование
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Публичные роуты
app.use('/api/auth', authRoutes);

// Защищенный роут (доступен только авторизованным)
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ message: 'Вы получили доступ к защищенному ресурсу', user: req.user });
});

// Защищенный роут только для админов
app.get('/api/admin', authenticateToken, requireRole('admin'), (req, res) => {
  res.json({ message: 'Добро пожаловать, администратор!', user: req.user });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Централизованная обработка ошибок
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`API доступен по адресу: http://localhost:${PORT}/api/auth/register`);
});