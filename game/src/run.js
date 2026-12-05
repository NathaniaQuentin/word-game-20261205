// One run of Tailspin: the chain, the score, the lives, the clock.
// A run starts with one word on the table. Each word the player adds must
// start with the last two letters of the word before it. Ten added words
// complete the run; three lost lives end it.
import { randomStartWord, randomWordStartingWith, tailPair, wordsStartingWith } from "./words.js";
import { isLegal, pointsFor, refuseReason } from "./rules.js";

export const WORDS_TO_WIN = 10;
export const LIVES = 3;
export const SECONDS_PER_WORD = 25;
export const HINT_COST = 5;
export const MAX_HINTS = 3;

export function newRun(startWord) {
  const first = startWord ?? randomStartWord();
  return {
    chain: [first],
    used: new Set([first]),
    score: 0,
    lives: LIVES,
    streak: 0,
    hintsUsed: 0,
    required: tailPair(first),
    secondsLeft: SECONDS_PER_WORD,
    status: "playing", // playing | won | lost
    feedback: `Your first word must start with ${tailPair(first)}.`,
    feedbackKind: "info",
    bestWord: first,
    spun: false,
  };
}

function unusedOptions(run) {
  return wordsStartingWith(run.required).filter((w) => !run.used.has(w));
}

// The tail spun dry: no fresh word starts with the required pair, so the
// game deals a fresh start word instead of stranding the player.
function spinToFreshWord(run) {
  const fresh = randomStartWord();
  run.chain.push(fresh);
  run.used.add(fresh);
  run.required = tailPair(fresh);
  run.secondsLeft = SECONDS_PER_WORD;
  run.spun = true;
  run.feedback = `Dead end — the tail spun to a fresh word: ${fresh}. Now find one starting with ${run.required}.`;
  run.feedbackKind = "spin";
}

export function submitWord(run, rawWord) {
  if (run.status !== "playing") return run;
  const word = String(rawWord).trim().toUpperCase();
  const refusal = refuseReason(word, run.required, run.used);
  if (refusal !== "") {
    run.streak = 0;
    run.feedback = refusal;
    run.feedbackKind = "error";
    return run;
  }
  const streakAfter = run.streak + 1;
  const scored = pointsFor(word, streakAfter, run.required);
  run.streak = streakAfter;
  run.score += scored.total;
  run.chain.push(word);
  run.used.add(word);
  if (word.length > run.bestWord.length) run.bestWord = word;
  run.secondsLeft = SECONDS_PER_WORD;
  const added = run.chain.length - 1;
  if (added >= WORDS_TO_WIN) {
    run.status = "won";
    run.feedback = `${word} +${scored.total} — run complete!`;
    run.feedbackKind = "win";
    return run;
  }
  run.required = tailPair(word);
  if (unusedOptions(run).length === 0) {
    spinToFreshWord(run);
    return run;
  }
  run.feedback = `${word} +${scored.total} (${scored.breakdown})`;
  run.feedbackKind = "good";
  return run;
}

// The clock ran out on this word: lose a life and a fresh clock.
export function timeOut(run) {
  if (run.status !== "playing") return run;
  run.lives -= 1;
  run.streak = 0;
  if (run.lives <= 0) {
    run.status = "lost";
    run.feedback = "Out of time — and out of lives.";
    run.feedbackKind = "lose";
    return run;
  }
  run.secondsLeft = SECONDS_PER_WORD;
  run.feedback = `Time! A life is gone — ${run.lives} left. Still need a word starting with ${run.required}.`;
  run.feedbackKind = "error";
  return run;
}

// A hint fills the input with a legal word. It costs points and is limited.
export function takeHint(run) {
  if (run.status !== "playing") return null;
  if (run.hintsUsed >= MAX_HINTS) {
    run.feedback = "No hints left — the wordbook is keeping its secrets.";
    run.feedbackKind = "error";
    return null;
  }
  const word = randomWordStartingWith(run.required, [...run.used]);
  if (word === null) {
    run.feedback = "No hint to give — spin the tail yourself.";
    run.feedbackKind = "error";
    return null;
  }
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - HINT_COST);
  run.feedback = `Hint: ${word} — that cost ${HINT_COST} points.`;
  run.feedbackKind = "hint";
  return word;
}

export function isLegalWord(run, word) {
  return isLegal(word, run.required, run.used);
}
