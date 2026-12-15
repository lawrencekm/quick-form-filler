<p align="center">
  <img src="extension/icons/icon-128.png" width="96" alt="Quick Form Filler icon">
</p>

<h1 align="center">Quick Form Filler</h1>

<p align="center">
  Fill a single field, one form or the entire page with sample data that fits each field.
</p>

---

Quick Form Filler is a browser extension for Chrome and Edge. It works out what each field is
asking for and fills it with believable sample data, so testing a sign-up page or a long
checkout takes one click instead of two minutes of typing.

## Features

- **Three sizes of fill.** A single field, an entire form, or the entire page.
- **Detects field types.** It reads the label, name, placeholder, `autocomplete` attribute and
  input type to tell a first name from a company name, or a birth date from a check-out date.
- **Data that belongs together.** One person per fill: the email matches the name, the postcode
  matches the city, the age matches the date of birth, and "confirm email" matches the email.
- **Follows the field's rules.** Respects `pattern`, `minlength`, `maxlength`, `min`, `max` and `step`.
- **Works with modern apps.** React, Vue and Angular see the changes as if you had typed them.
  It also handles lists that load later, questions that appear as you answer, and shadow DOM.
- **Your own values.** Set your own name, phone, email and so on, and they replace the sample data.
- **Careful.** It never submits a form, keeps what you've already typed, leaves marketing boxes
  unticked, and skips CAPTCHAs and hidden bot traps.

## Install

1. Download the ZIP from the [latest release](https://github.com/lawrencekm/quick-form-filler/releases/latest) and extract it somewhere
   permanent, or clone the repository:

   ```
   git clone https://github.com/lawrencekm/quick-form-filler.git
   ```

2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.
4. Pin **Quick Form Filler** to the toolbar from the puzzle-piece menu.

## Usage

| What | Popup | Shortcut | Right-click |
| --- | --- | --- | --- |
| One field | **Single field**, then click the field | **Alt+Shift+1** | **Fill this field** |
| One form | **Entire form**, then click the form | **Alt+Shift+2** | **Fill this form** |
| Everything | **Entire page** | **Alt+Shift+3** | **Fill entire page** |

The shortcuts use the field or form your cursor is in. If it isn't in one, you get to point at
it instead; press **Esc** to cancel. If the page has only one form, **Entire form** fills it
straight away.

Fill again to get a different person. Change the shortcuts at `chrome://extensions/shortcuts`.

### Settings

Open **Settings** from the popup to choose the language, the domain used for email addresses
(`example.com` by default) and your own values. Everything is stored on your computer only.

The sample password is `Sample#Pass2468`, so you can sign in again with the account you made.

## Adding a language

English is the default and, for now, the only language. Each language is one file:

1. Copy `extension/locales/en.js` to `extension/locales/<code>.js`, for example `sw.js`.
2. Translate the keywords (what field labels say) and the sample data.
3. Add a line to `extension/locales/registry.js`:

   ```js
   QFF.languages = [
     { code: 'en', name: 'English' },
     { code: 'sw', name: 'Kiswahili' },
   ];
   ```

Reload the extension and the language appears in the popup. English keywords stay active too,
because field names in a page's code are often English.

## Privacy

The extension does nothing on a page until you ask it to fill something. It makes no network
requests and collects no data.

| Permission | Why it's needed |
| --- | --- |
| `activeTab` | Work on the current tab, only after you click or use a shortcut |
| `scripting` | Run the code that finds and fills the fields |
| `storage` | Remember your settings |
| `contextMenus` | The right-click menu items |

## Limits

- Frames from another website, such as card fields hosted by a payment provider, can't be filled.
- Dropdowns built from scratch rather than with `<select>` are skipped or treated as text boxes.
- File uploads are left for you.
- Browsers don't allow extensions on their own pages or in their extension stores.

## Project layout

```
extension/
  manifest.json
  background.js         runs a fill from the popup, a shortcut or the right-click menu
  settings.js           saved settings and their defaults
  popup.*, options.*    the popup and the settings page
  locales/              one file per language, and the list of languages
  content/detect.js     finds fields and works out their type
  content/generate.js   makes a value that fits the type and the field's rules
  content/fill.js       puts values into the page
  content/page.js       pointing at a field, and messages on the page
test/sample-forms.html  a page with every kind of field, for trying changes
```

## Contributing

Bug reports, ideas, new languages and pull requests are welcome. If a field gets the wrong kind
of data, [open an issue](https://github.com/lawrencekm/quick-form-filler/issues) with the field's label or a link to the page.

## License

[MIT](LICENSE) © 2026 Lawrence Njenga

---

Built and maintained by **Lawrence Njenga** ([@lawrencekm](https://github.com/lawrencekm)).
