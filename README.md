# Spencer Wong — Portfolio

A chess-themed personal portfolio for an AI Systems Engineer; themed, not a game.

**Live:** https://spencerwong1.github.io/website/

## Tech stack

HTML, CSS and vanilla JavaScript, hosted on GitHub Pages. No framework, no build step.

## Local development

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. VS Code Live Server also works.

The live site is served from `/website/`, so use relative paths for all CSS, JS, images and internal links: `styles.css`, never `/styles.css`.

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
├── PRD.md              Product requirements
└── README.md
```

## Editing content

All project data will live in one array, `projects`, at the top of `script.js`. It is empty until the build milestone. To update the resume, replace `assets/resume.pdf` and keep the filename.
