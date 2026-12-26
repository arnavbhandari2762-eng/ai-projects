// Offline course tutor.
// It scores each lesson against the question using weighted keyword overlap.
// No network calls and no API key are needed.

import { MODULES, ALL_LESSONS } from './data/index.js';

const STOP_WORDS = new Set(
  (
    'a an the and or but if then than so because of to in on at by for with from as into about over under ' +
    'is are was were be been being am do does did doing have has had having i me my mine we our ours you your yours ' +
    'he she it its they them their this that these those what which who whom whose when where why how can could ' +
    'should would will shall may might must not no yes please explain tell give show help understand meaning mean ' +
    'means define definition simple simply really just also too very more most less least much many some any all ' +
    'each every other another such same different difference compare comparison between vs versus example examples ' +
    'work works working use used using need needs want wants know study student course lesson module topic question ' +
    'questions answer answers ai ml machine model models data algorithm algorithms thing things way ways part part ' +
    'like get got make makes making'
  ).split(/\s+/)
);

const TOKEN_ALIASES = {
  backprop: ['backpropagation'],
  net: ['network'],
  nets: ['network'],
  nn: ['neural', 'network'],
  regularisation: ['regularization'],
  generalisation: ['generalization'],
  optimiser: ['optimizer'],
  optimisers: ['optimizer']
};

const SUGGESTED_TOPICS = [
  'What is gradient descent?',
  'Precision vs recall',
  'How does self-attention work?',
  'Fine-tuning vs RAG',
  'What should I study next?'
];

