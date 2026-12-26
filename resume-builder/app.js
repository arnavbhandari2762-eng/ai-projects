(() => {
  'use strict';

  const STORAGE_KEY = 'resume-studio:data:v1';
  const MAX_IMPORT_BYTES = 1_000_000;
  const EMPTY_ENTRY = Object.freeze({ title: '', organization: '', dates: '', description: '' });
  const SAMPLE = {
    name: 'Alex Morgan',
    title: 'Product Designer',
    email: 'alex.morgan@example.com',
    phone: '+1 (555) 010-2040',
    location: 'Brooklyn, NY',
    website: 'alexmorgan.design',
    summary: 'Product designer with 6+ years of experience turning complex workflows into clear, human-centered products. Partner with research, engineering, and product teams to ship thoughtful experiences from first sketch to final detail.',
    skills: 'Product strategy, UX research, Interaction design, Figma, Prototyping, Design systems, Accessibility, Cross-functional leadership',
    experience: [
      { title: 'Senior Product Designer', organization: 'Northstar Labs', dates: '2022 — Present', description: 'Led the redesign of the core analytics experience, helping customers find key insights 35% faster.\nBuilt a shared component system adopted by 4 product teams and used across 20+ workflows.' },
      { title: 'Product Designer', organization: 'Fieldwork Studio', dates: '2019 — 2022', description: 'Turned customer interviews and usability findings into a simpler onboarding flow, improving activation by 18%.\nPartnered with engineering to deliver 3 major product launches on schedule.' }
    ],
    education: [
      { title: 'BFA, Communication Design', organization: 'Pacific Arts University', dates: '2015 — 2019', description: '' }
    ],
    projects: [
      { title: 'Open Access Design Kit', organization: 'Community project', dates: '2023', description: 'Created a free, accessible Figma kit and documentation for early-stage nonprofit teams.' }
    ],
    template: 'modern',
    accent: '#6453c8'
  };

  const form = document.querySelector('#resume-form');
  const preview = document.querySelector('#resume-preview');
  const toast = document.querySelector('#toast');
  const saveStatus = document.querySelector('#save-status');
  const templateSelect = document.querySelector('#template-select');
  const accentSelect = document.querySelector('#accent-select');
  let state = loadState();
  let saveTimer;
  let toastTimer;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function safeLink(value) {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) return '';
    const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function cleanText(value, maxLength = 1000) {
    return typeof value === 'string' ? value.slice(0, maxLength) : '';
  }

  function normalizeEntry(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return { ...EMPTY_ENTRY };
    return {
      title: cleanText(entry.title, 120),
      organization: cleanText(entry.organization, 120),
      dates: cleanText(entry.dates, 80),
      description: cleanText(entry.description, 1200)
    };
  }

  function normalizeState(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('That file does not contain a resume object.');
    }
    const knownFields = ['name', 'title', 'email', 'phone', 'location', 'website', 'summary', 'skills', 'experience', 'education', 'projects', 'template', 'accent'];
    if (!knownFields.some((field) => Object.hasOwn(data, field))) {
      throw new Error('That file does not contain Resume Studio data.');
    }
    const list = (value) => Array.isArray(value) ? value.slice(0, 20).map(normalizeEntry) : [];
    const template = ['modern', 'classic', 'compact'].includes(data.template) ? data.template : 'modern';
    const accent = /^#[\da-f]{6}$/i.test(data.accent || '') ? data.accent : '#6453c8';
    return {
      name: cleanText(data.name, 90),
      title: cleanText(data.title, 110),
      email: cleanText(data.email, 120),
      phone: cleanText(data.phone, 45),
      location: cleanText(data.location, 90),
      website: cleanText(data.website, 180),
      summary: cleanText(data.summary, 700),
      skills: cleanText(data.skills, 700),
      experience: list(data.experience),
      education: list(data.education),
      projects: list(data.projects),
      template,
      accent
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeState(JSON.parse(saved)) : normalizeState(SAMPLE);
    } catch (error) {
      console.warn('Could not restore the saved resume.', error);
      return normalizeState(SAMPLE);
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function saveState() {
    saveStatus.textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        saveStatus.textContent = 'Saved on this device';
      } catch (error) {
        saveStatus.textContent = 'Could not save';
        showToast('Browser storage is full. Export a backup to keep your changes.');
        console.error('Could not save resume data.', error);
      }
    }, 180);
  }

  function setField(name, value) {
    if (Object.hasOwn(state, name) && typeof state[name] === 'string') {
      state[name] = cleanText(value, name === 'summary' || name === 'skills' ? 700 : 180);
    }
  }

  function fieldMarkup(label, group, index, field, value, options = {}) {
    const id = `${group}-${index}-${field}`;
    const wide = options.wide ? ' field-wide' : '';
    const textarea = options.multiline;
    const escaped = escapeHtml(value);
    return `<label class="field${wide}" for="${id}">${label}
      ${textarea
        ? `<textarea id="${id}" data-group="${group}" data-index="${index}" data-field="${field}" rows="${options.rows || 3}" maxlength="${options.max || 1200}" placeholder="${options.placeholder || ''}">${escaped}</textarea>`
        : `<input id="${id}" data-group="${group}" data-index="${index}" data-field="${field}" maxlength="${options.max || 120}" value="${escaped}" placeholder="${options.placeholder || ''}">`}
    </label>`;
  }

  function renderEntries(group, label) {
    const container = document.querySelector(`#${group}-list`);
    container.innerHTML = state[group].map((entry, index) => `
      <section class="entry-card" aria-label="${label} ${index + 1}">
        <div class="entry-card-header"><span>${label} ${index + 1}</span>
          <button class="entry-remove" type="button" data-remove="${group}" data-index="${index}" aria-label="Remove ${label.toLowerCase()} ${index + 1}">Remove</button>
        </div>
        <div class="field-grid">
          ${fieldMarkup(group === 'education' ? 'Degree or qualification' : group === 'projects' ? 'Project name' : 'Role', group, index, 'title', entry.title, { placeholder: 'Title' })}
          ${fieldMarkup(group === 'education' ? 'School or institution' : group === 'projects' ? 'Organization' : 'Company', group, index, 'organization', entry.organization, { placeholder: 'Organization' })}
          ${fieldMarkup('Dates', group, index, 'dates', entry.dates, { placeholder: '2022 — Present' })}
          ${fieldMarkup(group === 'education' ? 'Details (optional)' : 'Impact and details', group, index, 'description', entry.description, { wide: true, multiline: true, rows: 3, placeholder: 'What did you accomplish? Add context and measurable impact.' })}
        </div>
      </section>
    `).join('');
  }

  function syncForm() {
    for (const [key, value] of Object.entries(state)) {
      if (typeof value !== 'string') continue;
      const input = form.elements.namedItem(key);
      if (input) input.value = value;
    }
    templateSelect.value = state.template;
    accentSelect.value = state.accent;
    renderEntries('experience', 'Experience');
    renderEntries('education', 'Education');
    renderEntries('projects', 'Project');
  }

  function contactMarkup() {
    const contact = [];
    if (state.email) {
      const email = escapeHtml(state.email);
      contact.push(`<a href="mailto:${email}">${email}</a>`);
    }
    if (state.phone) contact.push(escapeHtml(state.phone));
    if (state.location) contact.push(escapeHtml(state.location));
    if (state.website) {
      const link = safeLink(state.website);
      contact.push(link
        ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(state.website)}</a>`
        : escapeHtml(state.website));
    }
    return contact.join('<span aria-hidden="true">·</span>');
  }

  function sectionMarkup(title, entries, group) {
    const present = entries.filter((entry) => entry.title || entry.organization || entry.description || entry.dates);
    if (!present.length) return '';
    return `<section class="resume-section">
      <h2 class="resume-section-title">${title}</h2>
      ${present.map((entry) => `<div class="resume-entry">
        <div class="resume-entry-top">
          <h3 class="resume-entry-title">${escapeHtml(entry.title || entry.organization)}</h3>
          ${entry.dates ? `<span class="resume-entry-date">${escapeHtml(entry.dates)}</span>` : ''}
        </div>
        ${entry.title && entry.organization ? `<p class="resume-entry-subtitle">${escapeHtml(entry.organization)}</p>` : ''}
        ${entry.description ? `<p class="resume-entry-description">${escapeHtml(entry.description)}</p>` : ''}
      </div>`).join('')}
    </section>`;
  }

  function renderPreview() {
    preview.className = `resume-page template-${state.template}`;
    preview.style.setProperty('--accent', state.accent);
    const skills = state.skills.split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 30);
    const hasContent = Boolean(state.name || state.title || state.summary || skills.length ||
      state.experience.some((entry) => entry.title || entry.organization) ||
      state.education.some((entry) => entry.title || entry.organization) ||
      state.projects.some((entry) => entry.title || entry.organization));
    if (!hasContent) {
      preview.innerHTML = '<div class="resume-empty"><div><strong>Your story goes here.</strong>Fill in a few details to see your resume take shape.</div></div>';
      return;
    }
    preview.innerHTML = `
      <header class="resume-header">
        <h1 class="resume-name">${escapeHtml(state.name || 'Your Name')}</h1>
        ${state.title ? `<p class="resume-headline">${escapeHtml(state.title)}</p>` : ''}
        ${contactMarkup() ? `<p class="resume-contact">${contactMarkup()}</p>` : ''}
      </header>
      ${state.summary ? `<p class="resume-summary">${escapeHtml(state.summary)}</p>` : ''}
      ${sectionMarkup('Experience', state.experience, 'experience')}
      ${sectionMarkup('Education', state.education, 'education')}
      ${skills.length ? `<section class="resume-section"><h2 class="resume-section-title">Skills</h2><div class="resume-skills">${skills.map((skill) => `<span class="resume-skill">${escapeHtml(skill)}</span>`).join('')}</div></section>` : ''}
      ${sectionMarkup('Selected projects', state.projects, 'projects')}
    `;
  }

  function updateAll() {
    renderPreview();
    saveState();
  }

  form.addEventListener('input', (event) => {
    const target = event.target;
    if (target.dataset.group && target.dataset.field) {
      const entry = state[target.dataset.group]?.[Number(target.dataset.index)];
      if (entry && Object.hasOwn(entry, target.dataset.field)) {
        entry[target.dataset.field] = cleanText(target.value, target.dataset.field === 'description' ? 1200 : 120);
      }
    } else if (target.name) {
      setField(target.name, target.value);
    }
    updateAll();
  });

  form.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add]');
    const removeButton = event.target.closest('[data-remove]');
    if (addButton) {
      const group = addButton.dataset.add;
      if (!Array.isArray(state[group]) || state[group].length >= 20) {
        showToast('You can add up to 20 entries in each section.');
        return;
      }
      state[group].push({ ...EMPTY_ENTRY });
      syncForm();
      updateAll();
      document.querySelector(`#${group}-list .entry-card:last-child input`)?.focus();
    } else if (removeButton) {
      state[removeButton.dataset.remove].splice(Number(removeButton.dataset.index), 1);
      syncForm();
      updateAll();
      showToast('Entry removed.');
    }
  });

  templateSelect.addEventListener('change', () => {
    state.template = templateSelect.value;
    updateAll();
  });

  accentSelect.addEventListener('input', () => {
    state.accent = accentSelect.value;
    updateAll();
  });

  document.querySelector('#print-button').addEventListener('click', () => window.print());

  document.querySelector('#export-button').addEventListener('click', () => {
    const blob = new Blob([`${JSON.stringify(state, null, 2)}\n`], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'my-resume-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    showToast('Resume backup downloaded.');
  });

  const importFile = document.querySelector('#import-file');
  document.querySelector('#import-button').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    importFile.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      showToast('Backup is too large. Choose a file under 1 MB.');
      return;
    }
    try {
      const imported = normalizeState(JSON.parse(await file.text()));
      state = imported;
      syncForm();
      updateAll();
      showToast('Resume backup imported.');
    } catch (error) {
      showToast('Could not import that file. Choose a valid Resume Studio JSON backup.');
      console.error('Resume import failed.', error);
    }
  });

  document.querySelector('#sample-button').addEventListener('click', () => {
    state = normalizeState(SAMPLE);
    syncForm();
    updateAll();
    showToast('Sample content loaded. Make it your own.');
  });

  document.querySelector('#clear-button').addEventListener('click', () => {
    if (!window.confirm('Clear your resume from this browser? Export a backup first if you want to keep it.')) return;
    state = normalizeState({ name: '' });
    syncForm();
    updateAll();
    showToast('Resume cleared from this browser.');
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      state = normalizeState(JSON.parse(event.newValue));
      syncForm();
      renderPreview();
      saveStatus.textContent = 'Updated in another tab';
    } catch (error) {
      console.warn('Could not apply a resume update from another tab.', error);
    }
  });

  syncForm();
  renderPreview();
})();
