// Epoch — Personal AI/ML Study Assistant
// Vanilla JS single-page app. All data stays in localStorage.

import { MODULES, ALL_LESSONS, FLASHCARDS, QUIZ_QUESTIONS } from './data/index.js';
import {
  loadState,
  saveState,
  clearStoredState,
  createDefaultState,
  createBackup,
  parseBackup,
  requestPersistentStorage,
  uid,
  dateKey,
  getCardState,
  isCardDue,
  scheduleCard,
  getActivity,
  recordActivity,
  computeStreak,
  lastSevenDays,
  ensureDailyTasks,
  MASTERED_LEVEL
} from './store.js';
import { answerQuestion, SUGGESTED_TOPICS } from './tutor.js';

// ---------- Constants ----------

const MODULE_MAP = new Map(MODULES.map((module) => [module.id, module]));
const LESSON_MAP = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]));
const GOAL_RING_RADIUS = 50;
const GOAL_RING_CIRCUMFERENCE = 2 * Math.PI * GOAL_RING_RADIUS;
const TIMER_RING_RADIUS = 114;
const TIMER_RING_CIRCUMFERENCE = 2 * Math.PI * TIMER_RING_RADIUS;
const QUIZ_LENGTH = 5;
const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const VIEW_META = {
  overview: { title: 'Overview', kicker: 'Your study hub' },
  learn: { title: 'Learning path', kicker: '24 lessons · 6 modules' },
  flashcards: { title: 'Flashcards', kicker: 'Spaced repetition' },
  practice: { title: 'Practice quiz', kicker: 'Test your recall' },
  focus: { title: 'Focus timer', kicker: 'Deep work sessions' },
  notes: { title: 'Notes', kicker: 'Your second brain' },
  tutor: { title: 'Course tutor', kicker: 'Ask the course library' }
};

const TIMER_MODES = {
  focus: { label: 'Focus', minutes: 25, kind: 'focus' },
  short: { label: 'Short break', minutes: 5, kind: 'break' },
  long: { label: 'Long break', minutes: 15, kind: 'break' }
};

const TIMER_RITUAL = [
  'Pick one concrete outcome for this session.',
  'Put your phone out of reach and close extra tabs.',
  'Write a question you want to answer in the box below.',
  'When the timer rings, stand up and stretch for five minutes.'
];

// ---------- Inline icons (no icon library needed) ----------

const ICONS = {
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  sigma: '<polyline points="18 7 6 7 12 12 6 17 18 17"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
  sparkles: '<path d="M9.9 15.5A2 2 0 0 0 8.5 14.1l-6.1-1.6a.5.5 0 0 1 0-1L8.5 9.9A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1l-6.1 1.6a2 2 0 0 0-1.4 1.4l-1.6 6.1a.5.5 0 0 1-1 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.2 2.3 2.3 4.7-4.9"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  play: '<path d="M7 4.5v15l12-7.5Z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
  rotateCcw: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'
};

function icon(name, size = 18) {
  const body = ICONS[name] || '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// ---------- Small helpers ----------

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function formatTopbarDate(date = new Date()) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function morningGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatNoteDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (dateKey(date) === dateKey(now)) return `Today, ${time}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (dateKey(date) === dateKey(yesterday)) return `Yesterday, ${time}`;
  const opts = { month: 'short', day: 'numeric' };
  if (date.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return date.toLocaleDateString('en-US', opts);
}

function formatShortDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function moduleStyle(module) {
  return `style="--m-color:${module.accent}"`;
}

function modulePill(module) {
  return `<span class="module-pill" ${moduleStyle(module)}>${icon(module.icon, 13)} ${escapeHTML(module.title)}</span>`;
}

// ---------- State ----------

let state = loadState();
if (ensureDailyTasks(state)) saveState(state);

const ui = {
  view: 'overview',
  openModule: null,
  flash: { filter: 'all', session: null },
  quizModule: 'all',
  quiz: null,
  timer: { mode: 'focus', duration: 25 * 60, remaining: 25 * 60, running: false, endAt: null, label: '' },
  noteSearch: '',
  chatPending: false
};

let timerInterval = null;
let chatRequestToken = 0;

// ---------- DOM references ----------

const els = {
  view: document.getElementById('view'),
  pageTitle: document.getElementById('pageTitle'),
  pageKicker: document.getElementById('pageKicker'),
  dueBadge: document.getElementById('dueBadge'),
  quickReview: document.getElementById('quickReview'),
  todayChip: document.getElementById('todayChip'),
  sidebar: document.getElementById('sidebar'),
  scrim: document.getElementById('sidebarScrim'),
  menuBtn: document.getElementById('menuBtn'),
  sidebarClose: document.getElementById('sidebarClose'),
  sideSummary: document.getElementById('sideSummary'),
  modal: document.getElementById('modal'),
  modalCard: document.getElementById('modalCard'),
  toasts: document.getElementById('toasts'),
  resetData: document.getElementById('resetData'),
  exportData: document.getElementById('exportData'),
  importData: document.getElementById('importData'),
  importFile: document.getElementById('importFile'),
  storageNote: document.getElementById('storageNote'),
  storageText: document.getElementById('storageText')
};

// ---------- Derived counts ----------

function allCards() {
  const custom = (state.customCards || []).filter(
    (card) => card && card.front && card.back && MODULE_MAP.has(card.module)
  );
  return [...FLASHCARDS, ...custom];
}

function getCardById(cardId) {
  return allCards().find((card) => card.id === cardId) || null;
}

function completedLessonCount() {
  return ALL_LESSONS.filter((lesson) => state.lessons[lesson.id]?.completed).length;
}

function moduleProgress(module) {
  const total = module.lessons.length;
  const done = module.lessons.filter((lesson) => state.lessons[lesson.id]?.completed).length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function nextLesson() {
  return ALL_LESSONS.find((lesson) => !state.lessons[lesson.id]?.completed) || null;
}

function cardsDueCount(filter = 'all', now = Date.now()) {
  return allCards().filter(
    (card) => (filter === 'all' || card.module === filter) && isCardDue(state, card.id, now)
  ).length;
}

function deckCounts(filter = 'all') {
  const cards = allCards().filter((card) => filter === 'all' || card.module === filter);
  const now = Date.now();
  const counts = { total: cards.length, due: 0, fresh: 0, learning: 0, mastered: 0 };
  for (const card of cards) {
    const cardState = state.cards[card.id];
    if (!cardState || cardState.reviews === 0) counts.fresh += 1;
    else if (cardState.level >= MASTERED_LEVEL) counts.mastered += 1;
    else counts.learning += 1;
    if (isCardDue(state, card.id, now)) counts.due += 1;
  }
  return counts;
}

function quizSummary() {
  const attempts = state.quizAttempts || [];
  if (!attempts.length) return null;
  let score = 0;
  let total = 0;
  for (const attempt of attempts) {
    score += attempt.score;
    total += attempt.total;
  }
  return {
    attempts: attempts.length,
    accuracy: total ? Math.round((score / total) * 100) : 0
  };
}

function getNextLessonForTutor() {
  return nextLesson();
}

// ---------- Toast & dialog helpers ----------

function showToast(message, tone = 'success') {
  const toast = document.createElement('div');
  toast.className = tone === 'error' ? 'toast is-error' : 'toast';
  const iconWrap = document.createElement('span');
  iconWrap.innerHTML = icon(tone === 'error' ? 'info' : 'check', 16);
  const text = document.createElement('span');
  text.textContent = message;
  toast.append(iconWrap, text);
  els.toasts.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 260);
  }, 2600);
}

function openDialog() {
  if (!els.modal.open) els.modal.showModal();
}

function closeDialog() {
  if (els.modal.open) els.modal.close();
  els.modalCard.innerHTML = '';
}

function bindDialogBasics() {
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closeDialog();
  });
  els.modal.addEventListener('close', () => {
    els.modalCard.innerHTML = '';
  });
}

// ---------- Navigation ----------

function openNav() {
  document.body.classList.add('nav-open');
  els.scrim.hidden = false;
  els.menuBtn.setAttribute('aria-expanded', 'true');
}

function closeNav() {
  document.body.classList.remove('nav-open');
  els.scrim.hidden = true;
  els.menuBtn.setAttribute('aria-expanded', 'false');
}

function setHashSilently(view) {
  if (window.location.hash === `#${view}`) return;
  try {
    window.history.replaceState(null, '', `#${view}`);
  } catch (error) {
    window.location.hash = view;
  }
}

function openFullDueDeck() {
  ui.flash.filter = 'all';
  ui.flash.session = cardSession('all', 'due');
  setView('flashcards');
}

