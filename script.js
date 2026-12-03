const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Раздаем статические файлы из текущей папки
app.use(express.static(__dirname));

// Хранилище сообщений в оперативной памяти (чтобы новые посетители видели историю)
let messages = [];

io.on('connection', (socket) => {
  console.log('Пользователь подключился');

  // Отправляем новому пользователю историю сообщений
  socket.emit('chat history', messages);

  // Когда пользователь отправляет сообщение
  socket.on('chat message', (data) => {
    const msgData = {
      id: Date.now().toString(),
      text: data.text,
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };
    
    // Сохраняем в память сервера
    messages.push(msgData);
    
    // Отправляем ВСЕМ пользователям (включая отправителя)
    io.emit('chat message', msgData);
  });

  // Когда пользователь удаляет сообщение
  socket.on('delete message', (msgId) => {
    // Удаляем из памяти сервера
    messages = messages.filter(m => m.id !== msgId);
    // Просим всех пользователей удалить его с экрана
    io.emit('message deleted', msgId);
  });

  socket.on('disconnect', () => {
    console.log('Пользователь отключился');
  });
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Сервер работает на порту ${PORT}`);
});
