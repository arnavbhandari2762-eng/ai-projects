// Local-first state and spaced repetition logic.
// Everything is saved in localStorage under one versioned key.

export const STORAGE_KEY = 'epoch.study.state.v1';
export const BACKUP_APP = 'epoch';
export const BACKUP_VERSION = 1;
export const SRS_INTERVALS = [0, 1, 3, 7, 14, 30, 60];
export const MASTERED_LEVEL = 4;

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Local date key (YYYY-MM-DD), not UTC, so streaks follow the user's day.
export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultState() {
  return {
    version: 1,
    lessons: {},
    cards: {},
    customCards: [],
    quizAttempts: [],
    notes: [],
    activity: {},
    tasksDate: null,
    tasks: [],
    dailyGoal: 60,
    chat: [],
    createdAt: new Date().toISOString()
  };
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isRecordMap(value) {
  return isPlainObject(value) && Object.values(value).every(isPlainObject);
}

function isRecordList(value) {
  return Array.isArray(value) && value.every(isPlainObject);
}

// Fill missing fields and drop fields that are not part of the study state.
export function normalizeState(parsed) {
  const base = createDefaultState();
  if (!isPlainObject(parsed)) return base;
  return {
    ...base,
    version: 1,
    lessons: isPlainObject(parsed.lessons) ? parsed.lessons : {},
    cards: isPlainObject(parsed.cards) ? parsed.cards : {},
    customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
    quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    activity: isPlainObject(parsed.activity) ? parsed.activity : {},
    tasksDate: typeof parsed.tasksDate === 'string' ? parsed.tasksDate : null,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    dailyGoal: Number(parsed.dailyGoal) > 0 ? Number(parsed.dailyGoal) : 60,
    chat: Array.isArray(parsed.chat) ? parsed.chat : [],
    createdAt: typeof parsed.createdAt === 'string' && parsed.createdAt ? parsed.createdAt : base.createdAt
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn('Epoch: could not read saved study data.', error);
    return createDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Epoch: could not save study data.', error);
  }
}

export function clearStoredState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Epoch: could not clear saved study data.', error);
  }
}

// ---------- Backup, restore & persistent storage ----------

export function createBackup(state) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: state
  };
}

// Accepts an Epoch backup file or a raw saved-state object.
// Throws a short, user-facing message when the file is not safe to import.
export function parseBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error('That file is not valid JSON.');
  }
  if (!isPlainObject(parsed)) throw new Error('That file is not an Epoch backup.');

  let payload;
  if (parsed.app === BACKUP_APP) {
    if (Number(parsed.version) > BACKUP_VERSION) {
      throw new Error('That Epoch backup comes from a newer version of Epoch.');
    }
    if (!isPlainObject(parsed.data)) throw new Error('That Epoch backup has no study data.');
    payload = parsed.data;
  } else if ('app' in parsed) {
    throw new Error('That file is not an Epoch backup.');
  } else {
    payload = parsed;
  }

  const fields = ['lessons', 'cards', 'activity', 'customCards', 'quizAttempts', 'notes', 'tasks', 'chat', 'dailyGoal', 'tasksDate'];
  const hasStudyData = fields.some((key) => Object.prototype.hasOwnProperty.call(payload, key));
  if (!hasStudyData) throw new Error('That file does not contain Epoch study data.');

  const mapFields = ['lessons', 'cards', 'activity'];
  const listFields = ['customCards', 'quizAttempts', 'notes', 'tasks', 'chat'];
  for (const key of mapFields) {
    if (key in payload && !isRecordMap(payload[key])) throw new Error('That Epoch backup is damaged.');
  }
  for (const key of listFields) {
    if (key in payload && !isRecordList(payload[key])) throw new Error('That Epoch backup is damaged.');
  }
  if ('dailyGoal' in payload && !(Number(payload.dailyGoal) > 0)) {
    throw new Error('That Epoch backup is damaged.');
  }
  if ('tasksDate' in payload && payload.tasksDate !== null && typeof payload.tasksDate !== 'string') {
    throw new Error('That Epoch backup is damaged.');
  }
  if ('createdAt' in payload && typeof payload.createdAt !== 'string') {
    throw new Error('That Epoch backup is damaged.');
  }

  return normalizeState(payload);
}