function setView(view, { updateHash = true } = {}) {
  if (!VIEW_META[view]) view = 'overview';
  if (view !== ui.view) ui.openModule = null;
  ui.view = view;
  closeNav();
  if (updateHash) setHashSilently(view);
  render();
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

function renderSideSummary() {
  const streak = computeStreak(state.activity);
  els.sideSummary.innerHTML = `
    <span class="side-summary-label">${icon('flame', 14)} Study streak</span>
    <strong>${streak} ${streak === 1 ? 'day' : 'days'}</strong>
  `;
}

function render() {
  const meta = VIEW_META[ui.view] || VIEW_META.overview;
  els.pageTitle.textContent = meta.title;
  els.pageKicker.textContent = meta.kicker;
  document.title = `${meta.title} · Epoch`;
  els.todayChip.textContent = formatTopbarDate();

  document.querySelectorAll('.nav-item').forEach((item) => {
    const active = item.dataset.view === ui.view;
    item.classList.toggle('is-active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  const due = cardsDueCount('all');
  els.dueBadge.textContent = String(due);
  els.quickReview.setAttribute('aria-label', `Review ${due} due flashcards`);
  renderSideSummary();

  const renderers = {
    overview: renderOverview,
    learn: renderLearn,
    flashcards: renderFlashcards,
    practice: renderPractice,
    focus: renderFocus,
    notes: renderNotes,
    tutor: renderTutor
  };
  (renderers[ui.view] || renderOverview)();
}

// ---------- Overview view ----------

function renderOverview() {
  const streak = computeStreak(state.activity);
  const today = getActivity(state);
  const goal = state.dailyGoal || 60;
  const goalPct = Math.min(100, Math.round((today.minutes / goal) * 100));
  const goalOffset = GOAL_RING_CIRCUMFERENCE * (1 - goalPct / 100);
  const lessonsDone = completedLessonCount();
  const lessonsPct = Math.round((lessonsDone / ALL_LESSONS.length) * 100);
  const totalCards = allCards().length;
  const masteredCards = allCards().filter((card) => (state.cards[card.id]?.level || 0) >= MASTERED_LEVEL).length;
  const due = cardsDueCount('all');
  const quiz = quizSummary();
  const next = nextLesson();
  const nextModule = next ? MODULE_MAP.get(next.moduleId) : null;
  const tasks = state.tasks || [];
  const tasksDone = tasks.filter((task) => task.done).length;
  const tasksPct = tasks.length ? Math.round((tasksDone / tasks.length) * 100) : 0;

  const week = lastSevenDays(state.activity);
  const weekTotal = week.reduce((sum, day) => sum + day.minutes, 0);
  const activeDays = week.filter((day) => day.minutes > 0).length;
  const maxMinutes = Math.max(goal, ...week.map((day) => day.minutes), 30);
  const bars = week.map((day) => {
    const height = day.minutes > 0 ? Math.max(8, Math.round((day.minutes / maxMinutes) * 100)) : 4;
    const cls = day.minutes === 0 ? 'is-empty' : day.isToday ? 'is-today' : '';
    return `
      <div class="bar-col" title="${escapeHTML(day.fullLabel)}: ${day.minutes} focus min">
        <div class="bar-track">
          <div class="bar-fill ${cls}" style="height:${height}%"></div>
        </div>
        <span class="bar-label ${day.isToday ? 'is-today' : ''}">${escapeHTML(day.label)}</span>
      </div>
    `;
  }).join('');

  const heroTitle = next
    ? `${morningGreeting()}. Ready for today's <span class="accent-text">epoch</span>?`
    : `${morningGreeting()}. You've finished the <span class="accent-text">path</span>.`;
  const heroText = next
    ? `Next up is <strong>${escapeHTML(next.title)}</strong> in ${escapeHTML(next.moduleTitle)}. One focused session is enough to keep the streak alive.`
    : 'Every lesson is complete. Keep the ideas sharp with due flashcards, mixed quizzes, and a small project that ties the modules together.';

  const taskRows = tasks.length
    ? tasks.map((task) => `
        <div class="task-row ${task.done ? 'is-done' : ''}">
          <button class="task-check ${task.done ? 'is-done' : ''}" type="button" data-task-toggle="${escapeHTML(task.id)}" aria-label="${task.done ? 'Mark as not done' : 'Mark as done'}: ${escapeHTML(task.text)}" aria-pressed="${task.done}">
            ${task.done ? icon('check', 14) : ''}
          </button>
          <span class="task-text">${escapeHTML(task.text)}</span>
          <button class="icon-btn task-delete" type="button" data-task-delete="${escapeHTML(task.id)}" aria-label="Delete task: ${escapeHTML(task.text)}">${icon('x', 14)}</button>
        </div>
      `).join('')
    : '<p class="side-tip">No tasks yet. Add one small action for today below.</p>';

  const continueCard = next
    ? `
      <section class="panel continue-card" ${moduleStyle(nextModule)}>
        <div class="panel-head">
          <h3>${icon('book', 17)} Continue learning</h3>
          ${modulePill(nextModule)}
        </div>
        <div class="continue-body">
          <span class="icon-tile">${icon(nextModule.icon, 21)}</span>
          <div>
            <h4 class="continue-title">${escapeHTML(next.title)}</h4>
            <p class="continue-meta">${icon('clock', 13)} ${next.minutes} min · Lesson ${moduleProgress(nextModule).done + 1} of ${nextModule.lessons.length}</p>
          </div>
        </div>
        <button class="btn btn-primary" type="button" data-open-lesson="${next.id}">Start lesson ${icon('arrowRight', 16)}</button>
      </section>
    `
    : `
      <section class="panel continue-card" style="--m-color:var(--accent)">
        <div class="panel-head"><h3>${icon('trophy', 17)} Path complete</h3></div>
        <p class="side-tip">You finished all 24 lessons. Take a mixed quiz to test what stuck.</p>
        <button class="btn btn-primary" type="button" data-goto="practice" style="margin-top:1rem">Start a mixed quiz ${icon('arrowRight', 16)}</button>
      </section>
    `;

  const moduleMinis = MODULES.map((module) => {
    const progress = moduleProgress(module);
    return `
      <button class="module-mini" type="button" data-open-module="${module.id}" ${moduleStyle(module)} aria-label="Open module: ${escapeHTML(module.title)}">
        <div class="module-mini-top">
          <span class="icon-tile">${icon(module.icon, 17)}</span>
          <span class="module-mini-title">${escapeHTML(module.title)}</span>
        </div>
        <div class="module-mini-meta"><span>${progress.done}/${progress.total} lessons</span><span>${progress.pct}%</span></div>
        <div class="progress-track" aria-hidden="true"><span style="width:${progress.pct}%"></span></div>
      </button>
    `;
  }).join('');

  els.view.innerHTML = `
    <section class="hero-panel">
      <div class="hero-copy">
        <p class="eyebrow">${icon('calendar', 13)} ${escapeHTML(formatTopbarDate())} ${icon('sparkles', 13)} AI/ML study assistant</p>
        <h2 class="hero-title">${heroTitle}</h2>
        <p class="hero-text">${heroText}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" data-goto="focus">${icon('timer', 17)} Start a focus session</button>
          <button class="btn btn-secondary" type="button" data-review-all>${icon('layers', 17)} Review ${plural(due, 'card')}</button>
        </div>
        <div class="hero-meta">
          <span>${icon('flame', 15)} ${plural(streak, 'day')} streak</span>
          <span>${icon('checkCircle', 15)} ${lessonsDone}/${ALL_LESSONS.length} lessons done</span>
          <span>${icon('layers', 15)} ${due} cards due now</span>
        </div>
      </div>
      <div class="goal-ring-wrap">
        <div class="goal-ring">
          <svg viewBox="0 0 120 120" role="img" aria-label="${goalPct}% of daily focus goal">
            <circle class="ring-track" cx="60" cy="60" r="${GOAL_RING_RADIUS}"></circle>
            <circle class="ring-fill" cx="60" cy="60" r="${GOAL_RING_RADIUS}" stroke-dasharray="${GOAL_RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${goalOffset.toFixed(2)}" transform="rotate(-90 60 60)"></circle>
          </svg>
          <div class="ring-center"><strong>${today.minutes}</strong><span>of ${goal} min</span></div>
        </div>
        <span class="goal-label">Daily focus goal</span>
      </div>
    </section>

    <section class="stat-grid" aria-label="Study statistics">
      <article class="stat-card" style="--stat-color:var(--amber)">
        <span class="stat-icon">${icon('flame', 19)}</span>
        <div class="stat-body">
          <span class="stat-label">Study streak</span>
          <span class="stat-value">${streak}<small>${streak === 1 ? 'day' : 'days'}</small></span>
          <span class="stat-hint">${streak > 0 ? 'Keep it alive today' : 'Start with one small action'}</span>
        </div>
      </article>
      <article class="stat-card" style="--stat-color:var(--cyan)">
        <span class="stat-icon">${icon('book', 19)}</span>
        <div class="stat-body">
          <span class="stat-label">Lessons complete</span>
          <span class="stat-value">${lessonsDone}<small>/ ${ALL_LESSONS.length}</small></span>
          <span class="stat-hint">${lessonsPct}% of the learning path</span>
        </div>
      </article>
      <article class="stat-card" style="--stat-color:var(--green)">
        <span class="stat-icon">${icon('layers', 19)}</span>
        <div class="stat-body">
          <span class="stat-label">Cards mastered</span>
          <span class="stat-value">${masteredCards}<small>/ ${totalCards}</small></span>
          <span class="stat-hint">${due === 0 ? 'Nothing due right now' : `${plural(due, 'card')} due now`}</span>
        </div>
      </article>
      <article class="stat-card" style="--stat-color:var(--violet)">
        <span class="stat-icon">${icon('target', 19)}</span>
        <div class="stat-body">
          <span class="stat-label">Quiz accuracy</span>
          <span class="stat-value">${quiz ? `${quiz.accuracy}<small>%</small>` : '—'}</span>
          <span class="stat-hint">${quiz ? `Across ${plural(quiz.attempts, 'quiz')}` : 'No attempts yet'}</span>
        </div>
      </article>
    </section>

    <section class="dash-grid">
      <div class="dash-left">
        <section class="panel">
          <div class="panel-head">
            <h3>${icon('checkCircle', 17)} Today's plan</h3>
            <span class="count-badge">${tasksDone}/${tasks.length} done</span>
          </div>
          <div class="progress-track task-progress" aria-hidden="true"><span style="width:${tasksPct}%"></span></div>
          <div class="task-list">${taskRows}</div>
          ${tasks.length && tasksDone === tasks.length ? `<p class="task-complete-note">${icon('trophy', 15)} Plan complete. That is a strong day of work.</p>` : ''}
          <form class="task-form" id="taskForm" autocomplete="off">
            <input class="input" id="taskInput" type="text" maxlength="90" placeholder="Add a task for today…" aria-label="New task" />
            <button class="btn btn-secondary btn-sm" type="submit">${icon('plus', 15)} Add</button>
          </form>
        </section>
      </div>

      <div class="dash-right">
        ${continueCard}

        <section class="panel chart-panel">
          <div class="panel-head">
            <h3>${icon('chart', 17)} Last 7 days</h3>
            <span class="chart-total">${weekTotal} focus min</span>
          </div>
          <div class="week-chart" role="img" aria-label="Focus minutes for each of the last seven days">${bars}</div>
          <div class="chart-foot">
            <span><strong>${weekTotal}</strong> min focused</span>
            <span><strong>${activeDays}/7</strong> active days</span>
            <span><strong>${plural(streak, 'day')}</strong> streak</span>
          </div>
        </section>
      </div>
    </section>

    <section class="overview-modules">
      <div class="section-row">
        <h3>Your learning path</h3>
        <button class="text-btn" type="button" data-goto="learn" style="align-self:center">View all modules</button>
      </div>
      <div class="module-mini-grid">${moduleMinis}</div>
    </section>
  `;

  // Overview events
  els.view.querySelectorAll('[data-goto]').forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.goto));
  });
  els.view.querySelectorAll('[data-review-all]').forEach((button) => {
    button.addEventListener('click', openFullDueDeck);
  });
  els.view.querySelectorAll('[data-open-module]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.openModule = button.dataset.openModule;
      ui.view = 'learn';
      setHashSilently('learn');
      render();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
  });
  els.view.querySelectorAll('[data-open-lesson]').forEach((button) => {
    button.addEventListener('click', () => openLessonModal(button.dataset.openLesson));
  });
  bindOverviewTaskEvents();
}

