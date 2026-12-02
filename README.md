# Elora Dev Toolset

A browser-based collection of small utilities for frontend and general development work. Open `index.html` in a modern browser; no build step or server is required.

## Tools

- Generate color palettes, copy individual colors, and export palettes as text, CSS variables, JSON, or SCSS.
- Create CSS gradients.
- Generate placeholder text.
- Format JSON.
- Save, filter, import, export, and preview code snippets.
- Test regular expressions and generate UUIDs.
- Switch between preset themes or customize colors.

## Local data and privacy

Saved snippets and theme preferences are stored in the current browser's `localStorage`. They do not sync between browsers or devices. Export snippets before clearing site data. Do not save credentials, private keys, or other secrets in snippets.

The page loads fonts and UI libraries from Google Fonts and cdnjs, so those assets require an internet connection. Most utilities run in the browser.

## Project files

- `index.html` — tool interface and controls.
- `style.css` — layout and themes.
- `script.js` — utility behavior and browser-local snippet storage.
