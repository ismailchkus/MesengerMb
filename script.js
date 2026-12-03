const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('input');
const sendBtn = document.getElementById('send');

let pressTimer;

function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = 'message';

  const time = new Date().toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });

  msgDiv.innerHTML = `
    <span class="text">${escapeHtml(text)}</span>
    <span class="time">${time}</span>
  `;

  // --- УДАЛЕНИЕ ---
  // 1. ПКМ на ПК
  msgDiv.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    deleteMessage(msgDiv);
  });

  // 2. Долгое нажатие на телефоне
  msgDiv.addEventListener('touchstart', () => {
    pressTimer = setTimeout(() => deleteMessage(msgDiv), 500);
  }, { passive: true });

  msgDiv.addEventListener('touchend', () => clearTimeout(pressTimer));
  msgDiv.addEventListener('touchmove', () => clearTimeout(pressTimer));

  // Добавляем на страницу
  messagesEl.appendChild(msgDiv);

  // Очищаем и скроллим
  inputEl.value = '';
  inputEl.focus();
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function deleteMessage(element) {
  element.style.animation = 'popOut 0.15s ease-in forwards';
  element.addEventListener('animationend', () => element.remove());
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

sendBtn.addEventListener('click', sendMessage);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMessage();
});