function bindOverviewTaskEvents() {
  const form = document.getElementById('taskForm');
  const input = document.getElementById('taskInput');
  if (form && input) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      state.tasks.push({ id: uid('task'), text, done: false, auto: false });
      saveState(state);
      render();
    });
  }
  els.view.querySelectorAll('[data-task-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const task = state.tasks.find((item) => item.id === button.dataset.taskToggle);
      if (!task) return;
      task.done = !task.done;
      saveState(state);
      render();
    });
  });
  els.view.querySelectorAll('[data-task-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      state.tasks = state.tasks.filter((item) => item.id !== button.dataset.taskDelete);
      saveState(state);
      render();
    });
  });
}

// ---------- Learning path view ----------

function renderLearn() {
  const activeModule = ui.openModule ? MODULE_MAP.get(ui.openModule) : null;
  if (ui.openModule && !activeModule) ui.openModule = null;

  if (!activeModule) {
    const lessonsDone = completedLessonCount();
    const pct = Math.round((lessonsDone / ALL_LESSONS.length) * 100);
    const moduleCards = MODULES.map((module) => {
      const progress = moduleProgress(module);
      const cta = progress.done === 0 ? 'Start' : progress.done === progress.total ? 'Review' : 'Continue';
      return `
        <button class="module-card" type="button" data-open-module="${module.id}" ${moduleStyle(module)}>
          <div class="module-card-top">
            <span class="icon-tile">${icon(module.icon, 22)}</span>
            <span class="module-num">MODULE ${module.number}</span>
          </div>
          <h3>${escapeHTML(module.title)}</h3>
          <p>${escapeHTML(module.blurb)}</p>
          <div class="module-card-foot">
            <div class="module-card-progress">
              <small>${progress.done}/${progress.total} lessons · ${progress.pct}%</small>
              <div class="progress-track" aria-hidden="true"><span style="width:${progress.pct}%"></span></div>
            </div>
            <span class="module-card-link">${cta} ${icon('arrowRight', 15)}</span>
          </div>
        </button>
      `;
    }).join('');

    els.view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">Your roadmap</p>
          <h2>From fundamentals to shipped projects</h2>
          <p class="view-sub">Six modules, 24 short lessons. Read the idea, try the practice task, then lock it in with flashcards and a quiz.</p>
        </div>
      </div>
      <section class="path-banner">
        <div class="path-banner-info">
          <h3>${icon('book', 16)} Learning path progress</h3>
          <div class="progress-track" aria-hidden="true"><span style="width:${pct}%"></span></div>
          <p>${lessonsDone} of ${ALL_LESSONS.length} lessons complete · ${24 - lessonsDone} left</p>
        </div>
        <div class="path-progress">
          <span class="path-pct">${pct}%</span>
        </div>
      </section>
      <div class="module-grid">${moduleCards}</div>
    `;
  } else {
    const progress = moduleProgress(activeModule);
    const lessonRows = activeModule.lessons.map((lesson, index) => {
      const done = !!state.lessons[lesson.id]?.completed;
      return `
        <button class="lesson-row ${done ? 'is-done' : ''}" type="button" data-open-lesson="${lesson.id}">
          <span class="lesson-index">${done ? icon('check', 16) : String(index + 1).padStart(2, '0')}</span>
          <span class="lesson-main">
            <span class="lesson-title">${escapeHTML(lesson.title)}</span>
            <span class="lesson-sub">${lesson.minutes} min · ${done ? 'Completed' : 'Open lesson'}</span>
          </span>
          <span class="lesson-arrow">${icon('chevronRight', 18)}</span>
        </button>
      `;
    }).join('');

    els.view.innerHTML = `
      <button class="back-link" type="button" data-back-modules>${icon('arrowLeft', 16)} All modules</button>
      <section class="module-hero" ${moduleStyle(activeModule)}>
        <div class="module-hero-top">
          <span class="icon-tile">${icon(activeModule.icon, 22)}</span>
          ${modulePill(activeModule)}
          <span class="count-badge">Module ${activeModule.number} · ${activeModule.hours} hr track</span>
        </div>
        <h2>${escapeHTML(activeModule.title)}</h2>
        <p>${escapeHTML(activeModule.blurb)}</p>
        <div class="module-hero-progress">
          <div class="progress-track" aria-hidden="true"><span style="width:${progress.pct}%"></span></div>
          <span class="pct-label">${progress.done}/${progress.total} complete · ${progress.pct}%</span>
        </div>
      </section>
      <section class="lesson-list" ${moduleStyle(activeModule)} aria-label="Lessons in ${escapeHTML(activeModule.title)}">
        ${lessonRows}
      </section>
    `;
  }

  els.view.querySelectorAll('[data-open-module]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.openModule = button.dataset.openModule;
      render();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
  });
  els.view.querySelectorAll('[data-back-modules]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.openModule = null;
      render();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
  });
  els.view.querySelectorAll('[data-open-lesson]').forEach((button) => {
    button.addEventListener('click', () => openLessonModal(button.dataset.openLesson));
  });
}

function openLessonModal(lessonId) {
  const lesson = LESSON_MAP.get(lessonId);
  if (!lesson) return;
  const module = MODULE_MAP.get(lesson.moduleId);
  const done = !!state.lessons[lesson.id]?.completed;

  els.modalCard.innerHTML = `
    <button class="modal-close" type="button" data-close-modal aria-label="Close lesson">${icon('x', 18)}</button>
    <div class="modal-head">
      ${modulePill(module)}
      <h2 id="modalTitle">${escapeHTML(lesson.title)}</h2>
      <p class="modal-meta">${icon('clock', 14)} ${lesson.minutes} min lesson · ${escapeHTML(module.title)}</p>
    </div>
    <div class="modal-body">
      <p class="lesson-summary">${escapeHTML(lesson.summary)}</p>
      <h3 class="mini-heading">Key points</h3>
      <ul class="key-points">
        ${lesson.keyPoints.map((point) => `<li>${icon('check', 15)}<span>${escapeHTML(point)}</span></li>`).join('')}
      </ul>
      <div class="practice-box" ${moduleStyle(module)}>
        <span class="practice-label">${icon('target', 14)} Try it now</span>
        <p>${escapeHTML(lesson.practice)}</p>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-secondary" type="button" data-close-modal>Close</button>
      <button class="btn btn-primary" type="button" data-toggle-lesson="${lesson.id}">${done ? `${icon('rotateCcw', 16)} Mark as not done` : `${icon('check', 16)} Mark lesson complete`}</button>
    </div>
  `;
  openDialog();
  els.modalCard.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeDialog));
  els.modalCard.querySelector('[data-toggle-lesson]').addEventListener('click', () => toggleLessonComplete(lesson.id));
}

function toggleLessonComplete(lessonId) {
  const lesson = LESSON_MAP.get(lessonId);
  if (!lesson) return;
  if (state.lessons[lessonId]?.completed) {
    delete state.lessons[lessonId];
    saveState(state);
    closeDialog();
    render();
    showToast('Lesson marked as not done.');
    return;
  }
  state.lessons[lessonId] = { completed: true, completedAt: new Date().toISOString() };
  recordActivity(state, { lessons: 1 });
  saveState(state);
  closeDialog();
  render();
  showToast(`Lesson complete: ${lesson.title}`);
}

// ---------- Flashcards view ----------

function cardSession(filter = 'all', mode = 'due') {
  const cards = allCards().filter(
    (card) => (filter === 'all' || card.module === filter) && (mode === 'all' || isCardDue(state, card.id))
  );
  return { filter, mode, queue: cards.map((card) => card.id), index: 0, revealed: false, reviewed: 0, finished: cards.length === 0 };
}

function buildFlashStudyHTML(session, counts) {
  if (session.finished) {
    let iconName = 'checkCircle';
    let title = 'All caught up';
    let text = 'No cards are due in this deck right now. You can practice ahead without waiting for the schedule.';
    let actions = '';

    if (session.reviewed === 0) {
      actions = `${counts.total > 0 ? `<button class="btn btn-primary" type="button" data-flash-practice>Practice all ${counts.total} cards</button>` : ''}<button class="btn btn-secondary" type="button" data-add-card>${icon('plus', 16)} Add a card</button>`;
    } else if (session.mode === 'due') {
      iconName = 'trophy';
      title = 'Deck cleared';
      text = `You reviewed ${plural(session.reviewed, 'card')}. The next due dates are scheduled, so come back when the deck calls you again.`;
      actions = `${counts.total > 0 ? `<button class="btn btn-primary" type="button" data-flash-practice>Practice all cards</button>` : ''}<button class="btn btn-secondary" type="button" data-goto="overview">Back to overview</button>`;
    } else {
      iconName = 'trophy';
      title = 'Practice complete';
      text = `You worked through all ${plural(session.reviewed, 'card')} in this deck. Spacing them out from here keeps them in memory.`;
      actions = `${counts.due > 0 ? `<button class="btn btn-primary" type="button" data-flash-due>Review due cards</button>` : `<button class="btn btn-primary" type="button" data-goto="overview">Back to overview</button>`}<button class="btn btn-secondary" type="button" data-add-card>${icon('plus', 16)} Add a card</button>`;
    }

    return `
      <div class="session-done">
        <span class="empty-icon">${icon(iconName, 28)}</span>
        <h3>${title}</h3>
        <p>${text}</p>
        <div class="empty-actions">${actions}</div>
      </div>
    `;
  }

  const card = getCardById(session.queue[session.index]);
  if (!card) {
    session.finished = true;
    return buildFlashStudyHTML(session, counts);
  }

  session.revealed = false;
  const module = MODULE_MAP.get(card.module);
  const baseState = getCardState(state, card.id);
  const previews = {
    again: '10 min',
    hard: scheduleCard(baseState, 'hard').intervalLabel,
    good: scheduleCard(baseState, 'good').intervalLabel,
    easy: scheduleCard(baseState, 'easy').intervalLabel
  };
  const total = session.queue.length;
  const pct = Math.round((session.index / total) * 100);
  const ratings = [
    ['again', 'Again', '1'],
    ['hard', 'Hard', '2'],
    ['good', 'Good', '3'],
    ['easy', 'Easy', '4']
  ].map(([value, label, key]) => `
    <button class="rate-btn" type="button" data-rate="${value}" disabled>
      <kbd>${key}</kbd>${label}<small>${previews[value]}</small>
    </button>
  `).join('');

  return `
    <div class="study-progress">
      <span>Card ${session.index + 1} of ${total}</span>
      <div class="progress-track" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <span>${session.mode === 'all' ? 'Practice mode' : 'Due today'}</span>
    </div>
    <button class="flashcard" id="flashcard" type="button" aria-label="Flashcard. Click or press Space to reveal the answer.">
      <div class="flashcard-inner">
        <div class="flash-face is-front">
          <span class="module-pill" ${moduleStyle(module)}>${icon(module.icon, 13)} ${escapeHTML(module.title)}</span>
          <span class="flash-label">Question</span>
          <p class="flash-question">${escapeHTML(card.front)}</p>
          <span class="flash-hint">${icon('rotateCcw', 14)} Click or press Space to reveal</span>
        </div>
        <div class="flash-face is-back">
          <span class="flash-label">Answer</span>
          <p class="flash-answer">${escapeHTML(card.back)}</p>
          <span class="flash-hint">Rate how well you knew it</span>
        </div>
      </div>
    </button>
    <div class="rating-row" id="ratingRow" aria-label="Rate your recall">${ratings}</div>
  `;
}

function renderFlashcards() {
  const filter = ui.flash.filter;
  let session = ui.flash.session;
  if (!session || session.filter !== filter) {
    session = cardSession(filter, 'due');
    ui.flash.session = session;
  }
  if (session.finished && cardsDueCount(filter) > 0) {
    session = cardSession(filter, 'due');
    ui.flash.session = session;
  }

  const counts = deckCounts(filter);
  const currentId = !session.finished ? session.queue[session.index] : null;
  const previewBase = currentId ? getCardState(state, currentId) : { level: 0, reviews: 0 };
  const previews = {
    again: '10 min',
    hard: scheduleCard(previewBase, 'hard').intervalLabel,
    good: scheduleCard(previewBase, 'good').intervalLabel,
    easy: scheduleCard(previewBase, 'easy').intervalLabel
  };
  const options = [
    `<option value="all" ${filter === 'all' ? 'selected' : ''}>All modules (${cardsDueCount('all')} due)</option>`,
    ...MODULES.map((module) => `<option value="${module.id}" ${filter === module.id ? 'selected' : ''}>${escapeHTML(module.title)} (${cardsDueCount(module.id)} due)</option>`)
  ].join('');

  els.view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">Spaced repetition</p>
        <h2>Flashcards</h2>
        <p class="view-sub">Rate each card honestly. Epoch schedules it again at the right time so reviews stay short.</p>
      </div>
      <button class="btn btn-secondary" type="button" id="addCardBtn">${icon('plus', 16)} New card</button>
    </div>
    <div class="deck-toolbar">
      <label class="select-wrap">${icon('layers', 15)}<select id="deckFilter" aria-label="Choose a flashcard deck">${options}</select></label>
      <span class="toolbar-note">${plural(counts.due, 'card')} due · ${counts.total} in deck</span>
    </div>
    <div class="flash-layout">
      <section class="study-area" aria-label="Flashcard study area">${buildFlashStudyHTML(session, counts)}</section>
      <aside class="deck-side">
        <section class="panel">
          <div class="panel-head"><h3>${icon('chart', 17)} Deck snapshot</h3></div>
          <div class="deck-stats">
            <div class="deck-stat is-due"><strong>${counts.due}</strong><span>Due now</span></div>
            <div class="deck-stat"><strong>${counts.fresh}</strong><span>New</span></div>
            <div class="deck-stat is-learning"><strong>${counts.learning}</strong><span>Learning</span></div>
            <div class="deck-stat is-mastered"><strong>${counts.mastered}</strong><span>Mastered</span></div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><h3>${icon('clock', 17)} Scheduling</h3></div>
          <ul class="scheduler-list">
            <li><span>Again</span><strong>${previews.again}</strong></li>
            <li><span>Hard</span><strong>${previews.hard}</strong></li>
            <li><span>Good</span><strong>${previews.good}</strong></li>
            <li><span>Easy</span><strong>${previews.easy}</strong></li>
          </ul>
          <p class="side-tip" style="margin-top:.85rem">Keys: <kbd>Space</kbd> to flip, <kbd>1</kbd>–<kbd>4</kbd> to rate. Mastered cards return after 14+ days.</p>
        </section>
      </aside>
    </div>
  `;

  bindFlashcardEvents();
}

function bindFlashcardEvents() {
  const filterSelect = document.getElementById('deckFilter');
  if (filterSelect) {
    filterSelect.addEventListener('change', () => {
      ui.flash.filter = filterSelect.value;
      ui.flash.session = cardSession(ui.flash.filter, 'due');
      render();
    });
  }
  document.getElementById('addCardBtn')?.addEventListener('click', openAddCardModal);
  els.view.querySelectorAll('[data-add-card]').forEach((button) => button.addEventListener('click', openAddCardModal));
  els.view.querySelectorAll('[data-flash-practice]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.flash.session = cardSession(ui.flash.filter, 'all');
      render();
    });
  });
  els.view.querySelectorAll('[data-flash-due]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.flash.session = cardSession(ui.flash.filter, 'due');
      render();
    });
  });
  els.view.querySelectorAll('[data-goto]').forEach((button) => button.addEventListener('click', () => setView(button.dataset.goto)));
  document.getElementById('flashcard')?.addEventListener('click', flipCard);
  els.view.querySelectorAll('[data-rate]').forEach((button) => {
    button.addEventListener('click', () => rateCurrentCard(button.dataset.rate));
  });
}

