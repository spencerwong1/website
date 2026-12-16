# PRD: Spencer Wong — Portfolio

**Live URL:** https://spencerwong1.github.io/website/

## Goal

Recruiters and hiring managers understand who I am and see my best project, Liftature, within 10 seconds and with zero clicks.

## Audience

Tech recruiters and engineering hiring managers filling AI, LLM and RAG roles in Sydney, at banks, insurers and tech companies.

## Concept

Chess-themed, but not a game. The theme lives in styling and metaphors: a player card, a static board, pieces as projects, and chess notation. It never gates content.

## Sections

1. **Top bar:** name, plus Resume, GitHub and LinkedIn links.
2. **Player card:** AI Systems Engineer, Fujitsu, UNSW CS/Commerce (FinTech), "rating 98.1" as an ATAR nod, and the tech stack presented as "openings".
3. **Static board:** decorative, with labelled pieces: ♕ Liftature, ♔ Fujitsu, ♘ Ez-mail, ♖ MsgHub.
4. **Project cards:** numbered.
5. **Footer:** easter egg "♟ Fancy a game?" linking to https://spencerwong1.github.io/.

## Content

### ♕ Liftature
RAG assistant. Live at https://liftature.streamlit.app

| Measure | Result |
|---|---|
| Retrieval | 93% top-5 on a 133-question eval |
| Reranker | 71% → 80% |
| Speed | 34% faster, 15.1s → 9.9s |
| Cost | ~US$0.002 per answer |
| Usage | 500+ questions, 400+ visits |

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

- **Colour:** cream and deep navy board colours, with one brass/gold accent
- **Type:** serif headings (Cormorant Garamond or Playfair, to be chosen in milestone 2) with Inter for body text
- **Feel:** generous white space and subtle micro-interactions

## Requirements

- **Responsive:** on mobile, the player card stacks above the projects and the board is hidden or condensed.
- **Accessible:** semantic HTML, visible keyboard focus, sufficient contrast, and support for `prefers-reduced-motion`.
- **Fast:** under 300KB in total, with Google Fonts as the only external dependency.
- **Shareable:** Open Graph tags. `og:image` and `og:url` need full absolute URLs, the one exception to the path rule below.
- **Paths:** relative for all CSS, JS, images and internal links, because the site is served from `/website/`.

## Non-goals

- No gameplay, 3D or "how to play" screens
- No frameworks
- No analytics trackers
- No changes to the old chess repo

## Success criteria

- Lighthouse scores of at least 95 for performance and accessibility
- Liftature visible above the fold on desktop
- Works on mobile

## Milestones

1. Scaffold and PRD (this step)
2. Design direction
3. Build
4. Content polish
5. Launch, then update resume and LinkedIn links
