// Finds the fields on a page and works out what each one is asking for.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

(() => {
  if (QFF.detect) return; // already injected into this page

  const SKIPPED_INPUTS = new Set(['hidden', 'submit', 'button', 'reset', 'image']);

  // The autocomplete attribute is the page telling us exactly what it wants.
  const AUTOCOMPLETE = {
    'honorific-prefix': 'prefix', 'given-name': 'firstName', 'additional-name': 'middleName', 'family-name': 'lastName',
    name: 'fullName', nickname: 'username', username: 'username', email: 'email', 'new-password': 'password',
    'current-password': 'password', 'one-time-code': 'otp', tel: 'phone', 'tel-national': 'phone', 'tel-country-code': 'phoneCode',
    organization: 'company', 'organization-title': 'jobTitle', 'street-address': 'addressFull', 'address-line1': 'address1',
    'address-line2': 'address2', 'address-level2': 'city', 'address-level1': 'state', 'postal-code': 'postcode',
    country: 'country', 'country-name': 'country', bday: 'birthDate', 'bday-day': 'birthDay', 'bday-month': 'birthMonth',
    'bday-year': 'birthYear', sex: 'gender', url: 'website', language: 'language', 'cc-name': 'cardName', 'cc-number': 'cardNumber',
    'cc-exp': 'cardExpiry', 'cc-exp-month': 'cardExpiryMonth', 'cc-exp-year': 'cardExpiryYear', 'cc-csc': 'cardCvc',
  };

  // ---- Text helpers ----

  // "billingAddress_line1*" -> "billing address line 1"
  function normalize(text) {
    return (text || '')
      .normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
      .replace(/(\p{L})(\p{N})/gu, '$1 $2')
      .replace(/(\p{N})(\p{L})/gu, '$1 $2')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  const hasPhrase = (text, phrase) => ` ${text} `.includes(` ${phrase} `);
  const hasAny = (text, phrases) => phrases.some((p) => hasPhrase(text, normalize(p)));

  function textOf(node) {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('select, textarea, button, script, style, datalist').forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  // ---- Finding fields ----

  const isEditor = (el) => el.isContentEditable === true && !el.parentElement?.isContentEditable;
  const isField = (el) =>
    (el instanceof HTMLInputElement && !SKIPPED_INPUTS.has(el.type)) ||
    el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement ||
    (el instanceof HTMLElement && isEditor(el));

  function isVisible(el) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const box = el.getBoundingClientRect();
    // Tiny or off-screen text boxes are usually traps for bots.
    return box.width > 2 && box.height > 2 && box.right + scrollX > 0 && box.bottom + scrollY > 0;
  }

  // Styled checkboxes and radio buttons are often hidden behind a visible label.
  function isReachable(el) {
    if (isVisible(el)) return true;
    return (el.type === 'checkbox' || el.type === 'radio') && [...(el.labels || [])].some(isVisible);
  }

  function isFillable(el) {
    return isField(el) && !el.matches(':disabled') && !el.readOnly && isReachable(el);
  }

  // All fields under root in page order, including those inside open shadow roots.
  function findFields(root) {
    const found = [];
    const visit = (node) => {
      if (isFillable(node)) found.push(node);
      if (node.shadowRoot) for (const child of node.shadowRoot.children) visit(child);
      if (!node.isContentEditable) for (const child of node.children) visit(child);
    };
    visit(root === document ? document.documentElement : root);
    if (root instanceof HTMLFormElement) {
      // Fields elsewhere on the page that belong to this form through form="...".
      for (const el of root.elements) if (!root.contains(el) && isFillable(el)) found.push(el);
    }
    return found;
  }

  const parentOf = (el) => el.parentElement || (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);

  // The form a field belongs to. Many apps have no <form> tag, so otherwise use the
  // nearest container that also holds a button.
  function formOf(el) {
    if (el.form) return el.form;
    const marked = el.closest('form, [role="form"], [role="dialog"], dialog');
    if (marked) return marked;
    for (let box = parentOf(el); box && box !== document.body; box = parentOf(box)) {
      if (box.querySelector('button, input[type="submit"], [role="button"]')) return box;
    }
    return document.body;
  }

  const findForms = () => [...new Set(findFields(document).map(formOf))];

  // The field that has the cursor, looking inside shadow roots.
  function focusedField() {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el && isFillable(el) ? el : null;
  }

  // ---- Reading what a field is about ----

  const textOfIds = (el, ids) =>
    (ids || '').split(/\s+/).filter(Boolean).map((id) => textOf(el.getRootNode().getElementById(id))).filter(Boolean).join(' ');

  function labelOf(el) {
    return [...(el.labels || [])].map(textOf)
      .concat(textOfIds(el, el.getAttribute('aria-labelledby')), el.getAttribute('aria-label') || '')
      .filter(Boolean).join(' ');
  }

  // Text beside a field without a label: the closest container that holds only this field.
  function nearbyTextOf(el) {
    const FIELDS = 'input:not([type="hidden"]), select, textarea';
    let box = el;
    for (let level = 0; level < 4; level++) {
      const previous = box.previousElementSibling;
      if (previous && !previous.matches(FIELDS) && !previous.querySelector(FIELDS)) {
        const text = textOf(previous);
        if (text) return text.slice(0, 80);
      }
      box = box.parentElement;
      if (!box || box.querySelectorAll(FIELDS).length > 1) return '';
      const text = textOf(box);
      if (text) return text.slice(0, 80);
    }
    return '';
  }

  // The question a set of radio buttons or checkboxes answers.
  function groupLabelOf(el) {
    const group = el.closest('fieldset, [role="radiogroup"], [role="group"]');
    if (!group) return '';
    return [textOf(group.querySelector('legend')), textOfIds(group, group.getAttribute('aria-labelledby')), group.getAttribute('aria-label')]
      .filter(Boolean).join(' ');
  }

  // ---- Matching keywords ----

  const prepared = new Map(); // language code -> { noise, entries: [type, phrase, exact] }

  function prepare(code) {
    if (!prepared.has(code)) {
      const { keywords, noise } = QFF.locales[code];
      prepared.set(code, {
        noise: new Set(noise),
        entries: Object.entries(keywords).flatMap(([type, phrases]) =>
          phrases.map((p) => [type, normalize(p), p.startsWith('=')])),
      });
    }
    return prepared.get(code);
  }

  // Longer phrases say more. Phrases away from where the main word usually goes count for
  // half, so "billing address city" is a city.
  function scoreText(text, weight, code, scores) {
    if (!text) return;
    const { noise, entries } = prepare(code);
    const { headAtEnd } = QFF.locales[code];
    const words = text.split(' ');
    const core = words.filter((w) => !noise.has(w)).join(' ');
    if (words.length > 8) weight /= 2; // a sentence rather than a name
    const best = new Map();
    for (const [type, phrase, exact] of entries) {
      let points = 0;
      if (exact) {
        if (core === phrase) points = phrase.length + 6;
      } else if (hasPhrase(text, phrase)) {
        const atHead = headAtEnd ? ` ${core}`.endsWith(` ${phrase}`) : `${core} `.startsWith(`${phrase} `);
        points = atHead ? phrase.length + 6 : phrase.length / 2;
      }
      if (points > (best.get(type) || 0)) best.set(type, points);
    }
    for (const [type, points] of best) scores.set(type, (scores.get(type) || 0) + points * weight);
  }

  function guessFromText(el, codes) {
    const label = labelOf(el);
    const isChoice = el.type === 'radio' || el.type === 'checkbox';
    const signals = [
      [isChoice ? groupLabelOf(el) : label || nearbyTextOf(el), 5],
      [el.getAttribute('name'), 4],
      [isChoice ? '' : el.id, 3],
      [el.getAttribute('placeholder') || el.getAttribute('data-placeholder'), 3],
      [el.getAttribute('title'), 2],
    ];
    const scores = new Map();
    for (const [raw, weight] of signals) {
      const text = normalize(raw);
      for (const code of codes) scoreText(text, weight, code, scores);
    }
    return [...scores].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  }

  // Some input types settle the question, apart from the special cases listed here.
  const DEFAULT_TYPE = { email: 'email', url: 'website', tel: 'phone', password: 'password', textarea: 'message', color: 'color', range: 'number' };
  const EXCEPTIONS = {
    tel: ['cardNumber', 'cardCvc', 'cardExpiry', 'postcode', 'otp', 'pin', 'idNumber', 'taxId', 'accountNumber', 'phoneCode', 'number', 'quantity', 'age', 'captcha'],
    password: ['pin', 'cardCvc', 'otp'],
    textarea: ['addressFull', 'address1', 'captcha'],
  };

  // Returns a field type such as "firstName", or null when the page gives no clue.
  // codes: the languages whose keywords to try.
  function detect(el, codes) {
    const token = (el.getAttribute('autocomplete') || '').toLowerCase().split(/\s+/).filter((t) => t !== 'webauthn').pop();
    if (Object.hasOwn(AUTOCOMPLETE, token)) return AUTOCOMPLETE[token];

    const kind = isEditor(el) ? 'textarea' : el.type;
    if (kind === 'search' || el.getAttribute('role') === 'searchbox') return 'search';

    const guess = guessFromText(el, codes);
    if (DEFAULT_TYPE[kind]) {
      const type = EXCEPTIONS[kind]?.includes(guess) ? guess : DEFAULT_TYPE[kind];
      return kind === 'textarea' && type === 'address1' ? 'addressFull' : type;
    }
    // "Title" is Mr/Ms when it's a list, and a heading when it's typed.
    if (guess === 'subject' && el instanceof HTMLSelectElement) return 'prefix';
    return guess;
  }

  Object.assign(QFF, { detect, normalize, hasAny, findFields, findForms, formOf, focusedField, isFillable, isEditor, labelOf, groupLabelOf });
})();