function flipCard() {
  const session = ui.flash.session;
  if (!session || session.finished) return;
  const cardEl = document.getElementById('flashcard');
  if (!cardEl) return;
  session.revealed = !session.revealed;
  cardEl.classList.toggle('is-revealed', session.revealed);
  cardEl.setAttribute('aria-label', session.revealed ? 'Flashcard answer shown. Rate your recall below.' : 'Flashcard. Click or press Space to reveal the answer.');
  document.querySelectorAll('#ratingRow .rate-btn').forEach((button) => { button.disabled = !session.revealed; });
}

function rateCurrentCard(rating) {
  const session = ui.flash.session;
  if (!session || session.finished || !session.revealed) return;
  const cardId = session.queue[session.index];
  if (!cardId) return;
  const now = Date.now();
  const current = getCardState(state, cardId);
  const { card } = scheduleCard(current, rating, now);
  state.cards[cardId] = card;
  recordActivity(state, { cards: 1 });
  session.index += 1;
  session.reviewed += 1;
  session.revealed = false;
  const finished = session.index >= session.queue.length;
  if (finished) session.finished = true;
  saveState(state);
  const reviewed = session.reviewed;
  render();
  if (finished) showToast(`Flashcards done: ${plural(reviewed, 'card')} reviewed.`);
}

