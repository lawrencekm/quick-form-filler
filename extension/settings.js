// Settings, shared by the background script, the popup and the settings page.
// They are stored on this computer only.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

QFF.defaults = {
  language: 'en',
  keepTyped: true, // leave fields alone if the user has already filled them in
  emailDomain: 'example.com',
  own: {}, // the user's own values by field type, e.g. { phone: '...' }
};

QFF.loadSettings = async () => {
  const { settings } = await chrome.storage.local.get('settings');
  const merged = { ...QFF.defaults, ...settings };
  if (!QFF.languages.some((l) => l.code === merged.language)) merged.language = QFF.defaults.language;
  merged.emailDomain ||= QFF.defaults.emailDomain;
  return merged;
};

QFF.saveSettings = async (changes) => {
  await chrome.storage.local.set({ settings: { ...(await QFF.loadSettings()), ...changes } });
};

// Fills a <select> with the available languages and keeps the choice saved.
QFF.setUpLanguageList = (select, current) => {
  select.replaceChildren(...QFF.languages.map(({ code, name }) => new Option(name, code, false, code === current)));
  select.addEventListener('change', () => QFF.saveSettings({ language: select.value }));
};
