// Produces a value for each field type that also satisfies the field's own rules:
// pattern, minlength/maxlength, and min/max/step.
// Copyright (c) 2026 Lawrence Njenga. MIT License.

(() => {
  if (QFF.createPersona) return; // already injected into this page

  const DEFAULT_PASSWORD = 'Sample#Pass2468';
  const CARD_NUMBER = '4242424242424242'; // a published test number: payment test modes accept it, real ones don't

  // ---- Random numbers from a seed, so every frame of a page gets the same person ----

  function createRandom(seed) {
    let state = seed >>> 0;
    const next = () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (min, max) => min + Math.floor(next() * (max - min + 1));
    return { next, int, pick: (list) => list[int(0, list.length - 1)] };
  }

  // ---- The person ----

  const pad = (n, size = 2) => String(n).padStart(size, '0');
  const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  const slug = (text) => QFF.normalize(text).replace(/ /g, '');

  // own: values the user has set themselves; they replace the generated ones.
  function createPersona({ language, seed, own = {}, emailDomain = 'example.com' }) {
    const r = createRandom(seed);
    const person = QFF.locales[language].makePersona(r);
    const today = new Date();
    const birthDate = new Date(today.getFullYear() - r.int(22, 60), r.int(0, 11), r.int(1, 28));
    const hadBirthday = addDays(birthDate, 0).setFullYear(today.getFullYear()) <= today;
    const startDate = addDays(today, r.int(3, 30));

    const set = Object.fromEntries(Object.entries(own).filter(([, value]) => value));
    Object.assign(person, set);
    if (set.state) person.stateNames = [set.state];
    if (set.country) person.countryNames = [set.country];
    if (set.phone) person.phoneFormats = [];

    const handle = `${slug(person.firstName)}.${slug(person.lastName)}`;
    const number = r.int(10, 99);
    return {
      fullName: `${person.firstName} ${person.lastName}`,
      username: `${slug(person.firstName)}${number}`,
      email: `${handle}${number}@${emailDomain}`,
      password: DEFAULT_PASSWORD,
      website: `https://www.example.com/${slug(person.firstName)}`,
      ...person,
      birthDate, startDate, endDate: addDays(startDate, r.int(2, 7)),
      age: today.getFullYear() - birthDate.getFullYear() - (hadBirthday ? 0 : 1),
      random: r,
      language,
    };
  }

  const isoDate = (d) => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // Writes a date the way the field's hint asks for it, e.g. "DD/MM/YYYY".
  function formatDate(date, hint, fallback) {
    const format = /(d{1,2}|m{1,2}|y{2,4})([\s./-]+)(d{1,2}|m{1,2}|y{2,4})\2(d{1,2}|m{1,2}|y{2,4})/i.exec(hint || '')?.[0] || fallback;
    return format.replace(/y+|m+|d+/gi, (part) => {
      if (/y/i.test(part)) return String(date.getFullYear()).slice(part.length === 2 ? -2 : 0);
      return pad(/m/i.test(part) ? date.getMonth() + 1 : date.getDate());
    });
  }

  const digits = (r, count) => Array.from({ length: count }, (_, i) => r.int(i ? 0 : 1, 9)).join('');

  // Every acceptable way to write the answer, best first. Lists try them in turn to find
  // a matching option; text boxes use the first one that satisfies the field's rules.
  function candidates(type, p, el) {
    const r = p.random;
    const hint = `${el.placeholder || ''} ${QFF.labelOf(el)}`;
    const date = (d) => [formatDate(d, hint, QFF.locales[p.language].dateFormat), isoDate(d), formatDate(d, 'DD/MM/YYYY'), formatDate(d, 'MM/DD/YYYY')];
    const part = (n) => [String(n), pad(n)];
    const monthNames = (d) => ['long', 'short'].map((month) => d.toLocaleString(p.language, { month }));
    const expiry = new Date().getFullYear() + 3;
    switch (type) {
      case 'prefix': return p.prefixNames;
      case 'gender': return p.genderNames;
      case 'fullName': case 'cardName': return [p.fullName];
      case 'phone': return [p.phone, ...p.phoneFormats];
      case 'phoneCode': return [p.phoneCode, p.phoneCode.replace('+', ''), ...p.countryNames];
      case 'addressFull': return [`${p.address1}, ${p.city}, ${p.state} ${p.postcode}`];
      case 'state': return p.stateNames;
      case 'country': return p.countryNames;
      case 'nationality': return p.nationalityNames;
      case 'birthDate': return date(p.birthDate);
      case 'birthDay': return part(p.birthDate.getDate());
      case 'birthMonth': return [...part(p.birthDate.getMonth() + 1), ...monthNames(p.birthDate)];
      case 'birthYear': return [String(p.birthDate.getFullYear())];
      case 'date': return date(p.startDate);
      case 'endDate': return date(p.endDate);
      case 'time': return ['10:30', '10:30 AM'];
      case 'year': return [String(new Date().getFullYear() - r.int(1, 10))];
      case 'age': return [String(p.age)];
      case 'pin': return ['2468', '246810'];
      case 'otp': return [digits(r, 6), digits(r, 4)];
      case 'cardNumber': return [CARD_NUMBER, CARD_NUMBER.replace(/(\d{4})(?=\d)/g, '$1 ')];
      case 'cardExpiry': return /yyyy/i.test(hint) ? [`12/${expiry}`] : [`12/${String(expiry).slice(-2)}`, `12/${expiry}`];
      case 'cardExpiryMonth': return ['12', 'December', 'Dec'];
      case 'cardExpiryYear': return [String(expiry), String(expiry).slice(-2)];
      case 'cardCvc': return ['123', '1234'];
      case 'accountNumber': return [digits(r, 10), digits(r, 12), digits(r, 8)];
      case 'idNumber': return [digits(r, 8), digits(r, 9), digits(r, 10)];
      case 'taxId': return [digits(r, 9), digits(r, 10)];
      case 'quantity': return [String(r.int(1, 5))];
      case 'price': return [String(r.int(2, 40) * 10)];
      case 'percent': return [String(r.int(1, 19) * 5)];
      case 'number': return [String(r.int(1, 100))];
      case 'message': return [p.sentences.join(' '), p.sentences[0]];
      case 'search': return [p.product];
      default: return [p[type] ?? p.phrase];
    }
  }

  // ---- Making text satisfy the field's rules ----

  // Builds text from a regular expression. Covers what appears in real pattern attributes;
  // the caller checks the result, so anything unusual is simply not used.
  function fromPattern(source, r) {
    let i = 0;
    const printable = Array.from({ length: 94 }, (_, n) => String.fromCharCode(33 + n));
    const classes = {
      d: [...'0123456789'],
      w: [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'],
      s: [' '],
    };
    const classOf = (c) => {
      if (classes[c]) return classes[c];
      if ('DWS'.includes(c)) return printable.filter((x) => !classes[c.toLowerCase()].includes(x));
      return [c];
    };
    function set() {
      const negated = source[i] === '^' && ++i;
      const chars = [];
      while (i < source.length && source[i] !== ']') {
        const options = source[i] === '\\' ? classOf(source[(i += 2) - 1]) : [source[i++]];
        if (options.length === 1 && source[i] === '-' && source[i + 1] !== ']') {
          const end = source[++i] === '\\' ? source[(i += 2) - 1] : source[i++];
          for (let c = options[0].charCodeAt(0); c <= end.charCodeAt(0); c++) chars.push(String.fromCharCode(c));
        } else chars.push(...options);
      }
      i++;
      return negated ? printable.filter((c) => !chars.includes(c)) : chars;
    }
    function atom() {
      const c = source[i++];
      if (c === '(') {
        const lookaround = /^\?<?[=!]/.test(source.slice(i));
        i += /^\?(?::|<?[=!]|<\w+>)/.exec(source.slice(i))?.[0].length || 0;
        const make = either();
        i++;
        return lookaround ? () => '' : make;
      }
      if (c === '^' || c === '$') return () => '';
      const chars = c === '[' ? set() : c === '.' ? classes.w : c === '\\' ? classOf(source[i++]) : [c];
      return () => (chars.length ? r.pick(chars) : '');
    }
    function sequence() {
      const parts = [];
      while (i < source.length && source[i] !== '|' && source[i] !== ')') {
        const make = atom();
        const range = /^(?:\{(\d+)(,(\d*))?\}|[*+?])\??/.exec(source.slice(i));
        if (!range) { parts.push(make); continue; }
        i += range[0].length;
        const min = range[1] ? +range[1] : range[0][0] === '+' ? 1 : 0;
        const max = range[1] ? (range[2] ? (range[3] ? +range[3] : min + 4) : min) : range[0][0] === '?' ? 1 : min + 6;
        parts.push(() => Array.from({ length: r.int(min, Math.min(max, min + 12)) }, make).join(''));
      }
      return () => parts.map((make) => make()).join('');
    }
    function either() {
      const options = [sequence()];
      while (source[i] === '|') { i++; options.push(sequence()); }
      return () => r.pick(options)();
    }
    return either();
  }

  function compilePattern(pattern) {
    for (const flags of ['v', 'u', '']) {
      try { return new RegExp(`^(?:${pattern})$`, flags); } catch { /* try the next one */ }
    }
    return null;
  }

  function shorten(value, max) {
    if (value.length <= max) return value;
    const at = value.lastIndexOf('@');
    if (at > 0 && value.length - at < max) return value.slice(0, max - (value.length - at)).replace(/\W+$/, '') + value.slice(at);
    const cut = value.slice(0, max);
    return max > 12 && cut.includes(' ') ? cut.slice(0, cut.lastIndexOf(' ')) : cut.trim();
  }

  function fitText(options, el, p) {
    const max = el.maxLength >= 0 ? el.maxLength : Infinity;
    const min = el.minLength > 0 ? el.minLength : 0;
    const pattern = el.pattern ? compilePattern(el.pattern) : null;
    const fits = (v) => v.length <= max && v.length >= min && (!pattern || pattern.test(v));

    const variants = options.flatMap((v) => [v, v.replace(/[^\p{L}\p{N}]/gu, ''), v.replace(/\D/g, ''), v.toUpperCase(), v.toLowerCase(), v.split(' ')[0]]);
    const match = [...options, ...variants].find((v) => v && fits(v));
    if (match) return match;

    if (pattern) {
      try {
        const make = fromPattern(el.pattern, p.random);
        for (let attempt = 0; attempt < 200; attempt++) {
          const value = make();
          if (value && fits(value)) return value;
        }
      } catch { /* an unusual pattern: fall through to the plain value */ }
    }
    let value = shorten(options[0], max);
    while (value.length < min) value += ` ${p.sentences.join(' ')}`;
    return value.length > max ? value.slice(0, max) : value;
  }

  // ---- Numbers, dates and times ----

  const STEP_UNIT = { date: 864e5, week: 6048e5, month: 1, time: 1e3, 'datetime-local': 1e3, number: 1, range: 1 };
  const STEP_DEFAULT = { time: 60, 'datetime-local': 60 };

  // Uses a spare input of the same type to convert to and from the browser's own format.
  function fitNumeric(type, el, p) {
    const spare = document.createElement('input');
    spare.type = el.type;
    const read = (text) => { spare.value = text; return spare.value === '' ? NaN : spare.valueAsNumber; };
    const isRange = el.type === 'range';
    const isDate = el.type in STEP_UNIT && el.type !== 'number' && !isRange;
    const min = read(el.min || (isRange ? '0' : ''));
    const max = read(el.max || (isRange ? '100' : ''));

    let wanted;
    if (isDate) {
      const day = type === 'birthDate' ? p.birthDate : type === 'endDate' ? p.endDate : p.startDate;
      const text = {
        date: isoDate(day), month: isoDate(day).slice(0, 7), time: '10:30', 'datetime-local': `${isoDate(day)}T10:30`,
      }[el.type];
      wanted = text ? read(text) : Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
    } else {
      wanted = type ? parseFloat(candidates(type, p, el)[0].replace(/[^\d.-]/g, '')) : NaN;
      if (Number.isNaN(wanted)) wanted = p.random.int(1, 100);
    }

    const step = el.step === 'any' ? 0 : (parseFloat(el.step) || STEP_DEFAULT[el.type] || 1) * STEP_UNIT[el.type];
    if (wanted < min || wanted > max || isRange) {
      const low = Number.isNaN(min) ? Math.min(wanted, max - 20 * (step || 1)) : min;
      const high = Number.isNaN(max) ? low + 20 * (step || 1) : max;
      wanted = low + p.random.next() * (high - low);
    }
    if (step) {
      const base = Number.isNaN(min) ? (el.type === 'week' ? -3 * 864e5 : 0) : min; // ISO weeks start on a Monday
      wanted = base + Math.round((wanted - base) / step) * step;
      if (wanted > max) wanted -= step;
    }
    if (!isDate) return String(+wanted.toFixed(10));
    spare.valueAsNumber = wanted;
    return spare.value;
  }

  // The value to put in a text-like field of the given type.
  function valueFor(el, type, p) {
    if (el.type === 'color') return `#${p.random.int(0, 0xffffff).toString(16).padStart(6, '0')}`;
    if (el.type in STEP_UNIT) return fitNumeric(type, el, p);
    if (!type && el.list?.options.length) return p.random.pick([...el.list.options]).value;
    if (!type && /numeric|decimal/.test(el.inputMode)) type = 'number';
    return fitText(candidates(type, p, el).map(String), el, p);
  }

  Object.assign(QFF, { createPersona, candidates, valueFor });
})();