function openAddCardModal() {
  const moduleOptions = MODULES.map((module) => `<option value="${module.id}">${escapeHTML(module.title)}</option>`).join('');
  els.modalCard.innerHTML = `
    <button class="modal-close" type="button" data-close-modal aria-label="Close">${icon('x', 18)}</button>
    <form class="modal-form" id="addCardForm" autocomplete="off">
      <div class="modal-head">
        <p class="eyebrow">Grow your deck</p>
        <h2 id="modalTitle">New flashcard</h2>
      </div>
      <label class="field"><span>Deck</span><select id="cardModule">${moduleOptions}</select></label>
      <label class="field"><span>Question</span><textarea class="short" id="cardFront" rows="3" maxlength="240" required placeholder="e.g. Why does batch normalization help training?"></textarea></label>
      <label class="field"><span>Answer</span><textarea id="cardBack" rows="4" maxlength="500" required placeholder="Write a short, complete answer."></textarea></label>
      <div class="modal-foot">
        <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
        <button class="btn btn-primary" type="submit">${icon('plus', 16)} Add card</button>
      </div>
    </form>
  `;
  openDialog();
  els.modalCard.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeDialog));
  const form = document.getElementById('addCardForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const module = document.getElementById('cardModule').value;
    const front = document.getElementById('cardFront').value.trim();
    const back = document.getElementById('cardBack').value.trim();
    if (!front || !back || !MODULE_MAP.has(module)) return;
    state.customCards.push({ id: uid('card'), module, front, back, createdAt: new Date().toISOString() });
    saveState(state);
    closeDialog();
    if (ui.flash.filter !== 'all' && ui.flash.filter !== module) ui.flash.filter = 'all';
    ui.flash.session = null;
    if (ui.view === 'flashcards') render();
    else setView('flashcards');
    showToast('New flashcard added to your deck.');
  });
}

// ---------- Practice quiz view ----------

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function quizModuleLabel(moduleId) {
  if (moduleId === 'all') return 'All modules';
  return MODULE_MAP.get(moduleId)?.title || 'All modules';
}

function renderPractice() {
  if (!ui.quiz) {
    renderQuizSetup();
  } else if (ui.quiz.finished) {
    renderQuizResult(ui.quiz);
  } else {
    renderQuizQuestion(ui.quiz);
  }
}

