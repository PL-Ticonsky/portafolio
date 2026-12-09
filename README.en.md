# Ticonsky Portfolio

[Español](README.md) · **English** · [简体中文](README.zh-Hans.md)

The personal portfolio of Josué Urrego López (Ticonsky), a software developer and data scientist in Bogotá. Browse the [live portfolio](https://www.ticonsky.dev/?lang=en) using the Friendly project catalog or the simulated CLI. The frontend is built with plain HTML, CSS, and JavaScript.

## Run locally

With Python 3 installed, run the development server from the repository root:

```sh
python3 scripts/dev-server.py
```

Open [localhost:5173](http://127.0.0.1:5173/). `npm run dev` starts the same server. Use the HTTP address so the browser can load JavaScript modules.

## Explore the portfolio

- In **Friendly**, search by project, description, or technology. Select a card to see the case study, screenshots, and a link to the repository and its README.
- In **CLI**, use `ls`, `tree`, `cd`, `pwd`, `help`, `clear`, `run`, and `game`. Try `cd ~/ticonsky/portafolio/pulso`, then use `run` to open its case study. Tab accepts a suggestion and ↑ / ↓ browse command history.
- Use the header language selector for Spanish, English, or Simplified Chinese. The browser remembers the selection, and links with `?lang=en` or `?lang=zh-Hans` open the selected language. Add the query before a route, for example `/?lang=en#mode=friendly&project=pulso`.

## Structure and maintenance

- `src/projects/github-projects.js` lists the public repositories. `src/projects/project-cases.js` defines the detailed cases shared by Friendly and CLI.
- `src/profile/profile.js` holds the profile and certificates. `src/projects/projects.js` resolves virtual terminal paths.
- `src/i18n/i18n.js` resolves the language and exposes the translation helper. `src/i18n/translations.js` contains English and Simplified Chinese translations for the Spanish source text.
- The fonts are bundled under `assets/fonts/`. See [licenses](licenses/) for the font and palette notices. The [verification guide](docs/VALIDATION.md) covers interactive and responsive checks.

## Validate changes

With Node.js installed, run these checks from the repository root:

```sh
npm run check
npm test
```
