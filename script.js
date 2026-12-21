/*
  Spencer Wong — Portfolio script. See PRD.md for the design.

  To add or change a project, edit the array below. Each story has four
  moves: Why, Problem, Build and Result. Each project also has a section: what
  it is, written in the score sheet's Section field. Optional fields:
    mark  "!" (great move) or "!!" (brilliant move), shown after the last move
    link  [link text, URL]
*/

const projects = [
  {
    id: "liftature",
    name: "Liftature",
    piece: "queen",
    letter: "Q",
    lead: "Gym advice from real research, with a link to every paper.",
    section: "RAG LLM assistant",
    story: [
      "I’m a pretty big perfectionist. I try to optimise everything, including the gym.",
      "On GymTok, one creator says protein timing is everything and the next says it doesn’t matter. Nobody links a source.",
      "Lift + literature. It answers from published research, links every claim to the actual paper and tailors the findings to you.",
      "It finds the right research in its top 5 for 93% of 133 test questions.",
    ],
    mark: "!!",
    link: ["Try Liftature", "https://liftature.streamlit.app"],
  },
  {
    id: "folio",
    name: "Folio",
    piece: "rook",
    letter: "R",
    lead: "Every asset, every currency, one number.",
    section: "iOS app",
    story: [
      "I love watching my investments grow.",
      "But they were spread across stocks, ETFs, crypto and cash in different currencies, with no single place to see one number.",
      "I took it into my own hands and designed Folio from the ground up, to convert every holding into one currency.",
      "It’s coming to iPhone. The landing page is live, so come and join the waitlist.",
    ],
    link: ["Visit Folio", "https://spencerwong1.github.io/folio/"],
  },
  {
    id: "dropfinder",
    name: "Dropfinder",
    piece: "bishop",
    letter: "B",
    lead: "Skip straight to the beat drop.",
    section: "Web app · Spotify API",
    story: [
      "I was always trying to time my workout sets to the beat drop of a song.",
      "That meant skipping ahead to find it. Who has time to listen to a whole song?",
      "My first ever project. After some thorough Spotify API research, Dropfinder came to life.",
      "It’s live, and it’s what got me building things I’d actually use.",
    ],
    link: ["Open Dropfinder", "https://spencerwong1.github.io/dropfinder/"],
  },
  {
    id: "ezmail",
    name: "Ez-mail",
    piece: "bishop",
    letter: "B",
    lead: "An app that makes emails simpler for my parents.",
    section: "Web app · OpenAI API",
    story: [
      "I’m a first-gen Australian, and English isn’t my parents’ first language.",
      "I kept getting asked to write emails and make phone calls for all sorts of tasks.",
      "An app that uses the OpenAI API to simplify emails. Highlight any part and it rewrites only that bit.",
      "Made this for you, Mum.",
    ],
    mark: "!",
    link: ["Open Ez-mail", "https://spencerwong1.github.io/ezmail/"],
  },
  {
    id: "cryptokraker",
    name: "CryptoKraker",
    piece: "rook",
    letter: "R",
    lead: "Crypto trading, automated with the Kraken API.",
    section: "Python trading bot",
    story: [
      "They say the best way to make money is with money.",
      "I took that as a challenge to combine my computer science and finance background.",
      "Using the Kraken API and Python, CryptoKraker was born.",
      "I’m yet to actually make money, but it’s a reminder that anything is possible with code.",
    ],
  },
  {
    id: "chess",
    name: "Chess",
    piece: "knight",
    letter: "N",
    lead: "My old portfolio: a chessboard you play to explore.",
    section: "Interactive web portfolio",
    story: [
      "I wanted a website that showed off my portfolio and my personality.",
      "A plain page wouldn’t do it. Why not make it interactive, engaging and fun?",
      "A playable chessboard built with Vite, TypeScript and React. Capture a piece to find out more.",
      "It’s live, so come and play a game.",
    ],
    link: ["Play it", "https://spencerwong1.github.io/"],
  },
];

