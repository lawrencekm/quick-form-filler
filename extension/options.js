// The settings page. Every change is saved straight away.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

const OWN_VALUES = [
  ['firstName', 'First name'], ['lastName', 'Last name'],
  ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'],
  ['username', 'Username'], ['password', 'Password'],
  ['company', 'Company'], ['jobTitle', 'Job title'],
  ['website', 'Website', 'url'], ['address1', 'Street address'],
  ['address2', 'Apartment or suite'], ['city', 'City'],
  ['state', 'State, province or county'], ['postcode', 'Postcode'],
  ['country', 'Country'],
];

const $ = (id) => document.getElementById(id);
let savedTimer;

async function save(changes) {
  await QFF.saveSettings(changes);
  $('saved').textContent = 'Saved';
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => { $('saved').textContent = ''; }, 2000);
}

async function init() {
  const settings = await QFF.loadSettings();
  QFF.setUpLanguageList($('language'), settings.language);

  $('email-domain').value = settings.emailDomain;
  $('email-domain').addEventListener('change', (e) => {
    const domain = e.target.value.trim().replace(/^.*@/, '') || QFF.defaults.emailDomain;
    e.target.value = domain;
    save({ emailDomain: domain });
  });

  $('keep-typed').checked = settings.keepTyped;
  $('keep-typed').addEventListener('change', (e) => save({ keepTyped: e.target.checked }));

  const own = { ...settings.own };
  for (const [key, text, type = 'text'] of OWN_VALUES) {
    const input = Object.assign(document.createElement('input'), {
      type, value: own[key] || '', placeholder: key === 'password' ? 'Sample#Pass2468' : 'Sample data', autocomplete: 'off',
    });
    input.addEventListener('change', () => {
      own[key] = input.value.trim();
      save({ own });
    });
    const label = document.createElement('label');
    label.append(text, input);
    $('own').append(label);
  }

  const commands = (await chrome.commands.getAll()).filter((c) => c.name.startsWith('fill-'));
  $('shortcuts').textContent = ['field', 'form', 'page']
    .map((scope) => `${{ field: 'Single field', form: 'Entire form', page: 'Entire page' }[scope]}: ${commands.find((c) => c.name === `fill-${scope}`)?.shortcut || 'not set'}`)
    .join('  ·  ');
  $('change-shortcuts').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }));
}

init();
