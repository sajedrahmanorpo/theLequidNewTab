<p align="center">
  <img src="assets/logo.svg" alt="LequidGlass logo" width="160">
</p>

<h1 align="center">LequidGlass</h1>

<p align="center">iOS-inspired Chrome new tab with Liquid Glass, animated backgrounds, and customizable widgets.</p>

<p align="center"><a href="https://liquidnewtab-mu.vercel.app/">Live preview</a></p>


<p align="center">
  English
</p>

<p align="center">
  <img alt="Chrome extension" src="https://img.shields.io/badge/Chrome-extension-20303c">
  <img alt="Liquid Glass" src="https://img.shields.io/badge/Liquid%20Glass-e4573d">
</p>

<p align="center">
  <a href="https://liquidnewtab-mu.vercel.app/">
    <img alt="Live preview" src="https://img.shields.io/badge/Live%20preview-e4573d?style=for-the-badge">
  </a>
  <a href="https://github.com/sajedrahmanorpo/theLequidNewTab/archive/refs/heads/main.zip">
    <img alt="Download ZIP" src="https://img.shields.io/badge/Download%20ZIP-20303c?style=for-the-badge">
  </a>
</p>

## What it does

Every new tab opens to a calm glass home screen instead of the default blank page:

- Big clock with date and a greeting in your name
- Glass search bar — search the web, or type a website and go straight there
- Shortcut dock you can add to, edit and remove from
- To-do and quick-note widgets
- Interactive animated background that reacts gently to your mouse
- Four background styles (Deep Sea, Mist, Dawn, Graphite) or your own wallpaper
- Light, dark and auto appearance, adjustable glass blur and tint
- 12/24-hour clock, choice of search engine, widgets on/off

Everything is saved in your browser. There is no account, no tracking, and the
extension asks for one permission only: `storage`.

## Install in Chrome

1. Download and unzip the extension. (Cloning this repo instead? Run
   `python3 assets/make-icons.py` first to generate the PNG icons.)
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder.
5. Open a new tab.

Works in Chrome and other Chromium browsers (Edge, Brave, Arc).

## Run the preview without installing

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Shortcuts

Press `/` anywhere to jump to search. `Esc` closes settings.

## Built with

Plain HTML, CSS and JavaScript. No framework, no build step.
Chrome Manifest V3.

## License

MIT — see [LICENSE](LICENSE).

Made by Sajed Rahman