function renderQuizSetup() {
  const selectedModule = MODULE_MAP.has(ui.quizModule) ? ui.quizModule : 'all';
  ui.quizModule = selectedModule;
  const pool = QUIZ_QUESTIONS.filter((question) => selectedModule === 'all' || question.module === selectedModule);
  const questionCount = Math.min(QUIZ_LENGTH, pool.length);
  const chips = [
    `<button class="chip ${selectedModule === 'all' ? 'is-selected' : ''}" type="button" data-quiz-module="all">All modules</button>`,
    ...MODULES.map((module) => `
      <button class="chip ${selectedModule === module.id ? 'is-selected' : ''}" type="button" data-quiz-module="${module.id}" style="--m-color:${module.accent}">
        <span class="dot"></span>${escapeHTML(module.title)}
      </button>
    `)
  ].join('');

  const attempts = [...(state.quizAttempts || [])].reverse().slice(0, 5);
  const historyHTML = attempts.length
    ? `<div class="attempt-list">${attempts.map((attempt) => {
        const pct = Math.round((attempt.score / attempt.total) * 100);
        const cls = pct >= 80 ? '' : pct >= 60 ? 'is-mid' : 'is-low';
        return `
          <div class="attempt-row">
            <div>
              <div class="attempt-topic">${escapeHTML(quizModuleLabel(attempt.moduleId))}</div>
              <div class="attempt-date">${escapeHTML(formatShortDate(attempt.date))}</div>
            </div>
            <span class="attempt-score ${cls}">${attempt.score}/${attempt.total}</span>
          </div>
        `;
      }).join('')}</div>`
    : `
      <div class="empty-state" style="padding:1.8rem 1rem">
        <span class="empty-icon">${icon('target', 24)}</span>
        <h3>No attempts yet</h3>
        <p>Your quiz scores will show up here.</p>
      </div>
    `;

  els.view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">Active recall</p>
        <h2>Practice quiz</h2>
        <p class="view-sub">Answer ${questionCount} questions and get a short explanation after each one. A wrong answer is useful data, not a failure.</p>
      </div>
    </div>
    <div class="practice-layout">
      <section class="panel setup-panel">
        <p class="eyebrow">Build a quiz</p>
        <h3>Choose your focus</h3>
        <p>Pick one module to drill a topic, or mix all modules for a broader test.</p>
        <div class="filter-chips" role="group" aria-label="Quiz topic">${chips}</div>
        <div class="setup-points">
          <span>${icon('checkCircle', 14)} ${plural(questionCount, 'question')}</span>
          <span>${icon('lightbulb', 14)} Instant explanations</span>
          <span>${icon('clock', 14)} No timer</span>
        </div>
        <button class="btn btn-primary" type="button" id="startQuiz">Start quiz ${icon('arrowRight', 16)}</button>
      </section>
      <aside class="panel history-panel">
        <div class="panel-head">
          <h3>${icon('clock', 17)} Recent attempts</h3>
          ${state.quizAttempts?.length ? `<span class="count-badge">${state.quizAttempts.length} total</span>` : ''}
        </div>
        ${historyHTML}
      </aside>
    </div>
  `;

  els.view.querySelectorAll('[data-quiz-module]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.quizModule = button.dataset.quizModule;
      render();
    });
  });
  document.getElementById('startQuiz').addEventListener('click', startQuiz);
}

function startQuiz() {
  const moduleId = MODULE_MAP.has(ui.quizModule) ? ui.quizModule : 'all';
  const pool = QUIZ_QUESTIONS.filter((question) => moduleId === 'all' || question.module === moduleId);
  const questions = shuffle(pool).slice(0, Math.min(QUIZ_LENGTH, pool.length));
  if (!questions.length) return;
  ui.quiz = {
    moduleId,
    questions,
    index: 0,
    selected: null,
    checked: false,
    answers: [],
    finished: false
  };
  render();
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

function renderQuizQuestion(quiz) {
  const question = quiz.questions[quiz.index];
  const module = MODULE_MAP.get(question.module);
  const total = quiz.questions.length;
  const pct = Math.round((quiz.index / total) * 100);
  const isLast = quiz.index === total - 1;
  const wasCorrect = quiz.selected === question.answer;

  const optionsHTML = question.options.map((option, index) => {
    let cls = '';
    if (quiz.checked) {
      if (index === question.answer) cls = 'is-correct';
      else if (index === quiz.selected) cls = 'is-wrong';
      else cls = 'is-dim';
    } else if (index === quiz.selected) {
      cls = 'is-selected';
    }
    let mark = '';
    if (quiz.checked && index === question.answer) mark = icon('check', 17);
    else if (quiz.checked && index === quiz.selected) mark = icon('x', 17);
    return `
      <button class="option ${cls}" type="button" data-option="${index}" ${quiz.checked ? 'disabled' : ''}>
        <span class="option-key">${'ABCD'[index]}</span>
        <span>${escapeHTML(option)}</span>
        ${mark}
      </button>
    `;
  }).join('');

  const feedbackHTML = quiz.checked
    ? `
      <div class="feedback ${wasCorrect ? 'is-good' : 'is-bad'}" role="status">
        <div class="feedback-head">
          ${icon(wasCorrect ? 'checkCircle' : 'x', 17)}
          ${wasCorrect ? 'Correct' : 'Not quite'}
          <span>Correct answer: ${'ABCD'[question.answer]}. ${escapeHTML(question.options[question.answer])}</span>
        </div>
        <p>${escapeHTML(question.explanation)}</p>
      </div>
    `
    : '';

  els.view.innerHTML = `
    <div class="quiz-top">
      <div>
        <p class="eyebrow">${escapeHTML(quizModuleLabel(quiz.moduleId))}</p>
        <h2>Question ${quiz.index + 1} <span>of ${total}</span></h2>
      </div>
      <button class="text-btn" type="button" id="quitQuiz" style="align-self:center">Exit quiz</button>
    </div>
    <div class="progress-track quiz-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
    <section class="panel quiz-card" ${moduleStyle(module)}>
      ${modulePill(module)}
      <h3 class="quiz-question">${escapeHTML(question.question)}</h3>
      <div class="option-list" role="group" aria-label="Answer options">${optionsHTML}</div>
      ${feedbackHTML}
      <div class="quiz-actions">
        ${!quiz.checked
          ? `<button class="btn btn-primary" type="button" id="checkAnswer" ${quiz.selected === null ? 'disabled' : ''}>Check answer</button>`
          : `<button class="btn btn-primary" type="button" id="nextQuestion">${isLast ? 'See results' : 'Next question'} ${icon('arrowRight', 16)}</button>`}
      </div>
    </section>
  `;

  els.view.querySelectorAll('[data-option]').forEach((button) => {
    button.addEventListener('click', () => {
      if (quiz.checked) return;
      quiz.selected = Number(button.dataset.option);
      renderQuizQuestion(quiz);
    });
  });
  document.getElementById('checkAnswer')?.addEventListener('click', () => {
    if (quiz.selected === null) return;
    quiz.checked = true;
    quiz.answers.push({
      questionId: question.id,
      selected: quiz.selected,
      correct: quiz.selected === question.answer
    });
    renderQuizQuestion(quiz);
  });
  document.getElementById('nextQuestion')?.addEventListener('click', () => {
    if (isLast) {
      finishQuiz(quiz);
      return;
    }
    quiz.index += 1;
    quiz.selected = null;
    quiz.checked = false;
    renderQuizQuestion(quiz);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
  document.getElementById('quitQuiz')?.addEventListener('click', () => {
    if (quiz.answers.length > 0 && !window.confirm('Exit this quiz? Your answers so far will not be saved.')) return;
    ui.quiz = null;
    render();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
}

function finishQuiz(quiz) {
  const score = quiz.answers.filter((answer) => answer.correct).length;
  const total = quiz.answers.length;
  recordActivity(state, { quizQuestions: total, quizCorrect: score });
  state.quizAttempts.push({
    id: uid('quiz'),
    date: new Date().toISOString(),
    moduleId: quiz.moduleId,
    score,
    total
  });
  if (state.quizAttempts.length > 50) state.quizAttempts = state.quizAttempts.slice(-50);
  saveState(state);
  quiz.finished = true;
  render();
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  showToast(`Quiz saved: ${score}/${total} correct.`);
}

function renderQuizResult(quiz) {
  const total = quiz.questions.length;
  const score = quiz.answers.filter((answer) => answer.correct).length;
  const pct = total ? Math.round((score / total) * 100) : 0;
  let title = 'Good start. Review and run it again.';
  if (pct >= 80) title = 'Strong work. That topic is sticking.';
  else if (pct >= 60) title = 'Good progress. Review the misses.';

  const reviewHTML = quiz.answers.map((answer, index) => {
    const question = quiz.questions.find((item) => item.id === answer.questionId) || quiz.questions[index];
    return `
      <article class="review-item ${answer.correct ? 'is-correct' : 'is-wrong'}">
        <p class="review-q">${index + 1}. ${escapeHTML(question.question)}</p>
        <p class="review-line yours">Your answer: <strong>${'ABCD'[answer.selected]}. ${escapeHTML(question.options[answer.selected])}</strong></p>
        ${answer.correct ? '' : `<p class="review-line answer">Correct answer: <strong>${'ABCD'[question.answer]}. ${escapeHTML(question.options[question.answer])}</strong></p>`}
        <p class="review-exp">${escapeHTML(question.explanation)}</p>
      </article>
    `;
  }).join('');

  els.view.innerHTML = `
    <section class="panel result-panel">
      <div class="score-ring" style="--pct:${pct}">
        <div class="score-ring-inner"><strong>${pct}%</strong><span>${score} / ${total}</span></div>
      </div>
      <p class="eyebrow">Quiz complete</p>
      <h2>${title}</h2>
      <p>You scored ${score} of ${total} on ${escapeHTML(quizModuleLabel(quiz.moduleId))}. Read the explanations below, then revisit the topic in a day or two.</p>
      <div class="result-actions">
        <button class="btn btn-primary" type="button" id="retryQuiz">Try another quiz ${icon('arrowRight', 16)}</button>
        <button class="btn btn-secondary" type="button" id="goFlashcards">Review flashcards</button>
      </div>
      <div class="review-list">
        <h3>Review your answers</h3>
        ${reviewHTML}
      </div>
    </section>
  `;

  document.getElementById('retryQuiz').addEventListener('click', () => {
    ui.quiz = null;
    render();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
  document.getElementById('goFlashcards').addEventListener('click', () => {
    ui.quiz = null;
    setView('flashcards');
  });
}

// ---------- Focus timer view ----------

function timerRemainingSeconds() {
  const timer = ui.timer;
  if (timer.running && timer.endAt) {
    return Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  }
  return timer.remaining;
}

function stopTimerTick() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerDom(remaining) {
  const timer = ui.timer;
  const display = document.getElementById('timerDisplay');
  const ring = document.getElementById('timerRingFill');
  const elapsed = timer.duration - remaining;
  const pct = Math.min(1, Math.max(0, elapsed / timer.duration));
  if (display) display.textContent = formatClock(remaining);
  if (ring) ring.style.strokeDashoffset = (TIMER_RING_CIRCUMFERENCE * (1 - pct)).toFixed(2);
  if (timer.running) {
    document.title = `${formatClock(remaining)} · ${TIMER_MODES[timer.mode].label} — Epoch`;
  }
}

function startTimerTick() {
  if (timerInterval !== null) return;
  timerInterval = window.setInterval(() => {
    const remaining = timerRemainingSeconds();
    if (remaining <= 0) {
      finishTimer();
      return;
    }
    updateTimerDom(remaining);
  }, 250);
}

function toggleTimer() {
  const timer = ui.timer;
  if (timer.running) {
    timer.remaining = timerRemainingSeconds();
    timer.running = false;
    timer.endAt = null;
    stopTimerTick();
    render();
    return;
  }
  if (timer.remaining <= 0) timer.remaining = timer.duration;
  timer.endAt = Date.now() + timer.remaining * 1000;
  timer.running = true;
  startTimerTick();
  render();
}

function resetTimer() {
  const timer = ui.timer;
  stopTimerTick();
  timer.running = false;
  timer.endAt = null;
  timer.remaining = timer.duration;
}

function setTimerMode(mode) {
  if (!TIMER_MODES[mode] || mode === ui.timer.mode) return;
  stopTimerTick();
  ui.timer.mode = mode;
  ui.timer.duration = TIMER_MODES[mode].minutes * 60;
  ui.timer.remaining = ui.timer.duration;
  ui.timer.running = false;
  ui.timer.endAt = null;
  render();
}

function finishTimer() {
  const timer = ui.timer;
  const finishedMode = timer.mode;
  stopTimerTick();
  timer.running = false;
  timer.endAt = null;
  timer.remaining = 0;

  if (finishedMode === 'focus') {
    const minutes = TIMER_MODES.focus.minutes;
    recordActivity(state, { minutes });
    saveState(state);
    timer.mode = 'short';
    timer.duration = TIMER_MODES.short.minutes * 60;
    timer.remaining = timer.duration;
    render();
    showToast(`Focus session logged: ${minutes} minutes. Take a 5-minute break.`);
  } else {
    timer.mode = 'focus';
    timer.duration = TIMER_MODES.focus.minutes * 60;
    timer.remaining = timer.duration;
    render();
    showToast('Break over. Ready for another focus session?');
  }
}

function renderFocus() {
  const timer = ui.timer;
  const mode = TIMER_MODES[timer.mode];
  const remaining = timerRemainingSeconds();
  const elapsed = timer.duration - remaining;
  const pct = Math.min(1, Math.max(0, elapsed / timer.duration));
  const ringOffset = TIMER_RING_CIRCUMFERENCE * (1 - pct);
  const today = getActivity(state);
  const goal = state.dailyGoal || 60;
  const goalPct = Math.min(100, Math.round((today.minutes / goal) * 100));
  const isFresh = remaining === timer.duration;
  const toggleLabel = timer.running ? 'Pause' : isFresh ? (mode.kind === 'focus' ? 'Start focus' : 'Start break') : 'Resume';
  const intention = timer.label ? escapeHTML(timer.label) : 'No intention set yet';

  const modeButtons = Object.entries(TIMER_MODES).map(([key, item]) => `
    <button class="mode-btn ${key === timer.mode ? 'is-active' : ''} ${item.kind === 'break' ? 'is-break' : ''}" type="button" data-timer-mode="${key}" aria-pressed="${key === timer.mode}">
      ${item.label} · ${item.minutes}m
    </button>
  `).join('');

  els.view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">Deep work</p>
        <h2>Focus timer</h2>
        <p class="view-sub">Protect 25 minutes for one task. Close the extra tabs, set an intention, and let the timer do the rest. Finished focus sessions count toward your daily goal.</p>
      </div>
    </div>
    <div class="focus-layout">
      <section class="panel timer-panel">
        <div class="mode-switch" role="group" aria-label="Timer mode">${modeButtons}</div>
        <div class="timer-wrap ${mode.kind === 'break' ? 'is-break' : ''}">
          <svg class="timer-ring" viewBox="0 0 260 260" aria-hidden="true">
            <circle class="ring-track" cx="130" cy="130" r="${TIMER_RING_RADIUS}"></circle>
            <circle class="ring-fill" id="timerRingFill" cx="130" cy="130" r="${TIMER_RING_RADIUS}" stroke-dasharray="${TIMER_RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${ringOffset.toFixed(2)}" transform="rotate(-90 130 130)"></circle>
          </svg>
          <div class="timer-center">
            <span class="timer-mode-label">${mode.label}</span>
            <strong id="timerDisplay">${formatClock(remaining)}</strong>
            <span class="timer-intention" id="timerIntention">${intention}</span>
          </div>
        </div>
        <div class="timer-actions">
          <button class="btn btn-primary btn-lg" type="button" id="timerToggle">${icon(timer.running ? 'pause' : 'play', 18)} ${toggleLabel}</button>
          <button class="icon-btn timer-reset" type="button" id="timerReset" aria-label="Reset timer">${icon('rotateCcw', 18)}</button>
        </div>
        <label class="timer-task">
          <span>Session intention (optional)</span>
          <input class="input" id="timerLabel" type="text" maxlength="80" value="${escapeHTML(timer.label)}" placeholder="e.g. Finish the NumPy lesson" />
        </label>
      </section>
      <aside class="focus-side">
        <section class="panel focus-stat">
          <p class="eyebrow">Today</p>
          <strong>${today.minutes}<small> min</small></strong>
          <p>${today.minutes >= goal ? 'Goal reached. Anything more is a bonus.' : `${goalPct}% of your ${goal}-minute focus goal`}</p>
          <div class="progress-track" aria-hidden="true"><span style="width:${goalPct}%"></span></div>
        </section>
        <section class="panel focus-tips">
          <h3>Focus ritual</h3>
          <ol class="focus-ritual">${TIMER_RITUAL.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ol>
        </section>
      </aside>
    </div>
  `;

  els.view.querySelectorAll('[data-timer-mode]').forEach((button) => {
    button.addEventListener('click', () => setTimerMode(button.dataset.timerMode));
  });
  document.getElementById('timerToggle').addEventListener('click', toggleTimer);
  document.getElementById('timerReset').addEventListener('click', () => {
    resetTimer();
    render();
  });
  document.getElementById('timerLabel').addEventListener('input', (event) => {
    ui.timer.label = event.target.value.slice(0, 80);
    const intentionEl = document.getElementById('timerIntention');
    if (intentionEl) intentionEl.textContent = ui.timer.label || 'No intention set yet';
  });

  if (timer.running) updateTimerDom(remaining);
}

