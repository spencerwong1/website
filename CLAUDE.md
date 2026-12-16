# Spencer Wong — Portfolio

Chess-themed personal portfolio. Plain HTML, CSS and JS, with no framework and no build step. Read `PRD.md` before any design or feature work.

## Workflow: one chat, one worktree, one feature branch

### Start
Before the first file change in a new chat, create a worktree and feature branch from the latest `main`. Run this from the main checkout:

```sh
git fetch origin
git worktree add .claude/worktrees/<name> -b feature/<name> --no-track origin/main
```

Then switch into it with the `EnterWorktree` tool, using `path`. Use a short kebab-case `<name>` that describes the feature.

- Questions and planning that change no files don't need a worktree.
- If the chat is continuing an existing feature, reuse its worktree and branch.
- Never edit files in the main checkout. If it has uncommitted changes, tell the user and leave them alone.

### During
- Commit to the feature branch in small, clear steps.
- Run `npm run check` before calling anything done, and report failures honestly.
- Show the user the result and wait. A feature is accepted only when the user clearly says so.

### Once accepted
1. Push the feature branch and wait for GitHub Actions to pass.
2. From the main checkout, update `main`, merge with `git merge --no-ff feature/<name>`, and push. This deploys the live site.
3. Leave the worktree with `ExitWorktree` and `action: "keep"`.
4. Delete the worktree only: `git worktree remove .claude/worktrees/<name>`. If git refuses because of uncommitted files, ask the user. Don't use `--force`.

**Always keep the branch, locally and on GitHub.** Never run `git branch -d` or `-D`, or `git push --delete`. Never use `ExitWorktree` with `action: "remove"`, because it deletes the branch too.

## Commands

```sh
npm ci                            # install dev tools, once per worktree
npx playwright install chromium   # install the test browser, once per machine
npm start                         # http://localhost:8000/website/
npm run lint                      # HTML, CSS and JS
npm run test:ui                   # browser checks, desktop and mobile
npm run check                     # lint and browser checks
```

## Rules

- Use relative paths for CSS, JS, images and internal links (`styles.css`, never `/styles.css`). The site is served from `/website/`. The exception is `og:image` and `og:url`, which must be absolute.
- npm packages are for linting and testing only. The site itself ships no dependencies.
- Don't weaken or skip a check to make it pass. Fix the cause, or ask.
- Add or update browser checks when a feature adds behaviour.
- Never touch the old chess repo, `spencerwong1.github.io`.
- This repo is public, and every file on `main` is served on the live site. Don't commit secrets or private details.
