// What background.js calls inside each frame of the page: count the fields, fill them,
// let the user point at one, and show a short message.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

(() => {
  if (QFF.run) return; // already injected into this page

  const TOAST_MS = 3500;

  // ---- Filling ----

  let person; // kept between single-field fills, so they still belong together
  let personKey;

  function personFor(options, fresh) {
    const key = JSON.stringify(options.settings);
    if (fresh || key !== personKey) {
      person = QFF.createPersona({ ...options.settings, seed: options.seed });
      personKey = key;
    }
    return person;
  }

  const fillField = (el, options) =>
    QFF.fillFields(() => [el], personFor(options, QFF.wasFilled(el)), { direct: true });
  const fillForm = (form, options) =>
    QFF.fillFields(() => QFF.findFields(form), personFor(options, true), options.settings);
  const fillPage = (options) =>
    QFF.fillFields(() => QFF.findFields(document), personFor(options, true), options.settings);

  // options.scope: "page", "form" or "field". Form and field use the one with the cursor
  // and return null if this frame has none. options.frame: this frame was chosen already.
  function run(options) {
    if (options.scope === 'page') return fillPage(options);
    if (options.onlyForm) return fillForm(QFF.findForms()[0], options);
    if (!options.frame && self !== top && !document.hasFocus()) return null;
    const el = QFF.focusedField();
    if (!el) return null;
    return options.scope === 'form' ? fillForm(QFF.formOf(el), options) : fillField(el, options);
  }

  function survey() {
    const fields = QFF.findFields(document);
    // Radio buttons and checkboxes that share a name are one question.
    const isRepeat = (el, i) => /^(radio|checkbox)$/.test(el.type) && el.name &&
      fields.findIndex((f) => f.type === el.type && f.name === el.name && f.form === el.form) < i;
    return { fields: fields.filter((el, i) => !isRepeat(el, i)).length, forms: QFF.findForms().length };
  }

  // ---- Showing things on the page ----

  // A layer above everything, including open dialogs, with its own styles.
  function createLayer(html) {
    const host = document.createElement('div');
    host.popover = 'manual';
    host.style.cssText = 'all:initial;position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;z-index:2147483647';
    const root = host.attachShadow({ mode: 'closed' });
    const style = new CSSStyleSheet();
    style.replaceSync(`
      .note { position: absolute; left: 50%; transform: translateX(-50%); max-width: min(90vw, 420px); padding: 10px 16px;
        border-radius: 8px; background: #0b3d3a; color: #fff; font: 14px/1.4 system-ui, "Segoe UI", sans-serif;
        box-shadow: 0 2px 12px rgb(0 0 0 / .35); }
      .toast { bottom: 24px; }
      .banner { top: 16px; }
      .box { position: absolute; box-sizing: border-box; border: 2px solid #0d9488; border-radius: 6px; background: rgb(13 148 136 / .14); }
      [hidden] { display: none; }
      @media print { * { display: none; } }`);
    root.adoptedStyleSheets = [style];
    root.append(...html);
    document.documentElement.append(host);
    host.showPopover?.();
    return host;
  }

  function note(text, className) {
    const el = document.createElement('div');
    el.className = `note ${className}`;
    el.setAttribute('role', 'status');
    el.textContent = text;
    return el;
  }

  let toastLayer;
  function toast({ text }) {
    toastLayer?.remove();
    const layer = (toastLayer = createLayer([note(text, 'toast')]));
    setTimeout(() => layer.remove(), TOAST_MS);
  }

  // ---- Pointing at a form or field ----

  const POINTER_EVENTS = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu'];
  let stopPicker = null;

  function pick(options) {
    stopPicker?.();
    const box = document.createElement('div');
    box.className = 'box';
    box.hidden = true;
    const what = options.scope === 'form' ? 'a form' : 'a field';
    const layer = createLayer(self === top ? [box, note(`Click ${what} to fill it. Press Esc to cancel.`, 'banner')] : [box]);
    let target = null;

    function targetOf(event) {
      const path = event.composedPath().filter((n) => n instanceof Element);
      const label = path.find((n) => n instanceof HTMLLabelElement);
      const field = path.find(QFF.isFillable) || (label?.control && QFF.isFillable(label.control) ? label.control : null);
      if (options.scope === 'field') return field;
      return field ? QFF.formOf(field) : QFF.findForms().find((form) => form !== document.body && form.contains(path[0])) || null;
    }
    function draw() {
      box.hidden = !target;
      if (!target) return;
      const shown = target.getBoundingClientRect().width > 2 ? target : target.labels?.[0] || target;
      const { left, top: y, width, height } = shown.getBoundingClientRect();
      Object.assign(box.style, { left: `${left - 4}px`, top: `${y - 4}px`, width: `${width + 8}px`, height: `${height + 8}px` });
    }
    function onMove(event) {
      target = targetOf(event);
      draw();
    }
    async function onPointer(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.type !== 'click') return;
      const chosen = targetOf(event);
      if (!chosen) return; // missed: keep going until they hit one or press Esc
      finish();
      const result = await (options.scope === 'form' ? fillForm(chosen, options) : fillField(chosen, options));
      chrome.runtime.sendMessage({ type: 'picked', scope: options.scope, result });
    }
    function onKey(event) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      finish();
    }
    function finish() { // stops this frame, then the others
      stopPicker?.();
      chrome.runtime.sendMessage({ type: 'stop-picking' });
    }

    addEventListener('pointermove', onMove, true);
    addEventListener('scroll', draw, true);
    addEventListener('keydown', onKey, true);
    POINTER_EVENTS.forEach((name) => addEventListener(name, onPointer, true));
    stopPicker = () => {
      stopPicker = null;
      removeEventListener('pointermove', onMove, true);
      removeEventListener('scroll', draw, true);
      removeEventListener('keydown', onKey, true);
      POINTER_EVENTS.forEach((name) => removeEventListener(name, onPointer, true));
      layer.remove();
    };
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'stop-picking') stopPicker?.();
  });

  Object.assign(QFF, { run, survey, toast, pick });
})();
