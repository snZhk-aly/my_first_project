const jwt = require('jsonwebtoken');
const JWT_SECRET = 'super_secret_key_change_in_production';

// Проверка токена
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Токен не предоставлен' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Недействительный токен' });
    }
    req.user = user; // { userId, email, role }
    next();
  });
}

// Проверка роли
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Доступ запрещен: недостаточно прав' });
    }
    next();
  };
}

module.exports = { authenticateToken, requireRole, JWT_SECRET };