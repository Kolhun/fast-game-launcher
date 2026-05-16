const NEWS_ITEMS = [
  { id: 1, className: 'news-card--1', text: 'Текст' },
  { id: 2, className: 'news-card--2', text: 'Текст' },
  { id: 3, className: 'news-card--3', text: 'Текст' },
];

const SERVER_STATUSES = [
  {
    region: 'Fast: Россия',
    message: 'Сервер в режиме оффлайн',
    status: 'offline',
  },
];

const STATUS_DOT_CLASS = {
  online: 'server-status__dot--online',
  checking: 'server-status__dot--checking',
  offline: 'server-status__dot--offline',
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function updateMoscowClock() {
  const el = document.getElementById('moscow-clock');
  if (!el) return;
  const parts = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  el.textContent = `${hour}:${minute} МСК`;
}

function renderNewsCards() {
  const grid = document.getElementById('news-grid');
  if (!grid) return;

  grid.innerHTML = NEWS_ITEMS.map(
    (item) => `
      <article class="news-card ${item.className}" data-news-id="${item.id}">
        <div class="news-card__overlay">
          <p class="news-card__text">${item.text}</p>
        </div>
      </article>
    `,
  ).join('');
}

function renderServerStatuses() {
  const list = document.getElementById('server-status');
  if (!list) return;

  list.innerHTML = SERVER_STATUSES.map(
    (s) => `
      <li class="server-status__item">
        <span class="server-status__dot ${STATUS_DOT_CLASS[s.status]}" aria-hidden="true"></span>
        <span>
          <span class="server-status__region">${s.region}</span>
          <span class="server-status__message"> ${s.message}</span>
        </span>
      </li>
    `,
  ).join('');
}

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

function bindTitlebarButton(id, action) {
  const btn = document.getElementById(id);
  if (!btn) return;

  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.launcher?.[action]) {
      console.error(`launcher.${action} is not available`);
      return;
    }
    try {
      await window.launcher[action]();
    } catch (err) {
      console.error(`Window action "${action}" failed:`, err);
    }
  });
}

function bindWindowControls() {
  bindTitlebarButton('btn-minimize', 'minimize');
  bindTitlebarButton('btn-maximize', 'maximize');
  bindTitlebarButton('btn-close', 'close');
}

function bindPlayButton() {
  const btn = document.getElementById('btn-play');
  const select = document.getElementById('server-select');
  if (!btn || !window.launcher) return;

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const server = select?.value ?? 'live';
      const result = await window.launcher.launchGame({ server });
      showToast(result?.message ?? 'Запуск…');
    } catch (err) {
      showToast(err.message || 'Ошибка запуска');
    } finally {
      btn.disabled = false;
    }
  });
}

function bindSidebarNav() {
  const items = document.querySelectorAll('.sidebar__item');
  items.forEach((item) => {
    item.addEventListener('click', () => {
      items.forEach((i) => i.classList.remove('sidebar__item--active'));
      item.classList.add('sidebar__item--active');
    });
  });
}

function init() {
  updateMoscowClock();
  setInterval(updateMoscowClock, 30_000);
  renderNewsCards();
  renderServerStatuses();
  bindWindowControls();
  bindPlayButton();
  bindSidebarNav();
}

document.addEventListener('DOMContentLoaded', init);
