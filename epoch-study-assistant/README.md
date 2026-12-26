<div align="center">

# Epoch

**Train your brain, one epoch at a time.**

A local-first study assistant for AI and machine learning students.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-c8f56b?style=flat-square&logo=javascript&logoColor=0d1602)
![Dependencies](https://img.shields.io/badge/dependencies-0-c8f56b?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-67e8f9?style=flat-square)

[Live demo](https://arnavbhandari2762-eng.github.io/ai-projects/) · [Features](#features) · [Quick start](#quick-start) · [Testing](#testing) · [How it works](#how-it-works)

</div>

![Epoch overview dashboard](docs/preview.png)

> Epoch is in the `epoch-study-assistant/` folder of the `ai-projects` repository. The live demo link works after the Pages step in [Deploy to GitHub Pages](#deploy-to-github-pages).

## What is Epoch?

Epoch is a personal study workspace for an AI/ML student. It brings a guided roadmap, spaced-repetition flashcards, practice quizzes, a focus timer, notes, and a course tutor into one calm dashboard.

It is a pure **HTML + CSS + JavaScript** project. There is no framework, no build step, no backend, and no API key. All progress is saved in the browser with `localStorage`, so the app works offline after the first load and never sends study data anywhere. You can also export your progress as a JSON file and import it later or on another device.

The name is a small ML joke: models learn by repeating the dataset in **epochs**, and so do people.

## Features

- **Overview dashboard** — daily plan, focus goal ring, study streak, lesson progress, card mastery, quiz accuracy, and a 7-day focus chart.
- **Learning path** — 6 modules and 24 short lessons, from Python and math to LLMs and MLOps. Each lesson has a summary, key points, and a small practice task.
- **Flashcards with spaced repetition** — 36 starter cards plus your own cards. Each card is scheduled from your self-rating: Again, Hard, Good, or Easy.
- **Practice quiz** — 24 questions with instant explanations. Filter by module, see your score, and review every answer at the end.
- **Focus timer** — 25-minute focus sessions, 5-minute short breaks, and 15-minute long breaks. Finished focus sessions count toward your daily goal.
- **Notes** — write notes in your own words, tag them by module, search them, and edit or delete them.
- **Course tutor** — ask a question and get the closest lesson summary, key points, a practice task, and links to related lessons. It runs fully offline on the built-in course library; it is not a general chatbot.
- **Backup and restore** — export all study data as a JSON file, then import it on the same browser or another device. Epoch also asks the browser for persistent storage so it does not clean up your data automatically.
- **Local-first and responsive** — works on desktop and mobile, saves progress across reloads, and supports keyboard use with reduced-motion styles.

## Course content

| # | Module | What it covers |
|---|--------|----------------|
| 01 | Python & Data Toolkit | Reproducible notebooks, NumPy, Pandas, leak-free preprocessing |
| 02 | Math for ML | Vectors and matrices, gradient descent, probability, statistics |
| 03 | Classical ML | Supervised learning, validation, metrics, trees and clustering |
| 04 | Deep Learning | Neural networks, backpropagation, regularization, CNNs and sequences |
| 05 | LLMs & NLP | Tokens and embeddings, attention, RAG, evaluation and fine-tuning |
| 06 | MLOps & Portfolio | Experiment tracking, serving, drift, and shipping a portfolio project |

## Quick start

Epoch uses ES modules, so serve the folder over HTTP instead of opening `index.html` from the file system.

```bash
# 1. Clone the repository
git clone https://github.com/arnavbhandari2762-eng/ai-projects.git
cd ai-projects/epoch-study-assistant

# 2. Serve the static files (any static server works)
python3 -m http.server 8080
# or: npx serve .

# 3. Open http://localhost:8080
```

No install or dependencies to run the app. No environment variables. (Node.js is only needed for the browser tests; see [Testing](#testing).)

## Testing

Epoch has browser tests for its main study flows, written with [Playwright](https://playwright.dev/) and run in Chromium. The tests start a small local static server (`tests/static-server.mjs`), so you do not need Python to run them.

From the repository root, run these commands:

```bash
cd epoch-study-assistant
npm install
npx playwright install chromium
npm test
```

Use `npm run test:headed` to watch the tests in a browser window. On Linux, if Chromium cannot start because system libraries are missing, run `npx playwright install --with-deps chromium` once.

The tests cover:

- **Overview** — fresh stats, daily plan tasks, reload persistence, reset, and deep links.
- **Backup and restore** — export downloads a JSON backup, import restores it after validation and confirmation, invalid files are rejected, and Epoch asks for persistent storage.
- **Learning path** — open a module, complete a lesson, reload, and mark a lesson as not done.
- **Flashcards** — filter a deck, flip and rate a card, add a custom card, and open the full due deck from **Review cards**.
- **Practice quiz** — finish a quiz, check saved attempts, and exit early without saving.
- **Focus timer** — start, pause, reset, switch modes, and finish focus and break sessions with a fake clock.
- **Notes** — create, search, edit, reload, and delete.
- **Course tutor** — suggested questions, next-step answer, fallback, source lesson modal, and reload.
- **Mobile** — open the menu, visit every view at 390 px, and check for sideways scrolling.

Each test uses a fresh browser context, so tests do not share `localStorage`. Google Fonts requests are stubbed in tests, which keeps runs fast and offline-friendly.

### Continuous integration

The root workflow `.github/workflows/test.yml` runs on pushes and pull requests that change Epoch, and by hand from the Actions tab:

1. Install Node.js 22 and the npm dependencies.
2. Install Chromium with the needed system packages.
3. Run `npm test`.
4. Upload the HTML report and failure artifacts when a test fails.

A failed run marks the push check as failed and shows the failed test, screenshot, and trace in the uploaded report.

## Deploy to GitHub Pages

Epoch is served from the `epoch-study-assistant/` folder by the root workflow `.github/workflows/pages.yml`.

1. Open **Settings → Pages** of the `ai-projects` repository.
2. Under **Build and deployment**, choose **Source: GitHub Actions**.
3. Push to `main` or run **Deploy Epoch to GitHub Pages** from the **Actions** tab.
4. Wait about a minute. The site is published at `https://arnavbhandari2762-eng.github.io/ai-projects/`.

## How it works

### Spaced repetition

Each card stores a level, a due time, and review counts. The scheduler uses seven levels with base intervals of `1, 3, 7, 14, 30, 60` days. A card counts as **mastered** at level 4 (a 14-day interval or longer).

| Rating | What happens |
|--------|--------------|
| **Again** | Level resets to 0; the card returns in 10 minutes. |
| **Hard** | Keeps the level and uses a shorter interval (60% of the current one, at least 1 day). |
| **Good** | Moves up one level and uses that level's interval. |
| **Easy** | Moves up two levels and uses that level's interval. |

Rating buttons preview the next interval before you click. Reviewing a card logs it to the day's activity and updates the due badge.

### Offline course tutor

The tutor in `js/tutor.js` is a small retrieval engine over the 24 lesson documents:

1. Normalize the question, remove stop words, and apply light plural stemming.
2. Score every lesson. Title matches weigh `5`, body matches weigh `2.5`, module-description matches weigh `0.75`, and an exact title phrase adds `6`.
3. Return the best lesson's summary, key points, practice task, and up to two related lessons.
4. If the best score is below the threshold, return a helpful fallback with suggested topics.

It also handles a few intents directly: greetings, thanks, "What should I study next?", and "What is machine learning?". The ranking function is exported, so it is easy to test or swap for an LLM later.

### Quiz engine

`js/data/quiz.js` holds 24 questions (4 per module) with four options, a correct index, and an explanation. A session shuffles the pool, asks up to 5 questions, checks one answer at a time, and saves the attempt to history. Mixed attempts drive the quiz accuracy on the dashboard.

### State and privacy

All state lives under one versioned `localStorage` key: `epoch.study.state.v1`. It holds lesson completion, card schedules, custom cards, quiz attempts, notes, daily activity, tasks, and tutor chat history. Nothing is sent to a server. The only external request is Google Fonts; if it fails, the page falls back to system fonts.

Use **Export data** in the sidebar to download a backup file named `epoch-study-data-YYYY-MM-DD.json`. The file contains an `app` marker, a format `version`, an `exportedAt` time, and a `data` object with your full study state. Use **Import data** to load that file. Epoch checks the file first, asks for confirmation, then replaces the current data and opens the Overview. Daily plan tasks refresh for the current day if the backup is from an earlier day.

On startup, Epoch calls `navigator.storage.persist()` and shows the result in the sidebar. This asks the browser not to evict Epoch's data automatically when disk space runs low. The browser decides whether to grant the request. Persistent storage does **not** protect data when you clear site data by hand or use a private window. Keep an exported backup if you plan to clear browser storage. Use **Reset all progress** to erase everything in this browser.

## Project structure

Epoch lives in the `epoch-study-assistant/` folder. The test and Pages workflows live at the repository root in `.github/workflows/`.

```text
epoch-study-assistant/
├── index.html              # App shell, sidebar, top bar, modal, toast container
├── styles.css              # Design tokens, layout, components, responsive rules
├── favicon.svg             # App icon
├── js/
│   ├── app.js              # Views, routing, events, timer, modal and render logic
│   ├── store.js            # localStorage state, spaced repetition, streaks, daily tasks
│   ├── tutor.js            # Offline retrieval tutor and response builder
│   └── data/
│       ├── index.js        # Re-exports course data
│       ├── modules.js      # 6 modules, 24 lessons
│       ├── cards.js        # 36 starter flashcards
│       └── quiz.js         # 24 quiz questions with explanations
├── docs/
│   └── preview.png         # README screenshot
├── tests/
│   ├── static-server.mjs   # Tiny Node server for browser tests
│   ├── fixtures.js         # Shared Playwright setup and helpers
│   ├── backup.spec.js      # Export, import, validation, persistent storage
│   ├── overview.spec.js    # Dashboard, tasks, reset, deep links
│   ├── learn.spec.js       # Learning path and lesson completion
│   ├── flashcards.spec.js  # Deck filter, flip, rate, custom cards, Review all
│   ├── quiz.spec.js        # Quiz flow, results, attempt history, early exit
│   ├── focus.spec.js       # Timer controls and full session with fake clock
│   ├── notes.spec.js       # Note create, search, edit, delete
│   ├── tutor.spec.js       # Tutor answers, fallback, sources, history
│   └── mobile.spec.js      # Mobile menu and horizontal overflow
├── playwright.config.js    # Playwright settings and test web server
├── package.json            # Test scripts and dev dependency
├── package-lock.json       # Locked test dependencies
├── .gitignore
├── LICENSE
└── README.md
```

## Keyboard shortcuts

| Where | Keys | Action |
|-------|------|--------|
| Flashcards | `Space` | Reveal the answer |
| Flashcards | `1` `2` `3` `4` | Rate Again, Hard, Good, or Easy |
| Tutor | `Enter` | Send the question |
| Tutor | `Shift` + `Enter` | Add a new line |
| Any dialog | `Esc` | Close the dialog |

## Roadmap

- Add an optional bring-your-own-key LLM mode behind a small server proxy, while keeping the offline tutor as the default.
- Add more quiz questions and per-lesson checks after each lesson.
- Add custom study plans with target dates.

## Built with

- Semantic HTML and modern CSS (custom properties, grid, `color-mix`, `:focus-visible`, reduced-motion support)
- Vanilla JavaScript (ES modules, no runtime dependencies)
- `localStorage` for persistence, plus `navigator.storage.persist()` to ask the browser for persistent storage
- [Playwright](https://playwright.dev/) for browser tests (dev dependency only)
- Google Fonts: Space Grotesk, Inter, and JetBrains Mono

## Author

Built by **Arnav Bhandari** as a portfolio project for AI/ML study.

- GitHub: [@arnavbhandari2762-eng](https://github.com/arnavbhandari2762-eng)

## License

MIT © 2026 Arnav Bhandari. See [LICENSE](LICENSE).