const steps = ["Why", "Problem", "Build", "Result"];
const marks = { "!": "Great move", "!!": "Brilliant move" };
const LAST = steps.length - 1;
const SLIDE_MS = 600; // matches the pawn's transition in styles.css
const WRITE_MS = 550; // the note starts once its move is written in
const LETTER_MS = 16;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const $ = (id) => document.getElementById(id);
// Escape data before it goes into an HTML attribute.
const attr = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const icon = (piece, className) =>
  `<svg class="${attr(className)}" aria-hidden="true"><use href="#${attr(piece)}"/></svg>`;

let current = null; // the open project
let step = -1; // the move reached: -1 means the pawn is waiting on e4
let written = 0; // moves already written on this sheet
let note = null; // the note being written out now
let arrowTimer = 0;

$("projects").innerHTML = projects
  .map(
    (p) => `<li><a class="tile" href="#${attr(p.id)}" title="${attr(p.lead)}">${icon(p.piece, "tile-icon")}` +
      `<b>${p.name}</b><i aria-hidden="true">e8=${p.letter}</i></a></li>`,
  )
  .join("");

// The e-file: the squares the pawn passes, the faint promotion piece on e8,
// the arrow, the pawn itself and the coordinates.
$("file").innerHTML =
  steps.map((_, k) => `<div class="square" data-step="${k}" style="--r:${k + 1}"></div>`).join("") +
  `<div class="ghost" aria-hidden="true"><svg><use id="ghost-piece"/></svg></div>` +
  `<button class="arrow" id="arrow" type="button" style="--r:1">` +
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 11h5v10h6V11h5z"/></svg></button>` +
  `<div class="pawn" aria-hidden="true" style="--r:0">${icon("pawn", "pawn-icon")}` +
  `<svg class="promoted"><use id="promoted-piece"/></svg></div>` +
  [8, 7, 6, 5, 4]
    .map((rank, i) => `<span class="coord" aria-hidden="true" style="top:calc(${i} * var(--q) + 7px)">${rank}</span>`)
    .join("") +
  `<span class="coord letter" aria-hidden="true">e</span>`;

const squares = [...document.querySelectorAll(".square")];
const pawn = document.querySelector(".pawn");
const arrow = $("arrow");

function paint() {
  const end = step === LAST;
  pawn.style.setProperty("--r", step + 1);
  pawn.classList.toggle("up", end);
  document.querySelector(".ghost").classList.toggle("gone", end);
  squares.forEach((square, k) => {
    square.classList.toggle("passed", k < step);
    square.classList.toggle("here", k === step);
  });
  if (!current) return;

  $("result").textContent = end ? "1–0" : "";
  [...$("moves").children].forEach((row, k) => {
    row.classList.toggle("later", k > step);
    row.classList.toggle("now", k === step);
  });
  arrow.hidden = end;
  arrow.style.setProperty("--r", step + 2);
  if (!end) arrow.setAttribute("aria-label", `Move to e${step + 6}: ${steps[step + 1]}`);
  $("again").hidden = !end;
  $("project-link").hidden = !end || !current.link;
}

// After paint() has updated what is hidden, move focus so it never drops to <body>:
// onto "Pick another project" when the story ends, and back onto the arrow when it leaves the end.
function keepFocus(focused, wasEnd) {
  const lost = !focused || focused === document.body;
  if (step === LAST && !wasEnd && (focused === arrow || lost)) $("again").focus();
  else if (step < LAST && wasEnd && (lost || focused === $("again") || focused === $("project-link"))) {
    arrow.focus();
  }
}

function finishNote() {
  if (!note) return;
  cancelAnimationFrame(note.frame);
  note.el.textContent = note.text;
  note.row.classList.remove("writing");
  note = null;
}

