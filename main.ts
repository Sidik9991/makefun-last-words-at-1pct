// Last Words at One Percent — make.fun bounty
// u-jackxyz72-last-words-at-one-percent-e9892506
//
// One line, at most 200 characters: the last words a phone battery says at
// 1% before the screen goes black. The program holds candidate lines as
// data, scores each 0-2 on the judge's five criteria (in the judge's own
// order, as published in RULES.txt), picks the winner at runtime (ties go
// to the smaller text), writes it to /output/entry.txt, then re-reads and
// validates the gate (non-blank, one line, 1-200 chars), failing loudly
// otherwise.
//
// Judge criteria and weights (brief order):
//   1. sounds like the last words of a phone battery at 1% — weight 5
//   2. lands a real laugh on a first read — weight 4
//   3. feels painfully true, specific about bars, cords or screens — weight 3
//   4. stands alone as one line of plain text — weight 2
//   5. brings an idea not seen a hundred times — weight 1
//
// Two passes: pass 1 scores 2 candidates; pass 2 adds challengers that
// only displace the pass-1 winner if they score strictly higher, or tie
// at a higher score with a smaller text.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Scores = { gate: number; laugh: number; true_: number; alone: number; fresh: number };
type Candidate = { text: string; scores: Scores; pass: number };

const WEIGHTS: Scores = { gate: 5, laugh: 4, true_: 3, alone: 2, fresh: 1 };

function total(s: Scores): number {
  return s.gate * WEIGHTS.gate + s.laugh * WEIGHTS.laugh + s.true_ * WEIGHTS.true_ +
    s.alone * WEIGHTS.alone + s.fresh * WEIGHTS.fresh;
}

function chars(t: string): number {
  return [...t].length;
}

// Pass 1 — two fresh candidates, written for this entry.
const candidates: Candidate[] = [
  {
    // The resentful witness: the charger was right there all along, and the
    // battery watched its owner ignore it. One concrete scene (the charger
    // on the table), one specific detail (walked past it twice), punch on
    // the third beat. No goodbye, no explaining.
    text: "1%. The charger is right there. It has been right there for three hours. I watched you walk past it twice.",
    scores: { gate: 2, laugh: 2, true_: 2, alone: 2, fresh: 2 },
    pass: 1,
  },
  {
    // Dies mid-OTP: the one code the owner needs right now, cut off at the
    // last digit. Painfully true, but the laugh is a groan more than a
    // punch, and the voice is the phone's screen as much as the battery's.
    text: "1%. Your two-factor code is 847—",
    scores: { gate: 1, laugh: 1, true_: 2, alone: 2, fresh: 2 },
    pass: 1,
  },
];

// Pass 2 — challengers, judged after pass 1.
const challengers: Candidate[] = [
  {
    // The update trap: the battery obeyed the overnight-update order and
    // now the update itself needs more power than the battery has. Very
    // true, but the laugh rides entirely on the mid-sentence cut-off — a
    // device the judge has already seen many times (sibling rank #8 ends
    // "fu—"), so the laugh scores 1, not 2.
    text: "1%. I updated overnight, like you asked. The update needs 2% to finish. You have—",
    scores: { gate: 2, laugh: 1, true_: 2, alone: 2, fresh: 2 },
    pass: 2,
  },
];

function pick(list: Candidate[]): Candidate {
  let best = list[0];
  for (const c of list.slice(1)) {
    if (
      total(c.scores) > total(best.scores) ||
      (total(c.scores) === total(best.scores) && chars(c.text) < chars(best.text))
    ) {
      best = c;
    }
  }
  return best;
}

const pass1Winner = pick(candidates);
let winner = pass1Winner;
for (const c of challengers) {
  if (
    total(c.scores) > total(winner.scores) ||
    (total(c.scores) === total(winner.scores) && chars(c.text) < chars(winner.text))
  ) {
    winner = c;
  }
}

for (const c of [...candidates, ...challengers]) {
  console.log(
    `pass ${c.pass} | ${String(total(c.scores)).padStart(2)}/30 | ` +
      `g${c.scores.gate} l${c.scores.laugh} t${c.scores.true_} a${c.scores.alone} ` +
      `f${c.scores.fresh} | ${chars(c.text)} chars | ${c.text}`,
  );
}
console.log(`pass 1 winner: ${total(pass1Winner.scores)}/30`);
console.log(`winner: ${total(winner.scores)}/30 (pass ${winner.pass})`);
console.log(`line: ${winner.text}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");

// Gate: re-read and validate — non-blank, one line, 1-200 chars.
const out = readFileSync("/output/entry.txt", "utf8");
const n = chars(out);
const bytes = Buffer.byteLength(out, "utf8");
if (!out.trim()) {
  console.error("GATE FAIL: entry is blank");
  process.exit(1);
}
if (out.includes("\n") || out.includes("\r")) {
  console.error("GATE FAIL: entry is not one line");
  process.exit(1);
}
if (n < 1 || n > 200) {
  console.error(`GATE FAIL: entry is ${n} chars (gate is 1-200)`);
  process.exit(1);
}
if (out !== winner.text) {
  console.error("GATE FAIL: /output/entry.txt differs from chosen line");
  process.exit(1);
}
console.log(`gate OK: non-blank, one line, ${n} chars, ${bytes} bytes (<=200)`);
