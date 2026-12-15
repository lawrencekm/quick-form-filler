// Puts values into fields the way typing would, so that React, Vue and Angular notice.
// Never submits anything.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

(() => {
  if (QFF.fillFields) return; // already injected into this page

  // Fields that only make sense when asked for directly.
  const ONLY_ON_REQUEST = new Set(['search', 'otp']);
  const ROUNDS = 4; // some answers reveal more fields, or load the next list
  const ROUND_DELAY = 350;

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const filled = new WeakMap(); // field -> the value we gave it

  function announce(el, text) {
    el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: text }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('blur', { composed: true }));
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
  }

  function setText(el, text) {
    if (QFF.isEditor(el)) {
      el.focus({ preventScroll: true });
      getSelection().selectAllChildren(el);
      if (!document.execCommand('insertText', false, text)) el.textContent = text;
    } else {
      // Going through the prototype keeps React's own tracking of the field intact.
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, text);
    }
    announce(el, text);
  }

  // ---- Lists ----

  function realOptions(select, language) {
    const words = QFF.locales[language].placeholderOptions;
    return [...select.options].filter((option, index) => {
      if (option.disabled || option.parentElement.disabled || !option.value) return false;
      const text = QFF.normalize(option.text);
      return text && !(index === 0 && QFF.hasAny(text, words));
    });
  }

  function chooseOption(el, type, p) {
    const options = realOptions(el, p.language);
    if (!options.length) return false;
    const answers = type ? QFF.candidates(type, p, el).map((v) => QFF.normalize(String(v))) : [];
    const says = (option, test) => [option.text, option.value, option.label].some((v) => test(QFF.normalize(v)));
    let match;
    for (const answer of answers) match ??= options.find((o) => says(o, (text) => text === answer));
    for (const answer of answers) {
      if (answer.length > 3) match ??= options.find((o) => says(o, (text) => text.startsWith(answer)));
    }
    if (el.multiple) {
      const chosen = new Set([match || p.random.pick(options), p.random.pick(options)]);
      for (const option of el.options) option.selected = chosen.has(option);
    } else {
      el.value = (match || p.random.pick(options)).value;
    }
    announce(el, null);
    return true;
  }

  // ---- Checkboxes and radio buttons ----

  const siblingsOf = (el, fields) =>
    el.name ? fields.filter((f) => f.type === el.type && f.name === el.name && f.form === el.form) : [el];

  function chooseRadio(el, type, p, fields) {
    const group = siblingsOf(el, fields);
    const answers = type ? QFF.candidates(type, p, el).map((v) => QFF.normalize(String(v))) : [];
    const match = group.find((radio) =>
      answers.includes(QFF.normalize(QFF.labelOf(radio))) || answers.includes(QFF.normalize(radio.value)));
    (match || p.random.pick(group)).click();
  }

  function shouldTick(el, p) {
    const text = QFF.normalize(`${QFF.labelOf(el)} ${el.name} ${el.id}`);
    const { agree, marketing } = QFF.locales[p.language];
    return el.required || el.getAttribute('aria-required') === 'true' || (QFF.hasAny(text, agree) && !QFF.hasAny(text, marketing));
  }

  // ---- What the user has already filled in ----

  function hasOwnAnswer(el, fields, language) {
    if (el.type === 'radio') {
      const chosen = siblingsOf(el, fields).find((radio) => radio.checked);
      return !!chosen && !filled.has(chosen);
    }
    if (el.type === 'checkbox') return el.checked && !filled.has(el);
    if (el.type === 'color' || el.type === 'range') return !filled.has(el) && el.hasAttribute('value');
    const current = QFF.isEditor(el) ? el.textContent.trim() : el.value;
    if (!current || filled.get(el) === current) return false;
    if (el instanceof HTMLSelectElement) {
      const option = el.selectedOptions[0];
      const isDefault = option?.index === 0 && !option.defaultSelected;
      return !isDefault && realOptions(el, language).includes(option);
    }
    return true;
  }

  // ---- Filling ----

  // Returns true if the field got a value.
  function fillOne(el, type, p, fields, direct) {
    if (el.type === 'radio') {
      chooseRadio(el, type, p, fields);
      siblingsOf(el, fields).forEach((radio) => filled.set(radio, true));
      return true;
    }
    if (el.type === 'checkbox') {
      if (!direct && !shouldTick(el, p)) return false;
      if (!el.checked) el.click();
      filled.set(el, true);
      return true;
    }
    if (el instanceof HTMLSelectElement) {
      if (!chooseOption(el, type, p)) return false;
    } else {
      setText(el, QFF.valueFor(el, type, p));
    }
    filled.set(el, QFF.isEditor(el) ? el.textContent.trim() : el.value);
    return true;
  }

  // getFields: returns the fields to fill; asked again each round because pages change.
  // direct: the user pointed at this one field, so fill it whatever it holds.
  async function fillFields(getFields, p, { keepTyped = true, direct = false } = {}) {
    const result = { filled: 0, kept: 0, files: 0 };
    const codes = [...new Set([p.language, 'en'])];
    const done = new Set();
    for (let round = 0; round < ROUNDS; round++) {
      if (round) await wait(ROUND_DELAY);
      let progress = false;
      const fields = getFields();
      for (const el of fields) {
        if (done.has(el) || !QFF.isFillable(el)) continue;
        if (el instanceof HTMLSelectElement && !realOptions(el, p.language).length) continue; // may load its options later
        done.add(el);
        if (el.type === 'file') { result.files++; continue; }

        const type = QFF.detect(el, codes);
        if (type === 'captcha' || (!direct && ONLY_ON_REQUEST.has(type))) continue;
        if (el.type === 'radio') siblingsOf(el, fields).forEach((radio) => done.add(radio));
        if (!direct && keepTyped && hasOwnAnswer(el, fields, p.language)) { result.kept++; continue; }

        // A group of checkboxes is a "choose any" question: tick one or two.
        const group = el.type === 'checkbox' ? siblingsOf(el, fields) : [];
        if (!direct && group.length > 1) {
          group.forEach((box) => done.add(box));
          if (group.some((box) => box.checked && (keepTyped && !filled.has(box)))) { result.kept++; continue; }
          const chosen = new Set([p.random.pick(group), p.random.pick(group)]);
          for (const box of group) {
            if (box.checked !== chosen.has(box)) box.click();
            filled.set(box, true);
          }
          result.filled++;
          progress = true;
          continue;
        }
        if (fillOne(el, type, p, fields, direct)) { result.filled++; progress = true; }
      }
      if (direct || (!progress && round > 0)) break;
    }
    return result;
  }

  Object.assign(QFF, { fillFields, wasFilled: (el) => filled.has(el) });
})();
