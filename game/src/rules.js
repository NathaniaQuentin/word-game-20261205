// The rules of Tailspin: what counts as a legal word, and what it scores.
// A legal word starts with the required pair, the last two letters of the
// word before it, is in the wordbook, and has not been played yet this run.
import { countStartingWith, isKnownWord, tailPair } from "./words.js";

export const MIN_WORD_LENGTH = 3;

// Why a word was refused, in the player's own language. Empty means legal.
export function refuseReason(word, requiredPair, used) {
  const clean = String(word).trim().toUpperCase();
  if (clean.length === 0) return "Type a word first.";
  if (clean.length < MIN_WORD_LENGTH) return "Too short — words need at least 3 letters.";
  if (!isKnownWord(clean)) return `"${clean}" is not in my wordbook — try another word.`;
  if (!clean.startsWith(requiredPair)) return `Must start with ${requiredPair} — the tail of the last word.`;
  if (used.has(clean)) return `"${clean}" is already in your chain — find a fresh one.`;
  return "";
}

export function isLegal(word, requiredPair, used) {
  return refuseReason(word, requiredPair, used) === "";
}

// How many words the pair opens. Few options means a rare catch.
export function optionsFor(pair) {
  return countStartingWith(pair);
}

export function rareBonusFor(pair) {
  const options = optionsFor(pair);
  if (options <= 2) return { bonus: 6, label: "RARE CATCH" };
  if (options <= 5) return { bonus: 3, label: "TIGHT PAIR" };
  return { bonus: 0, label: "" };
}

// Points for one accepted word. Letters pay, a streak pays more each time,
// and catching a word off a rare pair pays a bonus.
export function pointsFor(word, streakAfter, requiredPair) {
  const letters = String(word).trim().length;
  const base = letters * 2;
  const streakBonus = Math.max(0, streakAfter - 1) * 2;
  const rare = rareBonusFor(requiredPair);
  const total = base + streakBonus + rare.bonus;
  const parts = [`${letters * 2} letters`];
  if (streakBonus > 0) parts.push(`+${streakBonus} streak`);
  if (rare.bonus > 0) parts.push(`+${rare.bonus} ${rare.label.toLowerCase()}`);
  return { total, breakdown: parts.join(" · "), rareLabel: rare.label };
}

export { tailPair };