// Ask the browser not to evict Epoch's data when storage runs low.
export async function requestPersistentStorage() {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage) return 'unsupported';
    if (typeof navigator.storage.persist !== 'function') return 'unsupported';
    if (typeof navigator.storage.persisted === 'function' && await navigator.storage.persisted()) {
      return 'granted';
    }
    return (await navigator.storage.persist()) ? 'granted' : 'denied';
  } catch (error) {
    console.warn('Epoch: could not request persistent storage.', error);
    return 'unsupported';
  }
}

// ---------- Spaced repetition ----------

export function getCardState(state, cardId) {
  return state.cards[cardId] || { level: 0, due: 0, reviews: 0, lapses: 0, lastReviewed: null };
}

export function isCardDue(state, cardId, now = Date.now()) {
  const card = state.cards[cardId];
  return !card || card.due <= now;
}

function formatDays(days) {
  return days === 1 ? '1 day' : `${days} days`;
}

// Returns a new card record and the interval label to show on the rating button.
export function scheduleCard(cardState, rating, now = Date.now()) {
  const base = cardState || { level: 0, due: 0, reviews: 0, lapses: 0, lastReviewed: null };
  let level = base.level;
  let due;
  let intervalLabel;

  if (rating === 'again') {
    level = 0;
    due = now + 10 * MINUTE_MS;
    intervalLabel = '10 min';
  } else if (rating === 'hard') {
    level = Math.max(0, base.level);
    const days = level === 0 ? 1 : Math.max(1, Math.round(SRS_INTERVALS[level] * 0.6));
    due = now + days * DAY_MS;
    intervalLabel = formatDays(days);
  } else if (rating === 'easy') {
    level = Math.min(base.level + 2, SRS_INTERVALS.length - 1);
    const days = Math.max(1, SRS_INTERVALS[level]);
    due = now + days * DAY_MS;
    intervalLabel = formatDays(days);
  } else {
    // "good" is the default path.
    level = Math.min(base.level + 1, SRS_INTERVALS.length - 1);
    const days = Math.max(1, SRS_INTERVALS[level]);
    due = now + days * DAY_MS;
    intervalLabel = formatDays(days);
  }

  return {
    card: {
      level,
      due,
      reviews: base.reviews + 1,
      lapses: base.lapses + (rating === 'again' ? 1 : 0),
      lastReviewed: now
    },
    intervalLabel
  };
}

// ---------- Activity, streak and chart data ----------

export function getActivity(state, key = dateKey()) {
  return state.activity[key] || { minutes: 0, cards: 0, lessons: 0, quizCorrect: 0, quizQuestions: 0 };
}

export function recordActivity(state, patch, key = dateKey()) {
  const current = getActivity(state, key);
  const next = { ...current };
  for (const [field, amount] of Object.entries(patch)) {
    next[field] = (next[field] || 0) + amount;
  }
  state.activity[key] = next;
}

function hasActivity(entry) {
  if (!entry) return false;
  return (entry.minutes || 0) + (entry.cards || 0) + (entry.lessons || 0) + (entry.quizQuestions || 0) > 0;
}

export function computeStreak(activity, now = new Date()) {
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!hasActivity(activity[dateKey(cursor)])) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (hasActivity(activity[dateKey(cursor)])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function lastSevenDays(activity, now = new Date()) {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = dateKey(date);
    const entry = getActivity({ activity }, key);
    days.push({
      key,
      date,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      fullLabel: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      minutes: entry.minutes || 0,
      cards: entry.cards || 0,
      lessons: entry.lessons || 0,
      quizQuestions: entry.quizQuestions || 0,
      isToday: offset === 0
    });
  }
  return days;
}

// ---------- Daily plan ----------

export function ensureDailyTasks(state) {
  const today = dateKey();
  if (state.tasksDate === today) return false;
  state.tasksDate = today;
  state.tasks = [
    { id: uid('task'), text: 'Finish one lesson on the learning path', done: false, auto: true },
    { id: uid('task'), text: 'Review 10 flashcards', done: false, auto: true },
    { id: uid('task'), text: 'Complete one 25-minute focus session', done: false, auto: true },
    { id: uid('task'), text: 'Score 70%+ on a practice quiz', done: false, auto: true }
  ];
  return true;
}
