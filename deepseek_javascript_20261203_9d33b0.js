const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// База данных SQLite (файл создастся автоматически)
const db = new sqlite3.Database(path.join(__dirname, 'chat.db'));

// Инициализация таблицы
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL DEFAULT 'Гость',
      text      TEXT    NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
});

// Middleware
app.use(express.json({ limit: '5kb' }));
// Раздаем статические файлы из папки public
app.use(express.static(path.join(__dirname, 'public')));

// API: Получить все сообщения
app.get('/api/messages', (req, res) => {
  db.all('SELECT id, name, text, created_at FROM messages ORDER BY id ASC LIMIT 500', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API: Получить только новые сообщения (Long-polling)
app.get('/api/messages/since/:id', (req, res) => {
  const lastId = parseInt(req.params.id, 10) || 0;
  const start = Date.now();
  
  const tryFetch = () => {
    db.all('SELECT id, name, text, created_at FROM messages WHERE id > ? ORDER BY id ASC', [lastId], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows && rows.length > 0) return res.json(rows);
      if (Date.now() - start > 25000) return res.json([]); // Таймаут
      setTimeout(tryFetch, 1500);
    });
  };
  tryFetch();
});

// API: Отправить сообщение
app.post('/api/messages', (req, res) => {
  let { name, text } = req.body || {};
  
  if (typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Пустое сообщение' });
  }
  
  text = text.trim().slice(0, 2000);
  const safeName = (typeof name === 'string' && name.trim()) ? name.trim().slice(0, 40) : 'Гость';

  db.run('INSERT INTO messages (name, text, created_at) VALUES (?, ?, ?)', [safeName, text, Date.now()], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    
    db.get('SELECT id, name, text, created_at FROM messages WHERE id = ?', [this.lastID], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    });
  });
});

// Запуск
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});