// ---------- Notes view ----------

function getFilteredNotes() {
  const query = ui.noteSearch.trim().toLowerCase();
  const notes = [...(state.notes || [])].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  if (!query) return notes;
  return notes.filter((note) => {
    const moduleTitle = note.module === 'general' ? 'general' : (MODULE_MAP.get(note.module)?.title || '');
    return `${note.title || ''} ${note.body || ''} ${moduleTitle}`.toLowerCase().includes(query);
  });
}

function noteModuleMeta(note) {
  if (note.module !== 'general' && MODULE_MAP.has(note.module)) {
    const module = MODULE_MAP.get(note.module);
    return { title: module.title, accent: module.accent, iconName: module.icon };
  }
  return { title: 'General', accent: '#94a6b8', iconName: 'pencil' };
}

function renderNotes() {
  els.view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">Your second brain</p>
        <h2>Notes</h2>
        <p class="view-sub">Write ideas in your own words. Explaining a concept in a few sentences is one of the fastest ways to find the gaps in your understanding.</p>
      </div>
      <button class="btn btn-primary" type="button" id="newNoteBtn">${icon('plus', 16)} New note</button>
    </div>
    <div class="notes-toolbar">
      <label class="search-wrap">
        ${icon('search', 16)}
        <input class="input" id="noteSearch" type="search" placeholder="Search notes by title, text, or module…" value="${escapeHTML(ui.noteSearch)}" aria-label="Search notes" />
      </label>
      <span class="toolbar-note" id="notesCount"></span>
    </div>
    <div id="notesGrid"></div>
  `;
  document.getElementById('newNoteBtn').addEventListener('click', () => openNoteModal());
  document.getElementById('noteSearch').addEventListener('input', (event) => {
    ui.noteSearch = event.target.value;
    paintNotesGrid();
  });
  paintNotesGrid();
}

function paintNotesGrid() {
  const grid = document.getElementById('notesGrid');
  if (!grid) return;
  const count = document.getElementById('notesCount');
  const all = state.notes || [];
  const filtered = getFilteredNotes();
  if (count) count.textContent = `${filtered.length} of ${plural(all.length, 'note')}`;

  if (!all.length) {
    grid.innerHTML = `
      <div class="panel empty-state">
        <span class="empty-icon">${icon('pencil', 26)}</span>
        <h3>No notes yet</h3>
        <p>Capture a definition, an intuition, or a question to revisit. Notes stay in this browser only.</p>
        <div class="empty-actions"><button class="btn btn-primary" type="button" data-note-new>${icon('plus', 16)} Write your first note</button></div>
      </div>
    `;
  } else if (!filtered.length) {
    grid.innerHTML = `
      <div class="panel empty-state">
        <span class="empty-icon">${icon('search', 26)}</span>
        <h3>No matching notes</h3>
        <p>No note matches “${escapeHTML(ui.noteSearch.trim())}”. Try a different word or clear the search.</p>
        <div class="empty-actions"><button class="btn btn-secondary" type="button" data-note-clear>Clear search</button></div>
      </div>
    `;
  } else {
    const cards = filtered.map((note) => {
      const meta = noteModuleMeta(note);
      const body = note.body || '';
      const excerpt = body.length > 230 ? `${body.slice(0, 230).trimEnd()}…` : body;
      return `
        <article class="note-card">
          <div class="note-card-top">
            <span class="module-pill" style="--m-color:${meta.accent}">${icon(meta.iconName, 12)} ${escapeHTML(meta.title)}</span>
            <div class="note-actions">
              <button class="icon-btn" type="button" data-note-edit="${escapeHTML(note.id)}" aria-label="Edit note: ${escapeHTML(note.title || 'Untitled')}">${icon('pencil', 15)}</button>
              <button class="icon-btn danger" type="button" data-note-delete="${escapeHTML(note.id)}" aria-label="Delete note: ${escapeHTML(note.title || 'Untitled')}">${icon('trash', 15)}</button>
            </div>
          </div>
          <button class="note-title-btn" type="button" data-note-edit="${escapeHTML(note.id)}">${escapeHTML(note.title || 'Untitled note')}</button>
          <p class="note-excerpt">${escapeHTML(excerpt)}</p>
          <div class="note-foot"><span class="note-date">Edited ${escapeHTML(formatNoteDate(note.updatedAt))}</span></div>
        </article>
      `;
    }).join('');
    grid.innerHTML = `<div class="note-grid">${cards}</div>`;
  }

  grid.querySelectorAll('[data-note-new]').forEach((button) => button.addEventListener('click', () => openNoteModal()));
  grid.querySelectorAll('[data-note-clear]').forEach((button) => button.addEventListener('click', () => {
    ui.noteSearch = '';
    const search = document.getElementById('noteSearch');
    if (search) { search.value = ''; search.focus(); }
    paintNotesGrid();
  }));
  grid.querySelectorAll('[data-note-edit]').forEach((button) => button.addEventListener('click', () => openNoteModal(button.dataset.noteEdit)));
  grid.querySelectorAll('[data-note-delete]').forEach((button) => button.addEventListener('click', () => deleteNote(button.dataset.noteDelete)));
}

function openNoteModal(noteId = null) {
  const note = noteId ? (state.notes || []).find((item) => item.id === noteId) : null;
  const selectedModule = note?.module === 'general' || MODULE_MAP.has(note?.module) ? note.module : 'general';
  const moduleOptions = [
    '<option value="general">General</option>',
    ...MODULES.map((module) => `<option value="${module.id}">${escapeHTML(module.title)}</option>`)
  ].join('');

  els.modalCard.innerHTML = `
    <button class="modal-close" type="button" data-close-modal aria-label="Close note editor">${icon('x', 18)}</button>
    <form class="modal-form" id="noteForm" autocomplete="off">
      <div class="modal-head">
        <p class="eyebrow">${note ? 'Edit note' : 'New note'}</p>
        <h2 id="modalTitle">${note ? 'Update your note' : 'Write a note'}</h2>
      </div>
      <label class="field"><span>Title</span><input id="noteTitle" type="text" maxlength="90" required value="${escapeHTML(note?.title || '')}" placeholder="e.g. Precision vs recall" /></label>
      <label class="field"><span>Module</span><select id="noteModule">${moduleOptions}</select></label>
      <label class="field"><span>Note</span><textarea id="noteBody" rows="9" required placeholder="Write the idea in your own words…">${escapeHTML(note?.body || '')}</textarea></label>
      <div class="modal-foot">
        <button class="btn btn-secondary" type="button" data-close-modal>Cancel</button>
        <button class="btn btn-primary" type="submit">${icon('check', 16)} ${note ? 'Save changes' : 'Save note'}</button>
      </div>
    </form>
  `;
  openDialog();
  document.getElementById('noteModule').value = selectedModule;
  els.modalCard.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeDialog));

  document.getElementById('noteForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const title = document.getElementById('noteTitle').value.trim();
    const body = document.getElementById('noteBody').value.trim();
    const module = document.getElementById('noteModule').value;
    const safeModule = module === 'general' || MODULE_MAP.has(module) ? module : 'general';
    if (!title || !body) return;
    const now = new Date().toISOString();
    if (note) {
      note.title = title;
      note.body = body;
      note.module = safeModule;
      note.updatedAt = now;
    } else {
      state.notes.push({ id: uid('note'), title, body, module: safeModule, createdAt: now, updatedAt: now });
    }
    saveState(state);
    closeDialog();
    if (ui.view === 'notes') render();
    else setView('notes');
    showToast(note ? 'Note updated.' : 'Note saved.');
  });
}

function deleteNote(noteId) {
  const note = (state.notes || []).find((item) => item.id === noteId);
  if (!note) return;
  if (!window.confirm(`Delete "${note.title || 'this note'}"? This cannot be undone.`)) return;
  state.notes = state.notes.filter((item) => item.id !== noteId);
  saveState(state);
  paintNotesGrid();
  showToast('Note deleted.');
}

// ---------- Course tutor view ----------

function buildTutorWelcome() {
  return `
    <div class="chat-row is-bot">
      <span class="chat-bot-avatar">${icon('sparkles', 15)}</span>
      <div class="chat-bubble">
        <div class="answer-title">${icon('chat', 16)} Hi, I'm your course tutor</div>
        <p class="answer-text">Ask me about any concept in the AI/ML roadmap. I can explain an idea, compare two topics, or tell you what to study next. Try one of the suggestions below.</p>
      </div>
    </div>
  `;
}

function renderChatMessage(message) {
  if (!message || typeof message !== 'object') return '';
  if (message.role === 'user') {
    return `<div class="chat-row is-user"><div class="chat-bubble">${escapeHTML(message.text || '')}</div></div>`;
  }

  const parts = [];
  if (message.title) parts.push(`<div class="answer-title">${icon('book', 16)} ${escapeHTML(message.title)}</div>`);
  if (message.text) parts.push(`<p class="answer-text">${escapeHTML(message.text)}</p>`);
  if (Array.isArray(message.bullets) && message.bullets.length) {
    parts.push(`<ul class="answer-points">${message.bullets.map((bullet) => `<li>${icon('check', 14)}<span>${escapeHTML(bullet)}</span></li>`).join('')}</ul>`);
  }
  if (message.practice) {
    parts.push(`<div class="answer-practice"><strong>${icon('target', 14)} Try it</strong> ${escapeHTML(message.practice)}</div>`);
  }
  if (Array.isArray(message.sources) && message.sources.length) {
    parts.push(`
      <div class="answer-sources">
        ${message.sources.map((source, index) => `
          <button class="source-btn" type="button" data-lesson-source="${escapeHTML(source.lessonId)}" style="--m-color:${source.accent || 'var(--accent)'}" aria-label="Open lesson: ${escapeHTML(source.title)}">
            ${icon('book', 12)} ${index === 0 ? 'Lesson' : 'Related'}: ${escapeHTML(source.title)}
          </button>
        `).join('')}
      </div>
    `);
  }

  return `
    <div class="chat-row is-bot">
      <span class="chat-bot-avatar">${icon('sparkles', 15)}</span>
      <div class="chat-bubble">${parts.join('')}</div>
    </div>
  `;
}

function scrollChatToBottom() {
  const box = document.getElementById('chatMessages');
  if (box) box.scrollTop = box.scrollHeight;
}

function renderTutor() {
  const messages = state.chat || [];
  const messageHTML = messages.length ? messages.map(renderChatMessage).join('') : buildTutorWelcome();
  const typingHTML = ui.chatPending
    ? `
      <div class="chat-row is-bot">
        <span class="chat-bot-avatar">${icon('sparkles', 15)}</span>
        <div class="chat-bubble"><div class="typing-indicator" role="status" aria-label="Tutor is thinking"><span></span><span></span><span></span></div></div>
      </div>
    `
    : '';
  const suggestionHTML = SUGGESTED_TOPICS.map((topic) => `<button class="suggestion-chip" type="button" data-suggestion="${escapeHTML(topic)}">${escapeHTML(topic)}</button>`).join('');
  const modulePills = MODULES.map((module) => `<span class="module-pill" style="--m-color:${module.accent}">${icon(module.icon, 11)} ${escapeHTML(module.title)}</span>`).join('');

  els.view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">Always available</p>
        <h2>Course tutor</h2>
        <p class="view-sub">Ask about any idea in the six modules. Answers come from your built-in course library, so it works offline and never sends your notes anywhere.</p>
      </div>
      <span class="offline-pill">${icon('sparkles', 14)} Runs offline</span>
    </div>
    <div class="tutor-layout">
      <section class="panel chat-panel" aria-label="Chat with the course tutor">
        <div class="chat-head">
          <span class="chat-avatar">${icon('sparkles', 18)}</span>
          <div>
            <strong>Epoch tutor</strong>
            <span><i class="status-dot"></i> Course library connected</span>
          </div>
        </div>
        <div class="chat-messages" id="chatMessages" aria-live="polite">${messageHTML}${typingHTML}</div>
        <div class="chat-compose">
          <div class="chat-suggestions" aria-label="Suggested questions">${suggestionHTML}</div>
          <form class="chat-form" id="chatForm">
            <textarea id="chatInput" rows="1" maxlength="500" placeholder="Ask a question, e.g. Why does dropout work?" aria-label="Ask the course tutor" ${ui.chatPending ? 'disabled' : ''}></textarea>
            <button class="send-btn btn btn-primary" type="submit" aria-label="Send question" ${ui.chatPending ? 'disabled' : ''}>${icon('send', 17)}</button>
          </form>
          <p class="chat-footnote">This tutor ranks 24 curated lessons by keyword overlap. It is not a general chatbot and it does not use an API key.</p>
        </div>
      </section>
      <aside class="panel tutor-side">
        <h3>What the tutor knows</h3>
        <p>It searches every lesson summary, key point, and practice task, then answers with the closest match.</p>
        <div class="tutor-modules">${modulePills}</div>
        <ol class="tutor-steps">
          <li>Reads the keywords in your question.</li>
          <li>Ranks all 24 lessons by weighted overlap.</li>
          <li>Returns the summary, key points, and a practice task.</li>
          <li>If nothing matches well, it suggests better topics.</li>
        </ol>
      </aside>
    </div>
  `;

  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitTutorQuestion(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  els.view.querySelectorAll('[data-suggestion]').forEach((button) => {
    button.addEventListener('click', () => submitTutorQuestion(button.dataset.suggestion));
  });
  els.view.querySelectorAll('[data-lesson-source]').forEach((button) => {
    button.addEventListener('click', () => openLessonModal(button.dataset.lessonSource));
  });

  scrollChatToBottom();
  window.requestAnimationFrame(scrollChatToBottom);
}

async function submitTutorQuestion(text) {
  const question = String(text || '').trim();
  if (!question || ui.chatPending) return;
  ui.chatPending = true;
  chatRequestToken += 1;
  const token = chatRequestToken;
  state.chat = [...(state.chat || []), { role: 'user', text: question }].slice(-30);
  saveState(state);
  render();
  scrollChatToBottom();

  await new Promise((resolve) => window.setTimeout(resolve, 420));
  if (token !== chatRequestToken) return;
  const reply = answerQuestion(question, { nextLesson: getNextLessonForTutor() });
  state.chat = [...(state.chat || []), reply].slice(-30);
  ui.chatPending = false;
  saveState(state);
  if (ui.view === 'tutor') {
    render();
    scrollChatToBottom();
    window.requestAnimationFrame(scrollChatToBottom);
  }
}

// ---------- Backup, restore, reset & boot ----------

function handleExportData() {
  try {
    const backup = createBackup(state);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `epoch-study-data-${dateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Study data exported.');
  } catch (error) {
    console.warn('Epoch: could not export study data.', error);
    showToast('Epoch could not export your data.', 'error');
  }
}

function resetRuntimeState() {
  stopTimerTick();
  ui.openModule = null;
  ui.flash = { filter: 'all', session: null };
  ui.quizModule = 'all';
  ui.quiz = null;
  ui.timer = {
    mode: 'focus',
    duration: TIMER_MODES.focus.minutes * 60,
    remaining: TIMER_MODES.focus.minutes * 60,
    running: false,
    endAt: null,
    label: ''
  };
  ui.noteSearch = '';
  ui.chatPending = false;
  closeDialog();
}

async function handleImportFile(event) {
  const input = event.currentTarget;
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;

  if (file.size > MAX_BACKUP_BYTES) {
    showToast('That backup file is too large. Use a file under 5 MB.', 'error');
    return;
  }

  let text;
  try {
    text = await file.text();
  } catch (error) {
    showToast('Epoch could not read that file.', 'error');
    return;
  }

  let imported;
  try {
    imported = parseBackup(text);
  } catch (error) {
    showToast(error.message || 'That file is not a valid Epoch backup.', 'error');
    return;
  }

  if (!window.confirm('Import this backup? It will replace all current Epoch progress.')) return;

  chatRequestToken += 1;
  state = imported;
  ensureDailyTasks(state);
  saveState(state);
  resetRuntimeState();
  setView('overview');
  showToast('Study data imported.');
}

function renderStorageStatus(status) {
  if (!els.storageNote || !els.storageText) return;
  const messages = {
    granted: "Persistent storage is on. The browser won't clean up your data automatically.",
    denied: 'Persistent storage is off. Export a backup to keep your progress safe.',
    unsupported: 'Persistent storage is not available. Export a backup to keep your progress safe.'
  };
  els.storageNote.dataset.storage = status;
  els.storageText.textContent = messages[status] || 'Private by design. Progress stays in this browser.';
}

function handleResetData() {
  if (!window.confirm('Reset all progress, notes, flashcards, and quiz history? This cannot be undone.')) return;
  clearStoredState();
  chatRequestToken += 1;
  state = createDefaultState();
  ensureDailyTasks(state);
  saveState(state);
  resetRuntimeState();
  setView('overview');
  showToast('All progress was reset.');
}

function handleGlobalKeydown(event) {
  if (els.modal.open) return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
  if (ui.view !== 'flashcards') return;
  const session = ui.flash.session;
  if (!session || session.finished) return;

  if (event.key === ' ' && !session.revealed && !event.repeat) {
    const onInteractive = document.activeElement?.closest?.('button, a');
    if (!onInteractive) {
      event.preventDefault();
      flipCard();
    }
    return;
  }
  if (session.revealed) {
    const ratingMap = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
    if (ratingMap[event.key]) {
      event.preventDefault();
      rateCurrentCard(ratingMap[event.key]);
    }
  }
}

function init() {
  bindDialogBasics();

  document.querySelectorAll('[data-view]').forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      setView(control.dataset.view);
    });
  });

  els.quickReview.addEventListener('click', openFullDueDeck);
  els.menuBtn.addEventListener('click', openNav);
  els.sidebarClose.addEventListener('click', closeNav);
  els.scrim.addEventListener('click', closeNav);
  els.resetData.addEventListener('click', handleResetData);
  els.exportData.addEventListener('click', handleExportData);
  els.importData.addEventListener('click', () => els.importFile.click());
  els.importFile.addEventListener('change', handleImportFile);

  window.addEventListener('hashchange', () => {
    const view = window.location.hash.replace('#', '');
    if (VIEW_META[view] && view !== ui.view) setView(view, { updateHash: false });
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeNav();
  });
  document.addEventListener('keydown', handleGlobalKeydown);

  const initial = window.location.hash.replace('#', '');
  ui.view = VIEW_META[initial] ? initial : 'overview';
  if (!VIEW_META[initial]) setHashSilently('overview');
  render();
  requestPersistentStorage().then(renderStorageStatus);
}

init();

