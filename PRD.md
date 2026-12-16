# PRD: Spencer Wong — Portfolio

**Live URL:** https://spencerwong1.github.io/website/

## Goal

Recruiters and hiring managers understand who I am and see my best project, Liftature, within 10 seconds and with zero clicks. They leave thinking: "Spencer builds AI systems that work, and measures them."

## Audience

Tech recruiters and engineering hiring managers filling AI, LLM and RAG roles in Sydney, at banks, insurers and tech companies.

## Concept

**The whole page is a chessboard. My player card sits on it, and each piece is a piece of my work. Tap a piece and the card shows its story.**

It is chess-themed, but not a game: pieces are buttons, and there are no rules to know.

### Inspiration

[hayeselnut.github.io](https://hayeselnut.github.io/) does this with a Pokémon theme.

| What works there | How we use it |
|---|---|
| One theme, fully committed to | The board is the page itself, not a decoration on it |
| A profile card is the home screen | A player card with portrait, key facts and skills |
| Tapping an icon swaps the card in place | Tapping a chess piece does the same |
| Everything is on one screen | The same on desktop |

We do not copy its pixel art, fonts, colours, layout details or typewriter text. We also improve on three things: every piece has a visible name, the best project is promoted on the home screen, and everything works by keyboard.

## Principles

1. **One idea.** If an element isn't the board, the card or a piece, it needs a strong reason to exist.
2. **Plain words.** The theme is visual. Labels say "Skills" and "Projects", not chess terms.
3. **Proof first.** Show results before explanation.

## The screen

Desktop: card on the left (about 60%), pieces on the right, thin top bar, all without scrolling at 1440×900.

### 1. Top bar
My name (returns to the player card), plus Resume, GitHub and LinkedIn.

### 2. Player card (default view)
- Portrait
- **Name:** Spencer Wong
- **Role:** AI Systems Engineer, Fujitsu
- **Education:** UNSW, Computer Science / Commerce (FinTech)
- **Based in:** Sydney
- **Skills:** a short row of plain labels
- **Featured strip:** "♕ Liftature: RAG assistant, 93% top-5 retrieval, 500+ questions". Tapping it opens Liftature.

The strip is what meets the zero-click goal, so it must be visible on load.

### 3. Pieces
Four pieces on board squares, each with its name underneath. Liftature is the most prominent.

| Piece | Opens | Why this piece |
|---|---|---|
| ♕ Queen | Liftature | The strongest piece |
| ♔ King | Fujitsu | The most important: my current role |
| ♘ Knight | Ez-mail | Small and nimble |
| ♖ Rook | MsgHub | Solid, straight lines of communication |

### 4. Detail card
Replaces the player card in the same frame: title, one-line summary, up to three headline results, a short description, tech labels, a link where there is one, and a close button.

### 5. Footer
"♟ Fancy a game?" linking to https://spencerwong1.github.io/.

## Interaction

- **Hover or focus:** the piece lifts slightly.
- **Tap:** its square turns brass and the card changes in under 250ms.
- **Tap again, close, Escape, or my name:** back to the player card.
- **Shareable views:** each piece has its own link (e.g. `#liftature`), and the browser Back button works.
- **Nothing else moves.** No intro animation, sound or typewriter text.

## Mobile

The player card comes first, with the four pieces in a row fixed to the bottom of the screen, so they are always in thumb reach. Tapping one swaps the card and returns to its top. Longer cards scroll.

## Content

### ♕ Liftature
RAG assistant. Live at https://liftature.streamlit.app

- **Headline results:** 93% top-5 retrieval on a 133-question eval; 34% faster (15.1s → 9.9s); 500+ questions from 400+ visits
- **Supporting detail:** reranker improved results from 71% to 80%; about US$0.002 per answer

### ♔ Fujitsu, AI Systems Engineer
- Enterprise GenAI platform for a mining client, with 40+ PRs
- Research agent built with pydantic-ai and Azure AI Foundry
- Multilingual RAG and Azure Content Safety
- Earlier work: SQL injection remediation

### ♘ Ez-mail
https://spencerwong1.github.io/ezmail/

### ♖ MsgHub
Built with Python sockets.

### Links
- GitHub: https://github.com/spencerwong1
- LinkedIn: https://linkedin.com/in/spencerwongg
- Email: to be added

## Visual direction

- **Board:** large, low-contrast cream squares across the whole page, so text and pieces stand out
- **Card:** deep navy with cream text and a fine border, like a tournament player card
- **Accent:** brass, only for the selected square, links and key numbers
- **Pieces:** one matching set of classic silhouettes, drawn as SVG
- **Type:** serif headings (Cormorant Garamond or Playfair, chosen in milestone 2) with Inter for body text

## Requirements

- **Accessible:** pieces are real buttons with text labels, focus moves sensibly when the card changes, contrast meets WCAG AA, and `prefers-reduced-motion` is respected.
- **Fast:** under 300KB in total including the portrait, with Google Fonts as the only external dependency.
- **Shareable:** Open Graph tags. `og:image` and `og:url` need absolute URLs, the one exception to the path rule below.
- **Paths:** relative for all CSS, JS, images and internal links, because the site is served from `/website/`.
- **Maintainable:** plain HTML, CSS and JS. All piece content lives in one array at the top of `script.js`.

## Non-goals

- No gameplay, legal moves, 3D or "how to play" screens
- No chess rating, and no skills renamed as "openings"
- No frameworks or analytics trackers
- No changes to the old chess repo

## Success criteria

- Someone new to the site can say what I do and name Liftature after 10 seconds
- They tap a piece without being told to
- Liftature's featured strip is visible on load, on desktop and mobile
- Lighthouse scores of at least 95 for performance and accessibility

## Open questions

1. Portrait: photo or illustration?
2. Which 6–8 skills make the card?
3. What is the one-line story for Ez-mail and for MsgHub?

## Milestones

1. Scaffold and PRD (done)
2. Design direction: one mockup of the player card and the Liftature card, desktop and mobile
3. Build
4. Content polish
5. Launch, then update resume and LinkedIn links
