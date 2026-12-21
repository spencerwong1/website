# Spencer Wong — Portfolio

A chess-themed personal portfolio for a Graduate AI Systems Engineer; themed, not a game.

**Live:** https://spencerwong1.github.io/website/

## Tech stack

HTML, CSS and vanilla JavaScript, hosted on GitHub Pages. No framework, no build step. npm is used only for development checks.

## Local development

```sh
npm start
```

Then open http://localhost:8000/website/. This serves the repo at `/website/`, like GitHub Pages, so a root-relative path breaks locally too.

The live site is served from `/website/`, so use relative paths for all CSS, JS, images and internal links: `styles.css`, never `/styles.css`.

## Checks

```sh
npm ci
npx playwright install chromium
npm run check
```

This lints the HTML, CSS and JS, then tests the page in a real browser at four sizes (1440×900, 1280×720, Pixel 7 and 375×667): missing files, script errors, broken internal links, no page scrolling and accessibility. It also plays every project: the pawn moving up the board by arrow and keyboard, promotion after four moves, jumping back, notes writing onto the score sheet (and appearing at once with reduced motion), the sheet fitting without overflow, and routing with the Back button. GitHub Actions runs the same checks on every push to any branch.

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

All project data lives in one array, `projects`, at the top of `script.js`. Each project has a name, a piece, a one-line lead, a four-move story (Why, Problem, Build, Result) and an optional link and annotation. To update the resume, replace `assets/resume.pdf` and keep the filename.
