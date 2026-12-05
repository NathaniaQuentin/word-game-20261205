// Tailspin boots here: the run, the clock, and the demo states the
// screenshots are taken from (?shot=start|play|end&seed=1).
import { newRun, submitWord, takeHint, timeOut, SECONDS_PER_WORD } from "./run.js";
import { render } from "./render.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

let run = null;
let timer = null;
let inputValue = "";

function startClock() {
  stopClock();
  timer = window.setInterval(() => {
    if (run === null || run.status !== "playing") return;
    run.secondsLeft = Math.max(0, run.secondsLeft - 0.1);
    const fill = document.querySelector(".timer-fill");
    const text = document.querySelector(".timer-text");
    const bar = document.querySelector(".timer");
    if (fill) fill.style.width = `${(run.secondsLeft / SECONDS_PER_WORD) * 100}%`;
    if (text) text.textContent = `${Math.ceil(run.secondsLeft)}s`;
    if (bar) bar.classList.toggle("low", run.secondsLeft <= 5);
    if (run.secondsLeft <= 0) {
      timeOut(run);
      inputValue = "";
      draw();
      if (run.status === "playing") startClock();
    }
  }, 100);
}

function stopClock() {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
}

function draw() {
  render(run, hooks, inputValue);
  if (run !== null && run.status === "playing") startClock();
}

const hooks = {
  onStart() {
    run = newRun();
    inputValue = "";
    draw();
  },
  onSubmit(word) {
    if (run === null) return;
    submitWord(run, word);
    inputValue = "";
    draw();
  },
  onHint() {
    if (run === null) return;
    const hint = takeHint(run);
    if (hint !== null) inputValue = hint;
    draw();
  },
  onAgain() {
    run = newRun();
    inputValue = "";
    draw();
  },
};

// Demo states: a fixed start word (DRAGON) and chains played through the
// real game logic, so the screenshots show genuine scores and states.
function demoRun(words) {
  const demo = newRun("DRAGON");
  for (const word of words) submitWord(demo, word);
  return demo;
}

if (shot === "play") {
  run = demoRun(["ONION", "ONSET", "ETERNAL", "ALPHA"]);
  run.secondsLeft = 14;
  inputValue = "HA";
  render(run, hooks, inputValue);
} else if (shot === "end") {
  run = demoRun(["ONION", "ONSET", "ETERNAL", "ALPHA", "HARBOR", "ORBIT", "ITEM", "EMBER", "ERROR", "ORANGE"]);
  render(run, hooks, "");
} else {
  // shot=start, or no shot at all: the title screen. The seed only matters
  // to the play/end demos, which always open on the fixed word DRAGON.
  render(null, hooks, "");
}
