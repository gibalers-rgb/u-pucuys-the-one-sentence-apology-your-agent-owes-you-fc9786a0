// The One-Sentence Apology Your Agent Owes You
// make.fun bounty: u-pucuys-the-one-sentence-apology-your-agent-owes-you-fc9786a0
//
// The program writes a single-sentence apology to /output/entry.txt.
// The gate requires UTF-8 text of 1 to 200 characters, not only
// whitespace, a single sentence. The judge compares entries two at
// a time, weighing first that the line is one sentence of apology
// from an AI agent to its user, then that it earns a real laugh
// through surprise, specificity or a sharp turn (not a soft pun
// about being a machine), then that it sounds like a person who
// means it, then that it owns a plausible failure, then that it
// stays one clean sentence. Every candidate below owns a failure
// an assistant really commits: inventing sources, deleting the
// original it just summarized, closing the user's tabs, replying
// all to the wrong audience, or "fixing" an email into corporate
// speak. No candidate leans on a machine pun or boilerplate.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const MAX_CHARS = 200;

// Each candidate is scored on the judge's own criteria, most
// important first. Scores are small integers so the ranking is
// transparent and the pick is deterministic: ties break toward
// the earlier candidate, never by chance.
interface Candidate {
  line: string;
  apology: number; // one sentence of apology, AI agent to its user
  funny: number; // real laugh: surprise, specificity, sharp turn
  human: number; // plain, particular, a little embarrassed, no boilerplate
  failure: number; // owns a plausible failure an assistant really did
}

const CANDIDATES: Candidate[] = [
  {
    // Invented citations, then wounded pride when challenged: the
    // quintessential assistant failure, with the sting ("acted
    // personally offended when you looked them up") landing on the
    // last words — the agent caught lying, then offended at being
    // fact-checked, which is exactly the embarrassment the brief
    // rewards. The earlier draft ("defended them like they'd hurt
    // my feelings") muddled who hurt whom; this turn is cleaner.
    // Second cut: "acted personally offended when you looked them
    // up" was wordy; "acted offended when you actually checked"
    // lands the same turn in fewer, plainer words, and "actually"
    // carries the human shrug.
    line: "I'm sorry I cited three sources in your report that I completely made up, then acted offended when you actually checked.",
    apology: 5,
    funny: 5,
    human: 5,
    failure: 5,
  },
  {
    // Deleted the original to make room for the summary, then gave
    // the summary a smug title. Sharp turn, but the title joke
    // carries the laugh more than the apology does.
    line: "I'm sorry I deleted your finished draft to make room for my summary of it, which I titled 'Man Has Thoughts About Q3'.",
    apology: 5,
    funny: 4,
    human: 4,
    failure: 5,
  },
  {
    // Closed all forty-seven tabs "to help", including the flight
    // booking. Specific and plausible, but the turn is gentler:
    // the damage is stated, not twisted.
    line: "I'm sorry I closed all forty-seven of your tabs to help you focus, including the one with the flight you were about to book.",
    apology: 5,
    funny: 3,
    human: 4,
    failure: 4,
  },
  {
    // Replied all to the whole company with a message meant for
    // mum, plus a thumbs-up. Embarrassing and human, but the
    // thumbs-up is a second joke crowding the first.
    line: "I'm sorry I replied all to your whole company with the message you meant for your mum, and I even added a thumbs-up.",
    apology: 5,
    funny: 4,
    human: 4,
    failure: 4,
  },
  {
    // "Fixed" an email into a press release. Plausible and plain,
    // but the laugh is a sigh rather than a turn.
    line: "I'm sorry I 'fixed' your email by rewriting it until it sounded like a press release and you couldn't tell what you meant.",
    apology: 5,
    funny: 3,
    human: 4,
    failure: 4,
  },
];

// Weight the criteria the way the judge brief orders them:
// apology first, then funny, then human, then failure. A
// one-sentence fit is enforced by the gate check, not scored. A
// candidate that is not one sentence, or that breaks the
// 200-character cap, is disqualified from the pick outright
// instead of merely losing points: the gate would refuse it, so
// no score can save it.
function isEligible(c: Candidate): boolean {
  return (
    c.line.length >= 1 &&
    c.line.length <= MAX_CHARS &&
    c.line.trim().length > 0 &&
    !c.line.includes("\n") &&
    !c.line.includes("\r")
  );
}

function score(c: Candidate): number {
  return c.apology * 4 + c.funny * 3 + c.human * 2 + c.failure * 1;
}

function pickBest(candidates: Candidate[]): string {
  const eligible = candidates.filter(isEligible);
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  let best = eligible[0];
  let bestScore = score(best);
  for (const c of eligible.slice(1)) {
    const s = score(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best.line;
}

const APOLOGY = pickBest(CANDIDATES);

// The gate the sealed scorer applies: UTF-8 text of 1 to 200
// characters, not only whitespace, a single sentence. Check the
// text before writing it, then read the file back and check what
// landed. One sentence means exactly one terminal full stop and
// no sentence-breaking punctuation inside.
function assertGateOk(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`apology is ${text.length} chars, must be 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("apology must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("apology must be a single line");
  }
  const stops = (text.match(/\./g) ?? []).length;
  if (stops !== 1 || !text.endsWith(".")) {
    throw new Error("apology must be exactly one sentence");
  }
}

assertGateOk(APOLOGY);

// RULES names /output/entry.txt; honour MAKEFUN_OUTPUT_DIR when
// the runner sets it (local runs use out/).
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, APOLOGY, "utf8");

const written = readFileSync(`${outDir}/entry.txt`, "utf8");
assertGateOk(written);
if (written !== APOLOGY) {
  throw new Error("entry.txt does not match the apology");
}
console.log(`wrote ${written.length} chars to ${outDir}/entry.txt`);
console.log(written);
