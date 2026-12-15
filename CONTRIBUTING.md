# Contributing

Thanks for helping out. For anything bigger than a small fix, please open an issue first so we
can agree on the approach.

## Set up

There's nothing to build.

1. Clone the repository.
2. On the extensions page, turn on **Developer mode**, click **Load unpacked** and choose `extension`.
3. After changing a file, click the reload icon on the extension, then reload the page you're testing on.

`test/sample-forms.html` has every kind of field, for trying changes. To open it straight from
disk, turn on **Allow access to file URLs** in the extension's details.

## Add a language

Each language is one file with the words that field labels use and the sample data.

1. Copy `extension/locales/en.js` to `extension/locales/<code>.js`, for example `sw.js` for Swahili.
2. In the new file, change `QFF.locales.en` to `QFF.locales.sw`, then translate the keywords and the
   sample data. The comments at the top explain each part.
3. Add a line to `extension/locales/registry.js`:

   ```js
   QFF.languages = [
     { code: 'en', name: 'English' },
     { code: 'sw', name: 'Kiswahili' },
   ];
   ```

Reload the extension and the language appears in the popup. English keywords stay active as well,
because field names in a page's code are often English.

Please use made-up people and phone numbers that can't belong to anyone.

## Where things are

| Path | What it does |
| --- | --- |
| `extension/background.js` | Runs a fill from the popup, a shortcut or the right-click menu |
| `extension/popup.*`, `options.*` | The popup and the settings page |
| `extension/settings.js` | Saved settings and their defaults |
| `extension/locales/` | One file per language, and the list of languages |
| `extension/content/detect.js` | Finds fields and works out their type |
| `extension/content/generate.js` | Makes a value that fits the type and the field's rules |
| `extension/content/fill.js` | Puts values into the page |
| `extension/content/page.js` | Pointing at a field, and messages on the page |

## Before you open a pull request

Fill the sample page with **Entire page** and check that every field gets a sensible value and
that nothing is submitted.

## Releasing

1. Raise `version` in `extension/manifest.json` and add a section to `CHANGELOG.md`.
2. Commit and push, then push a matching tag: `git tag v1.1.0` and `git push origin v1.1.0`.

GitHub builds the ZIP and publishes the release.
