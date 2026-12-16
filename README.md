# Spencer Wong — Portfolio

A chess-themed personal portfolio for an AI Systems Engineer; themed, not a game.

**Live:** https://spencerwong1.github.io/website/

## Tech stack

HTML, CSS and vanilla JavaScript, hosted on GitHub Pages. No framework, no build step. npm is used only for development checks.

## Local development

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. VS Code Live Server also works.

The live site is served from `/website/`, so use relative paths for all CSS, JS, images and internal links: `styles.css`, never `/styles.css`.

## Checks

```sh
npm ci
npx playwright install chromium
npm run check
```

This lints the HTML, CSS and JS, then tests the page in a real browser at desktop and mobile sizes: missing files, script errors, broken internal links, sideways scrolling and accessibility. GitHub Actions runs the same checks on every push to any branch.

## Deployment

Push to `main`. GitHub Pages publishes the repo root automatically.

## Project structure

```
website/
├── index.html          Page markup
├── styles.css          Styles
├── script.js           Project data and interactions
├── assets/
│   ├── images/         Screenshots and social preview image
│   ├── icons/          Favicon and interface icons
│   └── resume.pdf      Resume (placeholder)
├── tests/              Browser checks and local server
├── .github/workflows/  GitHub Actions
├── CLAUDE.md           Workflow and rules for Claude Code
├── PRD.md              Product requirements
└── README.md
```

## Editing content

All project data will live in one array, `projects`, at the top of `script.js`. It is empty until the build milestone. To update the resume, replace `assets/resume.pdf` and keep the filename.
