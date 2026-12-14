<p align="center">
  <img src="Atelier/Public/img/icon.png" width="96" alt="Atelier">
</p>

<h1 align="center">Atelier</h1>
<p align="center">A modern light &amp; dark theme for <a href="https://freescout.net">FreeScout</a>.</p>

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" width="49%" alt="Dashboard, light">
  <img src="docs/screenshots/dashboard-dark.png" width="49%" alt="Dashboard, dark">
</p>

## Features

- **Light and dark themes**: FreeScout's own "Appearance" menu (light, dark, match my device), with Atelier's choices added to it.
- **Five neutral ambiances** (Graphite, Slate, Midnight, Forest, Sand), selectable per agent.
- **Any accent colour**: a curated palette or any colour you like. Contrast is adjusted automatically so buttons and links stay readable in both themes.
- **Per-mailbox accent colours** (optional), with a switch to keep the global accent inside mailboxes if you prefer.
- **Liquid glass** (optional): translucent, blurred surfaces over a soft accent-coloured background, switchable per agent.
- **Readable e-mails in dark mode**, with the original rendering one click away.
- **Sender logos as avatars** for customers without a photo (optional; the server fetches each logo once and sends only the domain name).
- **Light and dark logos**, live preview, import / export of the settings.
- **Responsive**: designed for desktop and phone.
- **Built-in updater** (Settings > Atelier), with automatic backup and rollback.
- **Quiet announcements** for administrators (news, a request for feedback). On by default, one small card per announcement, see [Privacy](#privacy).
- **Custom JS**: your own JavaScript, next to the extra CSS, without touching any file on the server. It runs once the page is loaded, for signed-in agents, is served as a separate file (a mistake in it only reaches the browser console) and is not part of exports.
- Interface available in English, French, Spanish, German and Italian.

<p align="center">
  <img src="docs/screenshots/mailbox-light.png" width="49%" alt="Mailbox, light">
  <img src="docs/screenshots/mailbox-dark.png" width="49%" alt="Mailbox, dark">
  <img src="docs/screenshots/conversation-light.png" width="49%" alt="Conversation, light">
  <img src="docs/screenshots/conversation-dark.png" width="49%" alt="Conversation, dark">
</p>

## Requirements

FreeScout 1.8.255 or newer (for an older FreeScout, keep Atelier 1.7.3). Atelier only changes the look: it adds no database table and does not touch FreeScout's files.

## Install

1. Download `Atelier.zip` from the [latest release](https://github.com/haugtolas/freescout-atelier/releases/latest).
2. Unzip it and copy the `Atelier` folder into FreeScout's `Modules/` directory, so you get `Modules/Atelier/module.json`.
3. In FreeScout, open **Manage > Modules** and click **Activate** under Atelier.
4. Open **Manage > Settings > Atelier** to choose your colours.

FreeScout has its own dark mode since 1.8.255: deactivate any other dark-mode module.

## Update

Atelier is updated like any other third-party FreeScout module:

- **Manage > Modules**: when a new release is published, an **Update** button appears under Atelier. One click, no download.
- **Manage > Settings > Atelier > Updates**: check for a new version and install it. A backup of the current version is made first, and you can roll back from the same screen.

The first installation is always manual (steps above); every later version can be installed from inside FreeScout.

## Settings

<p align="center"><img src="docs/screenshots/settings.png" width="70%" alt="Settings"></p>

## Privacy

Atelier makes two kinds of outgoing requests, both from your server, both optional, and never sends anything about your helpdesk, your customers or your messages:

- **Sender logos** (Settings > Atelier): the server asks a public logo service for the logo of a sender's website, keeps it 30 days, and sends only the domain name. Personal addresses (Gmail, Outlook...) are skipped.
- **Announcements** (on by default; untick *Announcements from Atelier* to stop): once a day the server downloads one small public file, [`news.json`](news.json), from this repository. Nothing is sent with the request apart from what any download involves (GitHub sees your server's address). The result is shown to **administrators only**, as a small card in the corner of the page: once per announcement and per administrator, at most one every few days, never on a conversation, never on a phone, always as plain text. A link in an announcement can only point to this project on GitHub or to a survey service (Tally, Framaforms, Google Forms, Typeform...), and the destination is always shown on the card. With the setting off, nothing is downloaded and nothing is shown. The module's own update check is separate and is done by FreeScout.

## Mobile

<p align="center"><img src="docs/screenshots/mobile.png" width="70%" alt="Mobile, light and dark"></p>

## Troubleshooting

- **The interface looks broken after an update**: clear the cache (`php artisan freescout:clear-cache`) and reload with a hard refresh.
- **Emergency switch**: create an empty file `storage/app/atelier.disabled`. Atelier then stops injecting anything and FreeScout looks stock again. Delete the file to turn it back on.
- **Uninstall**: deactivate the module in Manage > Modules, then delete `Modules/Atelier`.

## Development

The stylesheet is built from layers in `dev/src`:

```sh
python3 dev/recolor.py /path/to/freescout   # only after FreeScout changes its design
python3 dev/assemble.py                     # rebuilds Atelier/Public/css/atelier.css
```

Releases are built by GitHub Actions: pushing a tag such as `v1.5.1` (matching `version` in `Atelier/module.json`) publishes `Atelier.zip`, whose root folder is `Atelier/`, as required by FreeScout's module updater. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[AGPL-3.0](LICENSE), like FreeScout. Third-party material: see [NOTICE](NOTICE).

Atelier is an independent project and is not affiliated with or endorsed by FreeScout.
