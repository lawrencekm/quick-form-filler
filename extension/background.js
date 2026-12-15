// Quick Form Filler: runs the content scripts when the user asks for a fill, from the
// popup, a keyboard shortcut or the right-click menu. Nothing runs on a page before that.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

importScripts('locales/registry.js', 'settings.js');

const CONTENT_FILES = ['content/detect.js', 'content/generate.js', 'content/fill.js', 'content/page.js'];

// ---- Running code in the page ----

async function inject(tabId) {
  const { language } = await QFF.loadSettings();
  const locales = [...new Set(['en', language])].map((code) => `locales/${code}.js`);
  await chrome.scripting.executeScript({
    target: { tabId, allFrames: true },
    files: ['locales/registry.js', ...locales, ...CONTENT_FILES],
  });
}

// Calls QFF[name](options) in the page. Returns [{ frameId, result }], one per frame.
function call(tabId, name, options = {}, frameIds) {
  return chrome.scripting.executeScript({
    target: frameIds ? { tabId, frameIds } : { tabId, allFrames: true },
    func: (fn, opts) => QFF[fn](opts),
    args: [name, options],
  });
}

async function survey(tabId) {
  await inject(tabId);
  const frames = (await call(tabId, 'survey')).filter((f) => f.result);
  return {
    fields: frames.reduce((sum, f) => sum + f.result.fields, 0),
    forms: frames.reduce((sum, f) => sum + f.result.forms, 0),
    formFrame: frames.find((f) => f.result.forms)?.frameId,
  };
}

// ---- Filling ----

// scope: "page", "form" or "field".
// point: let the user point at the form or field instead of using the cursor.
// Returns the combined result, or { picking: true } while the user is pointing.
async function fill(tabId, scope, { point = false, frameId } = {}) {
  const found = await survey(tabId);
  const options = { scope, settings: await QFF.loadSettings(), seed: crypto.getRandomValues(new Uint32Array(1))[0] };
  if (!found.fields) return { filled: 0, kept: 0, files: 0, empty: true };

  let frames = [];
  if (scope === 'form' && found.forms === 1) {
    frames = await call(tabId, 'run', { ...options, onlyForm: true }, [found.formFrame]);
  } else if (scope === 'page' || !point) {
    frames = await call(tabId, 'run', { ...options, frame: frameId !== undefined }, frameId !== undefined ? [frameId] : undefined);
  }
  const results = frames.map((f) => f.result).filter(Boolean);
  if (!results.length) {
    await call(tabId, 'pick', options);
    return { picking: true };
  }
  const total = { filled: 0, kept: 0, files: 0 };
  for (const result of results) for (const key in total) total[key] += result[key];
  return total;
}

function describe({ filled, kept, files, empty }) {
  if (empty) return 'No fields to fill on this page.';
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const parts = [filled ? `Filled ${count(filled, 'field')}.` : 'Nothing to fill.'];
  if (kept) parts.push(`Kept ${count(kept, 'answer')} already there.`);
  if (files) parts.push(`${count(files, 'file upload')} left for you.`);
  return parts.join(' ');
}

function explain(error) {
  return /cannot access|cannot be scripted|must request permission|extensions gallery|showing error page/i.test(error.message)
    ? "The browser doesn't let extensions work on this page."
    : error.message;
}

// For shortcuts and the right-click menu: the result is shown on the page itself.
async function fillAndReport(tab, scope, options) {
  try {
    const result = await fill(tab.id, scope, options);
    if (!result.picking && (scope !== 'field' || !result.filled)) await call(tab.id, 'toast', { text: describe(result) }, [0]);
  } catch (error) {
    await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: '#b3261e' });
    await chrome.action.setBadgeText({ tabId: tab.id, text: '!' });
    await chrome.action.setTitle({ tabId: tab.id, title: `Quick Form Filler: ${explain(error)}` });
  }
}

// ---- Popup and page messages ----

async function handlePopup({ type, tabId, scope }) {
  try {
    if (type === 'survey') return { ok: true, ...(await survey(tabId)) };
    const result = await fill(tabId, scope, { point: true });
    return { ok: true, ...result, text: result.picking ? '' : describe(result) };
  } catch (error) {
    return { ok: false, text: explain(error) };
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  switch (message.type) {
    case 'survey':
    case 'fill':
      handlePopup(message).then(sendResponse);
      return true; // the reply comes later
    case 'stop-picking':
      chrome.tabs.sendMessage(tabId, { type: 'stop-picking' }).catch(() => {});
      break;
    case 'picked':
      if (message.scope === 'form' || !message.result.filled) {
        call(tabId, 'toast', { text: describe(message.result) }, [0]).catch(() => {});
      }
      break;
  }
});

// ---- Keyboard shortcuts ----

chrome.commands.onCommand.addListener((command, tab) => {
  if (tab) fillAndReport(tab, command.replace('fill-', ''));
});

// ---- Right-click menu ----

chrome.runtime.onInstalled.addListener(() => {
  const items = [
    ['field', 'Fill this field', ['editable']],
    ['form', 'Fill this form', ['editable']],
    ['page', 'Fill entire page', ['page', 'frame', 'editable']],
  ];
  for (const [id, title, contexts] of items) chrome.contextMenus.create({ id, title, contexts });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  fillAndReport(tab, info.menuItemId, info.menuItemId === 'page' ? {} : { frameId: info.frameId });
});
