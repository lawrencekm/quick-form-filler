// The list of available languages.
//
// To add one:
//   1. Copy locales/en.js to locales/<code>.js and translate it.
//   2. Add a line for it below.
// It then appears in the popup and on the settings page. English keywords always stay
// active as well, because field names in a page's code are often English.

globalThis.QFF ??= {};
QFF.locales ??= {};
QFF.languages = [
  { code: 'en', name: 'English' },
];
