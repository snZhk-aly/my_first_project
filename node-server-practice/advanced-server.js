const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

let users = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com' },
  { id: 2, name: 'Петр Петров', email: 'petr@example.com' },
  { id: 3, name: 'Мария Сидорова', email: 'maria@example.com' }
];

// Middleware: логирование
function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.socket.remoteAddress}`);
  next();
}

// Middleware: парсинг JSON
function parseJsonBody(req, res, next) {
  if (req.method === 'POST' || req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        if (body) req.body = JSON.parse(body);
        next();
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Неверный формат JSON' }));
      }
    });
  } else {
    next();
  }
}

// Middleware: статические файлы
function staticFiles(req, res, next) {
  const parsedUrl = url.parse(req.url, true);

  if (parsedUrl.pathname.startsWith('/api/')) {
    next();
    return;
  }

  let filePath = parsedUrl.pathname === '/' ? '/client.html' : parsedUrl.pathname;
  // Убираем ведущий слэш для path.join, чтобы путь не стал абсолютным
  filePath = path.join(__dirname, filePath.replace(/^\/+/, ''));

  fs.readFile(filePath, (err, data) => {
    if (err) {
      next(); // Если файл не найден, идём дальше (к 404)
      return;
    }

    const extname = path.extname(filePath);
    const contentTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg'
    };
    const contentType = contentTypes[extname] || 'text/plain';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// Главный роутер
function handleRoutes(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  if (pathname === '/api/users' && method === 'GET') handleGetUsers(req, res);
  else if (pathname === '/api/users' && method === 'POST') handleCreateUser(req, res);
  else if (pathname.startsWith('/api/users/') && method === 'GET') handleGetUser(req, res, pathname);
  else if (pathname.startsWith('/api/users/') && method === 'PUT') handleUpdateUser(req, res, pathname);
  else if (pathname.startsWith('/api/users/') && method === 'DELETE') handleDeleteUser(req, res, pathname);
  else if (pathname === '/api/status' && method === 'GET') handleStatus(req, res);
  else handleNotFound(req, res);
}

// Обработчики API
function handleGetUsers(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(users));
}

function handleGetUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3]);
  const user = users.find(u => u.id === userId);
  if (!user) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(user));
}

function handleCreateUser(req, res) {
  if (!req.body || !req.body.name || !req.body.email) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Имя и email обязательны' }));
    return;
  }
  const user = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name: req.body.name,
    email: req.body.email
  };
  users.push(user);
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(user));
}

function handleUpdateUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3]);
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }
  users[userIndex] = { ...users[userIndex], ...req.body };
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(users[userIndex]));
}

function handleDeleteUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3]);
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }
  const deletedUser = users.splice(userIndex, 1)[0];
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Пользователь удален', user: deletedUser }));
}

function handleStatus(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    status: 'Server is running',
    timestamp: new Date().toISOString(),
    usersCount: users.length,
    memoryUsage: process.memoryUsage()
  }));
}

function handleNotFound(req, res) {
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Маршрут не найден' }));
}

// Создание сервера
const server = http.createServer((req, res) => {
  // Заголовки CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Функция для последовательного запуска middleware
  function applyMiddleware(req, res, middlewares, index = 0) {
    if (index < middlewares.length) {
      middlewares[index](req, res, () => {
        applyMiddleware(req, res, middlewares, index + 1);
      });
    }
  }

  applyMiddleware(req, res, [
    logger,
    parseJsonBody,
    staticFiles,
    handleRoutes
  ]);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Продвинутый сервер запущен на порту ${PORT}`);
  console.log(`Откройте в браузере: http://localhost:${PORT}/`);
});