function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Light plural stemming, applied the same way to questions and course text.
function stem(word) {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokenize(text) {
  const words = String(text)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const tokens = [];
  for (const word of words) {
    if (word.length < 2 || STOP_WORDS.has(word)) continue;
    const base = stem(word);
    if (STOP_WORDS.has(base)) continue;
    tokens.push(base);
    const aliases = TOKEN_ALIASES[base];
    if (aliases) {
      for (const alias of aliases) tokens.push(alias);
    }
  }
  return tokens;
}

const DOCS = ALL_LESSONS.map((lesson) => {
  const module = MODULES.find((item) => item.id === lesson.moduleId);
  return {
    id: lesson.id,
    title: lesson.title,
    moduleId: lesson.moduleId,
    moduleTitle: lesson.moduleTitle,
    moduleAccent: lesson.moduleAccent,
    minutes: lesson.minutes,
    summary: lesson.summary,
    keyPoints: lesson.keyPoints,
    practice: lesson.practice,
    titleTokens: new Set(tokenize(lesson.title)),
    bodyTokens: new Set(tokenize(`${lesson.summary} ${lesson.keyPoints.join(' ')} ${lesson.practice}`)),
    moduleTokens: new Set(tokenize(module ? module.blurb : ''))
  };
});

function toSource(doc) {
  return {
    lessonId: doc.id,
    title: doc.title,
    moduleId: doc.moduleId,
    moduleTitle: doc.moduleTitle,
    accent: doc.moduleAccent
  };
}

function fallbackReply() {
  return {
    role: 'assistant',
    kind: 'fallback',
    text: 'I could not find a close match in the course library yet. Try a more specific idea from the roadmap, such as gradient descent, overfitting, precision vs recall, attention, RAG, or data drift.'
  };
}

function greetingReply() {
  return {
    role: 'assistant',
    kind: 'chat',
    text: "Hi! I'm the Epoch course tutor. Ask me about any concept in the AI/ML roadmap, or tell me what you are stuck on and I will point you to the right lesson."
  };
}

function overviewReply() {
  return {
    role: 'assistant',
    kind: 'overview',
    title: 'Machine learning in one minute',
    text: 'Machine learning builds systems that learn patterns from data instead of following hand-written rules. You give a model examples, define a loss that measures mistakes, and adjust parameters to lower that loss on new, unseen data.',
    bullets: [
      'Python & Data Toolkit gives you the tools to load, clean, and prepare data.',
      'Math for ML explains gradients, matrices, and probability.',
      'Classical ML covers supervised models, honest validation, metrics, and trees.',
      'Deep Learning and LLMs build on those ideas with neural networks and transformers.',
      'MLOps turns experiments into reliable products and portfolio projects.'
    ],
    sources: []
  };
}

function nextStepReply(nextLesson) {
  if (!nextLesson) {
    return {
      role: 'assistant',
      kind: 'lesson',
      title: 'You finished every lesson',
      text: 'You have completed all 24 lessons on the learning path. Keep the ideas fresh with due flashcards, short quizzes, and a small project that combines the modules.',
      bullets: [
        'Review due flashcards for 10 minutes.',
        'Take a mixed quiz across all modules.',
        'Write a one-page README for a project that uses what you learned.'
      ],
      sources: []
    };
  }
  return {
    role: 'assistant',
    kind: 'lesson',
    title: `Next up: ${nextLesson.title}`,
    text: `Your next step is "${nextLesson.title}" in ${nextLesson.moduleTitle}. It takes about ${nextLesson.minutes} minutes. Read the key points, complete the practice task, then try the matching flashcards to lock it in.`,
    bullets: nextLesson.keyPoints.slice(0, 3),
    practice: nextLesson.practice,
    sources: [
      {
        lessonId: nextLesson.id,
        title: nextLesson.title,
        moduleId: nextLesson.moduleId,
        moduleTitle: nextLesson.moduleTitle,
        accent: nextLesson.moduleAccent
      }
    ]
  };
}

export function findLessonMatches(question) {
  const normalized = normalize(question);
  const queryTokens = [...new Set(tokenize(question))];
  if (!queryTokens.length) return [];

  return DOCS.map((doc) => {
    let score = 0;
    let matched = 0;
    for (const token of queryTokens) {
      let hit = false;
      if (doc.titleTokens.has(token)) {
        score += 5;
        hit = true;
      }
      if (doc.bodyTokens.has(token)) {
        score += 2.5;
        hit = true;
      }
      if (doc.moduleTokens.has(token)) {
        score += 0.75;
        hit = true;
      }
      if (hit) matched += 1;
    }
    if (normalized.includes(doc.title.toLowerCase())) score += 6;
    return { doc, score, matched, coverage: matched / queryTokens.length };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.coverage - a.coverage);
}

export function answerQuestion(question, { nextLesson = null } = {}) {
  const raw = String(question || '').trim();
  const normalized = normalize(raw);
  if (!normalized) return fallbackReply();

  const wordCount = normalized.split(' ').length;
  if (wordCount <= 4 && /^(hi|hello|hey|yo|greetings|good morning|good afternoon|good evening)\b/.test(normalized)) {
    return greetingReply();
  }
  if (wordCount <= 4 && /\b(thanks|thank you|thx|cheers)\b/.test(normalized)) {
    return {
      role: 'assistant',
      kind: 'chat',
      text: "You're welcome. Keep going: one focused session at a time."
    };
  }
  if (/\b(what should i (study|learn|do)|study next|learn next|where (do|should) i start|where to start|roadmap|start first|next lesson|what next)\b/.test(normalized)) {
    return nextStepReply(nextLesson);
  }
  if (
    /^(what is|what are|define|explain) (machine learning|ml|ai|artificial intelligence)$/.test(normalized) ||
    normalized === 'machine learning' ||
    normalized === 'how does machine learning work'
  ) {
    return overviewReply();
  }

  const matches = findLessonMatches(raw);
  const best = matches[0];
  if (!best || best.score < 2.5) return fallbackReply();

  const related = matches
    .slice(1)
    .filter((entry) => entry.score >= Math.max(2.5, best.score * 0.65))
    .slice(0, 2);

  return {
    role: 'assistant',
    kind: 'lesson',
    title: best.doc.title,
    text: best.doc.summary,
    bullets: best.doc.keyPoints,
    practice: best.doc.practice,
    sources: [best, ...related].map((entry) => toSource(entry.doc))
  };
}

export { SUGGESTED_TOPICS };
