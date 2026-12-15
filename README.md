# Quick Form Filler

[![Latest release](https://img.shields.io/github/v/release/lawrencekm/quick-form-filler?label=release)](https://github.com/lawrencekm/quick-form-filler/releases/latest)
[![MIT license](https://img.shields.io/github/license/lawrencekm/quick-form-filler)](LICENSE)

Fill a single field, a form or a whole page in one click. It works out what each field is asking
for and enters sample data that fits, so you can test forms without typing.

Works with Chrome, Edge and Brave.

![A sign-up form filled in, next to the popup](docs/popup.png)

## Install

### 1. Download

1. Download **[quick-form-filler.zip](https://github.com/lawrencekm/quick-form-filler/releases/latest/download/quick-form-filler.zip)**.
2. Extract it to a folder you'll keep, such as Documents. On Windows, right-click the ZIP and choose **Extract All**.

### 2. Add it to your browser

1. Open `chrome://extensions` (in Edge `edge://extensions`, in Brave `brave://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose the **`extension`** folder inside the folder you extracted.
4. Click the puzzle-piece icon in the toolbar and pin **Quick Form Filler**.

![Where to find Developer mode and Load unpacked](docs/load-unpacked.png)

> [!IMPORTANT]
> Don't delete or move the extracted folder. Your browser uses it every time.

## Use

Open a page with a form, then use the toolbar icon, a shortcut or the right-click menu:

| Fill | Toolbar icon | Shortcut | Right-click |
| --- | --- | --- | --- |
| One field | **Single field**, then click the field | **Alt+Shift+1** | **Fill this field** |
| One form | **Entire form**, then click the form | **Alt+Shift+2** | **Fill this form** |
| The whole page | **Entire page** | **Alt+Shift+3** | **Fill entire page** |

- The shortcuts fill the field or form your cursor is in.
- Fill again to get different data.
- It never submits a form, and it keeps anything you've already typed.
- The sample password is `Sample#Pass2468`, so you can sign in later with an account you created.
- Change the shortcuts at `chrome://extensions/shortcuts`.

### Use your own details

Click the toolbar icon, then **Settings**. Anything you enter there, such as your own phone number
or email address, is used instead of sample data. You can also choose the language and the domain
for sample email addresses.

## Update

1. Download the new ZIP and extract it into the same folder, replacing the old files.
2. On the extensions page, click the reload icon on **Quick Form Filler**.

## Uninstall

On the extensions page, click **Remove** on **Quick Form Filler**, then delete the folder.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Manifest file is missing or unreadable" | Choose the `extension` folder itself, not the folder around it. |
| "The browser doesn't let extensions work on this page" | Browser pages and extension stores are off limits. Try an ordinary website. |
| It doesn't work on a file on my computer | On the extensions page, open **Details** and turn on **Allow access to file URLs**. |
| A card number box stays empty | Payment providers put those boxes in a protected frame that extensions can't fill. |
| A dropdown or file upload stays empty | Some custom dropdowns aren't supported yet, and file uploads are left to you. |
| A field gets the wrong kind of data | [Report it](https://github.com/lawrencekm/quick-form-filler/issues/new/choose) with the field's label. |

## Languages

English is the default and the only language so far. Adding one takes a single file:
[here's how](CONTRIBUTING.md#add-a-language).

## Privacy

The extension does nothing until you ask it to fill something. It makes no network requests and
collects nothing, and your settings stay on your computer. It asks for:

| Permission | Why |
| --- | --- |
| `activeTab` | To work on the current tab, only when you use it |
| `scripting` | To find and fill the fields |
| `storage` | To remember your settings |
| `contextMenus` | For the right-click menu |

## Contributing

Bug reports, new languages and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md)
to get started and the [changelog](CHANGELOG.md) for what's new.

## License

[MIT](LICENSE). Built and maintained by [Lawrence Njenga](https://github.com/lawrencekm).
