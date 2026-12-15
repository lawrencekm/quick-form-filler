// The popup: choose what to fill, and in which language.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

const $ = (id) => document.getElementById(id);
const buttons = [...document.querySelectorAll('[data-scope]')];
let tabId;

function setStatus(text, className = '') {
  $('status').textContent = text;
  $('status').className = className;
}

const setEnabled = (enabled) => buttons.forEach((b) => { b.disabled = !enabled; });

async function onFill(event) {
  setEnabled(false);
  setStatus('Filling…');
  const reply = await chrome.runtime.sendMessage({ type: 'fill', tabId, scope: event.currentTarget.dataset.scope });
  if (reply.picking) return window.close(); // the user points at a form or field on the page
  setEnabled(true);
  setStatus(reply.text, reply.ok ? 'done' : 'error');
}

async function init() {
  buttons.forEach((b) => b.addEventListener('click', onFill));
  $('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
  QFF.setUpLanguageList($('language'), (await QFF.loadSettings()).language);

  for (const { name, shortcut } of await chrome.commands.getAll()) {
    const button = buttons.find((b) => name === `fill-${b.dataset.scope}`);
    if (button) button.querySelector('kbd').textContent = shortcut;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  tabId = tab.id;
  const reply = await chrome.runtime.sendMessage({ type: 'survey', tabId });
  if (!reply.ok) return setStatus(reply.text, 'error');
  if (!reply.fields) return setStatus('No fields to fill on this page.');
  setEnabled(true);
  $('page-hint').textContent = reply.fields === 1 ? '1 field' : `${reply.fields} fields`;
  if (reply.forms === 1) $('form-hint').textContent = 'The only form on this page';
  else $('form-hint').textContent = `Click one of ${reply.forms} forms`;
  setStatus('');
}

init();
