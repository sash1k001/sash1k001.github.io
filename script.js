'use strict';

const portfolio = document.querySelector('#portfolio');
const taskButton = document.querySelector('#task-button');
const emptyDesktop = document.querySelector('#desktop-empty');
const startButton = document.querySelector('#start-button');
const startMenu = document.querySelector('#start-menu');
const dialog = document.querySelector('#info-dialog');

const technologies = {
  csharp: { title: 'C#', description: 'Строгая типизация, объектный подход и логика приложений. Один из языков, на которых я занимался разработкой.', tag: 'BACKEND · LANGUAGE · .cs' },
  dotnet: { title: '.NET', description: 'Платформа для разработки на C#. Серверная часть, обработка запросов и взаимодействие с данными — часть моего стека.', tag: 'BACKEND · PLATFORM · .dll' },
  javascript: { title: 'JavaScript', description: 'Поведение страницы, работа с событиями и логика в браузере. Использовал для разработки веб-интерфейсов.', tag: 'FRONTEND · LANGUAGE · .js' },
  react: { title: 'React', description: 'Интерфейс из компонентов: состояние, события и отображение данных. Библиотека, с которой я работал на фронтенде.', tag: 'FRONTEND · UI LIBRARY · .jsx' },
  postgres: { title: 'PostgreSQL', description: 'Реляционная база данных: таблицы, связи и хранение данных приложения. Работал с PostgreSQL и SQL-запросами.', tag: 'DATA · DATABASE · .db' },
  sql: { title: 'SQL', description: 'Язык работы с данными: выборки, фильтрация, объединение таблиц и изменение записей. Использовал вместе с базами данных.', tag: 'DATA · QUERY LANGUAGE · .sql' },
  docker: { title: 'Docker', description: 'Контейнеры для приложений и их окружения. Инструмент, который использовал в процессе разработки.', tag: 'TOOLS · CONTAINERS · .yml' }
};

function setStartMenu(open) {
  startMenu.hidden = !open;
  startButton.setAttribute('aria-expanded', String(open));
}

function showPortfolio(show) {
  portfolio.hidden = !show;
  emptyDesktop.hidden = show;
  taskButton.classList.toggle('is-active', show);
  taskButton.setAttribute('aria-label', show ? 'Свернуть sash1k.exe' : 'Открыть sash1k.exe');
}

function navigateTo(section) {
  showPortfolio(true);
  setStartMenu(false);
  const target = document.getElementById(section);
  if (target) {
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + section);
  }
}

document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => navigateTo(button.dataset.go));
});
document.querySelectorAll('.page-nav a, .hero-actions a, .page-footer a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    navigateTo(link.getAttribute('href').slice(1));
  });
});

startButton.addEventListener('click', () => setStartMenu(startMenu.hidden));
document.addEventListener('click', event => {
  if (!startMenu.contains(event.target) && !startButton.contains(event.target)) setStartMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setStartMenu(false);
});
document.querySelector('#minimize').addEventListener('click', () => showPortfolio(false));
document.querySelector('#close-window').addEventListener('click', () => showPortfolio(false));
document.querySelector('#reopen').addEventListener('click', () => showPortfolio(true));
taskButton.addEventListener('click', () => showPortfolio(portfolio.hidden));

function toggleMaximize() {
  const maximized = portfolio.classList.toggle('is-maximized');
  document.querySelector('#maximize').setAttribute('aria-label', maximized ? 'Восстановить размер окна' : 'Развернуть окно');
}
document.querySelector('#maximize').addEventListener('click', toggleMaximize);
document.querySelector('#main-titlebar').addEventListener('dblclick', event => {
  if (!event.target.closest('button')) toggleMaximize();
});

function showInfo(title, description, tag = '') {
  document.querySelector('#dialog-heading').textContent = title;
  document.querySelector('#dialog-description').textContent = description;
  document.querySelector('#dialog-tag').textContent = tag;
  document.querySelector('#dialog-title').textContent = title + ' — свойства';
  setStartMenu(false);
  if (!dialog.open) dialog.showModal();
}

function showHelp() {
  showInfo('sash1k Desktop', 'Мой личный уголок интернета в духе Windows 95. Ярлыки открывают разделы, в папке «Мой стек» можно выбрать технологию, а окно — свернуть и открыть снова через панель задач.', 'ЛИЧНЫЙ САЙТ · WINDOWS 95 EDITION');
}
document.querySelector('#help').addEventListener('click', showHelp);
document.querySelector('#start-help').addEventListener('click', showHelp);
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#dialog-ok').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});

document.querySelectorAll('.tech-file').forEach(file => {
  file.addEventListener('click', () => {
    const technology = technologies[file.dataset.tech];
    if (technology) showInfo(technology.title, technology.description, technology.tag);
  });
});
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    document.querySelectorAll('.tech-file').forEach(file => {
      const visible = category === 'all' || file.dataset.category === category;
      file.hidden = !visible;
      if (visible) count++;
    });
    const noun = count === 1 ? 'объект' : count > 1 && count < 5 ? 'объекта' : 'объектов';
    document.querySelector('#file-count').textContent = count + ' ' + noun;
  });
});

document.querySelector('#copy-nickname').addEventListener('click', async () => {
  const feedback = document.querySelector('#copy-feedback');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText('sash1k');
    } else {
      const temporary = document.createElement('textarea');
      temporary.value = 'sash1k';
      temporary.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(temporary);
      temporary.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } finally { temporary.remove(); }
      if (!copied) throw new Error('Clipboard unavailable');
    }
    feedback.textContent = 'Готово! sash1k в буфере обмена.';
    document.querySelector('#copy-nickname').focus({ preventScroll: true });
  } catch {
    feedback.textContent = 'Мой ник: sash1k — выдели и скопируй.';
  }
});

function updateClock() {
  const now = new Date();
  const clock = document.querySelector('#clock');
  clock.textContent = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  clock.dateTime = now.toISOString();
  clock.title = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  document.querySelector('#year').textContent = now.getFullYear();
}
updateClock();
setInterval(updateClock, 1000);

const navLinks = document.querySelectorAll('.page-nav a');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === '#' + entry.target.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-8% 0px -60% 0px', threshold: 0 });
document.querySelectorAll('section[id]').forEach(section => observer.observe(section));
showPortfolio(true);