// Write a note out letter by letter. The unwritten rest stays in place but
// hidden, so the sheet keeps its size while the note appears.
function writeNote(row) {
  finishNote();
  row.classList.add("fresh");
  if (reducedMotion.matches) return;
  const el = row.querySelector(".text");
  const text = el.textContent;
  const shown = document.createElement("span");
  const rest = document.createElement("span");
  rest.className = "unwritten";
  rest.textContent = text;
  el.replaceChildren(shown, rest);
  row.classList.add("writing");
  const start = performance.now() + WRITE_MS;
  note = { el, text, row, frame: 0 };
  const tick = (now) => {
    const i = Math.max(0, Math.min(text.length, Math.floor((now - start) / LETTER_MS)));
    shown.textContent = text.slice(0, i);
    rest.textContent = text.slice(i);
    if (i < text.length) note.frame = requestAnimationFrame(tick);
    else finishNote();
  };
  note.frame = requestAnimationFrame(tick);
}

function move(k) {
  const isNew = k >= written;
  const focused = document.activeElement;
  const wasEnd = step === LAST;
  step = k;
  // Hide the arrow before it jumps to the next square, and bring it back once the pawn lands.
  // With reduced motion the pawn doesn't slide, so the arrow stays.
  clearTimeout(arrowTimer);
  if (reducedMotion.matches) {
    arrow.classList.remove("moving");
  } else {
    arrow.classList.add("moving");
    arrowTimer = setTimeout(() => arrow.classList.remove("moving"), SLIDE_MS);
  }
  paint();
  keepFocus(focused, wasEnd);
  if (k < 0) {
    $("announce").textContent = "Back to e4";
    return;
  }
  const row = $("moves").children[k];
  if (isNew) {
    written = k + 1;
    writeNote(row);
  }
  $("announce").textContent = `${steps[k]}: ${row.querySelector(".text").textContent}`;
}

function sheetRow(text, k, p) {
  const last = k === LAST;
  const mark = last && p.mark
    ? `<span class="annotation" role="img" aria-label="${marks[p.mark]}" title="${marks[p.mark]}">${p.mark}</span>`
    : "";
  return `<tr class="later"><th scope="row">${k + 1}</th>` +
    `<td class="move"><span class="hand">e${k + 5}${last ? "=" + p.letter : ""}${mark}</span></td>` +
    `<td class="note"><span><small>${steps[k]}</small> <span class="text">${text}</span></span></td></tr>`;
}

function route(moveFocus) {
  const previous = current;
  current = projects.find((p) => `#${p.id}` === location.hash) || null;
  step = -1;
  written = 0;
  finishNote();
  $("home").hidden = !!current;
  $("game").hidden = !current;

  if (current) {
    const p = current;
    $("event").textContent = p.name;
    $("section").textContent = p.section;
    $("opening").textContent = p.lead;
    $("ghost-piece").setAttribute("href", `#${p.piece}`);
    $("promoted-piece").setAttribute("href", `#${p.piece}`);
    if (p.link) [$("project-link").textContent, $("project-link").href] = p.link;
    $("moves").innerHTML = p.story.map((text, k) => sheetRow(text, k, p)).join("");
    $("announce").textContent = "";
  }
  paint();

  if (moveFocus) {
    const tile = previous && document.querySelector(`.tile[href="#${previous.id}"]`);
    (current ? $("event") : tile || $("home-link")).focus({ preventScroll: true });
  }
}

arrow.addEventListener("click", () => {
  if (current && step < LAST) move(step + 1);
});

// Clicking a square the pawn has passed jumps back to that move.
$("file").addEventListener("click", (event) => {
  const square = event.target.closest(".square");
  if (current && square && Number(square.dataset.step) < step) move(Number(square.dataset.step));
});

$("again").addEventListener("click", () => {
  location.hash = "";
});

addEventListener("keydown", (event) => {
  if (!current || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowUp" && step < LAST) {
    event.preventDefault();
    move(step + 1);
  } else if (event.key === "ArrowDown" && step > -1) {
    event.preventDefault();
    move(step - 1);
  } else if (event.key === "Escape") {
    location.hash = "";
  }
});

addEventListener("hashchange", () => route(true));
route(false);
