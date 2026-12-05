// The screen of Tailspin: start, play, and end, drawn into #screen.
// Every word tile shows its tail pair lit up — the two letters the next
// word has to pick up — so the chain reads like a relay baton being passed.
import { LIVES, MAX_HINTS, SECONDS_PER_WORD, WORDS_TO_WIN } from "./run.js";
import { tailPair } from "./words.js";

function wordTile(word, isCurrent) {
  const head = word.slice(0, -2);
  const tail = tailPair(word);
  return `<span class="tile${isCurrent ? " current" : ""}"><span class="head">${head}</span><span class="tail">${tail}</span></span>`;
}

function chainHtml(run) {
  return run.chain.map((w, i) => wordTile(w, i === run.chain.length - 1)).join(`<span class="link">→</span>`);
}

function hearts(lives) {
  let out = "";
  for (let i = 0; i < LIVES; i++) out += `<span class="heart${i < lives ? " on" : " off"}">♥</span>`;
  return out;
}

function bestScore() {
  try {
    return Number(window.localStorage.getItem("tailspin-best") ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const best = bestScore();
    if (score > best) window.localStorage.setItem("tailspin-best", String(score));
  } catch {
    // A sandboxed page may refuse storage; the game plays on regardless.
  }
}

function startScreen() {
  const best = bestScore();
  return `
  <section class="screen start">
    <p class="kicker">A WORD RELAY GAME</p>
    <h1>TAIL<span class="spin">SPIN</span></h1>
    <p class="tagline">Every word hands its <strong>last two letters</strong> to the next.<br>Keep the spin going.</p>
    <div class="demo-chain">${wordTile("DRAGON", false)}<span class="link">→</span>${wordTile("ONION", false)}<span class="link">→</span>${wordTile("ONSET", false)}<span class="link">→</span>${wordTile("ETERNAL", true)}</div>
    <ol class="howto">
      <li><strong>DRAGON</strong> ends in <strong>ON</strong>, so your word must start with <strong>ON</strong> — ONION, ONCE, ONLY…</li>
      <li>Score <strong>2 points per letter</strong>. Streaks pay extra. Words off a rare pair pay a bonus.</li>
      <li><strong>25 seconds</strong> per word, <strong>3 lives</strong>, <strong>10 words</strong> to finish the run. Hints cost 5 points.</li>
    </ol>
    ${best > 0 ? `<p class="best">Best score so far: <strong>${best}</strong></p>` : ""}
    <button id="start-btn" class="big-btn">Start a run</button>
  </section>`;
}

function playScreen(run, inputValue) {
  const added = run.chain.length - 1;
  const pct = Math.max(0, Math.min(100, (run.secondsLeft / SECONDS_PER_WORD) * 100));
  const lowTime = run.secondsLeft <= 5;
  return `
  <section class="screen play">
    <div class="hud">
      <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value">${run.score}</span></div>
      <div class="hud-item"><span class="hud-label">LIVES</span><span class="hud-value">${hearts(run.lives)}</span></div>
      <div class="hud-item"><span class="hud-label">WORDS</span><span class="hud-value">${added}/${WORDS_TO_WIN}</span></div>
      <div class="hud-item"><span class="hud-label">STREAK</span><span class="hud-value">×${run.streak}</span></div>
    </div>
    <div class="timer ${lowTime ? "low" : ""}"><div class="timer-fill" style="width:${pct}%"></div><span class="timer-text">${Math.ceil(run.secondsLeft)}s</span></div>
    <div class="chain">${chainHtml(run)}</div>
    <p class="required-label">YOUR WORD MUST START WITH</p>
    <p class="required">${run.required}</p>
    <form id="word-form" autocomplete="off">
      <input id="word-input" type="text" value="${inputValue ?? ""}" maxlength="12" placeholder="Type a word starting with ${run.required}…" autofocus />
      <button type="submit" class="big-btn">Play it</button>
    </form>
    <button id="hint-btn" class="hint-btn">Hint (−5 pts, ${MAX_HINTS - run.hintsUsed} left)</button>
    <p class="feedback ${run.feedbackKind}">${run.feedback}</p>
  </section>`;
}

function endScreen(run) {
  const won = run.status === "won";
  saveBest(run.score);
  return `
  <section class="screen end">
    <p class="kicker">${won ? "RUN COMPLETE" : "OUT OF LIVES"}</p>
    <h1>${won ? "You spun it all the way!" : "The tail stopped spinning."}</h1>
    <p class="final-score">Final score <strong>${run.score}</strong></p>
    <p class="end-facts">Best word: <strong>${run.bestWord}</strong> · Words played: <strong>${run.chain.length - 1}</strong> · Best score: <strong>${Math.max(bestScore(), run.score)}</strong></p>
    <div class="chain recap">${chainHtml(run)}</div>
    <button id="again-btn" class="big-btn">Play again</button>
  </section>`;
}

// Draw the screen that matches the run. `hooks` carries the buttons' actions.
export function render(run, hooks, inputValue) {
  const screen = document.querySelector("#screen");
  if (run === null) {
    screen.innerHTML = startScreen();
    document.querySelector("#start-btn").addEventListener("click", hooks.onStart);
    return;
  }
  if (run.status === "playing") {
    screen.innerHTML = playScreen(run, inputValue);
    const form = document.querySelector("#word-form");
    const input = document.querySelector("#word-input");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hooks.onSubmit(input.value);
    });
    document.querySelector("#hint-btn").addEventListener("click", hooks.onHint);
    input.focus();
    return;
  }
  screen.innerHTML = endScreen(run);
  document.querySelector("#again-btn").addEventListener("click", hooks.onAgain);
}
