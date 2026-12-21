# PRD: Spencer Wong — Portfolio

**Live URL:** https://spencerwong1.github.io/website/

## Goal

Recruiters and hiring managers see who I am and what I've built within 10 seconds, on one screen. They leave thinking: "Spencer builds AI systems that work, and he's fun to work with."

## Audience

Tech recruiters and engineering hiring managers filling AI, LLM and RAG roles in Sydney, at banks, insurers and tech companies.

## Concept

**The page is a chessboard. My projects sit on its squares. Pick one and a pawn tells its story, one move at a time, until it promotes.**

It's chess-themed, but not a game. There are no rules to learn: you tap a project, then tap an arrow to move the pawn.

## Principles

1. **Simple.** Less going on is better. Every element must earn its place.
2. **One screen.** No page scrolling on desktop or phone.
3. **The theme lives in the details:** the board, the notation, the promotion and the score sheet. It doesn't come from extra features.

## Home screen

- **Header:** my name, then Resume, GitHub and LinkedIn, each with a small piece icon (bishop, knight, rook).
- **Backdrop:** a faint cream chessboard, 8 squares wide and 5 ranks tall, that exactly fills the screen below the header. On phones it's about 3½ squares wide, centred. Everything sits on its squares.
- **Player card** (left four files): portrait, "AI Systems Engineer at Fujitsu, Sydney", then Now, Studied and Favourite opening (Danish Gambit).
- **Projects:** a 3×2 block, one project per square. Each shows its piece, its name and its promotion (e.g. "e8=Q").

| Piece | Projects | Why |
|---|---|---|
| Queen | Liftature | The strongest piece, for my best project |
| Rook | Folio, CryptoKraker | The money projects |
| Bishop | Dropfinder, Ez-mail | Everyday-life apps |
| Knight | Chess | My old chessboard portfolio |

## Project view

- **The pawn's file:** the backdrop's first column becomes the e-file, labelled 8–4 and "e". The pawn waits on e4.
- **Moving:** a gently bouncing arrow sits on the square above the pawn. Tapping it, or pressing ↑, slides the pawn up one square. ↓ steps back. Clicking a square the pawn has passed jumps back to that move. Esc returns to the board.
- **Promotion:** on e8 the pawn becomes the project's piece, shown faintly on e8 from the start.
- **Score sheet:** the story panel is a printed chess score sheet covering the rest of the board.
  - Handwritten fields: Event (project name), White (Spencer Wong), Opening (the one-line summary) and Result, which shows 1–0 once the pawn promotes.
  - Section says what the project is (e.g. "RAG LLM assistant"), and shows on phones too.
  - A No. / Move / Notes grid. Rows start blank. Each move is handwritten in (e5, e6, e7, e8=Q), then its note writes itself out under a printed label.
  - Every story has four moves: **Why, Problem, Build, Result**. The best results carry an annotation: "!!" for brilliant, "!" for great.
- **End of the story:** "Pick another project" and the project's link.
- **Shareable:** each project has its own link (e.g. `#liftature`), and the browser Back button works.

## Content

All project content lives in the `projects` array at the top of `script.js`.

| Project | Link |
|---|---|
| Liftature | https://liftature.streamlit.app |
| Folio | https://spencerwong1.github.io/folio/ |
| Dropfinder | https://spencerwong1.github.io/dropfinder/ |
| Ez-mail | https://spencerwong1.github.io/ezmail/ |
| CryptoKraker | none yet |
| Chess | https://spencerwong1.github.io/ |

Links: GitHub https://github.com/spencerwong1, LinkedIn https://linkedin.com/in/spencerwongg, Resume `assets/resume.pdf`.

## Visual direction

- **Colours:** cream paper `#fbf6ea`, navy `#14233f`, brass `#d2a64c`, and a blue "pen" colour `#1f3f9a` for handwriting.
- **Type:** Cormorant Garamond for headings, Inter for body text, Caveat for handwriting. All come from Google Fonts.
- **Pieces:** one matching set of classic silhouettes, drawn as inline SVG.

## Requirements

- **Accessible:**
  - The project squares are links and the arrow is a real button with a label.
  - Moves are announced to screen readers.
  - Focus moves sensibly between views.
  - Contrast meets WCAG 2.2 AA.
  - `prefers-reduced-motion` turns off the bounce, the slide and the writing.
- **Fits:** no page scroll at 1440×900, 1280×720, Pixel 7 or 375×667. The story panel fits without scrolling at those sizes too.
- **Paths:** relative for all CSS, JS, images and internal links, because the site is served from `/website/`. The exceptions are `og:image` and `og:url`, which must be absolute.
- **Plain:** HTML, CSS and JS with no framework and no build step. Google Fonts is the only external dependency.

## Non-goals

- No gameplay, legal moves or "how to play" screens
- No frameworks or analytics trackers
- No changes to the old chess repo, `spencerwong1.github.io`

## Open items

- A real resume PDF. `assets/resume.pdf` is a placeholder.
- A link for CryptoKraker, if there is one.

## Design history

Mockups 2–16 are on the `feature/mockups` branch in `mockups/`. Mockup 16 is the design this PRD describes.
