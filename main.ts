// Late-again excuse entry writer.
//
// The contest here is about squeezing a believable excuse for
// being late into exactly one sentence. The gate mirrors that:
// a short character budget, one line only, and a single sentence
// that ends with a full stop, exclamation mark, or question mark.
// Anything longer, split across lines, or trailing off without
// closing punctuation gets rejected before a file is written.

import * as fs from "node:fs";
import * as path from "node:path";

const ENTRY_TEXT: string =
  "I left on time, but my GPS took 'recalculating' personally and we had to work through some things.";

// The limits for this bounty, gathered in one spot so the checks
// below stay easy to audit against the stated rules.
const LIMITS = {
  minChars: 1,
  maxChars: 140,
  sentenceCount: 1,
  allowedEndings: [".", "!", "?"],
} as const;

// Measure length in code points so multi-byte characters are not
// double-counted the way UTF-16 length would count them.
function measureLength(text: string): number {
  return [...text].length;
}

// Count sentence-closing punctuation marks anywhere in the text.
// One closing mark at the very end means one sentence; a second
// mark would mean the excuse has quietly become two sentences.
function countSentenceEndings(text: string): number {
  let found = 0;
  for (const ch of text) {
    if (ch === "." || ch === "!" || ch === "?") {
      found += 1;
    }
  }
  return found;
}

// True only when the final character actually closes the sentence.
// Checking the ending separately from the ending count catches the
// case where a terminator appears mid-text but the line trails off.
function endsWithSentenceTerminator(text: string): boolean {
  const finalChar = text[text.length - 1];
  return LIMITS.allowedEndings.some((ending) => ending === finalChar);
}

// Throw with a plain-language reason whenever the text would not
// survive the bounty gate, rather than writing a doomed entry.
function enforceGate(text: string): void {
  const length = measureLength(text);

  if (length < LIMITS.minChars) {
    throw new Error("the excuse is missing: at least one character is required");
  }
  if (length > LIMITS.maxChars) {
    throw new Error(
      `the excuse is ${length} characters long, over the ${LIMITS.maxChars} allowed`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("the excuse breaks across lines; it has to stay on one line");
  }
  if (text.trim().length === 0) {
    throw new Error("the excuse is blank space; words are required");
  }
  if (countSentenceEndings(text) !== LIMITS.sentenceCount) {
    throw new Error(
      `the excuse must be exactly ${LIMITS.sentenceCount} sentence, found ${countSentenceEndings(text)} sentence ending(s)`,
    );
  }
  if (!endsWithSentenceTerminator(text)) {
    throw new Error("the excuse has to close with a full stop, exclamation, or question mark");
  }
}

function main(): void {
  enforceGate(ENTRY_TEXT);

  const destinationDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  fs.mkdirSync(destinationDir, { recursive: true });

  const filePath = path.join(destinationDir, "entry.txt");
  fs.writeFileSync(filePath, ENTRY_TEXT, "utf8");

  console.log(`entry saved to ${filePath} (${measureLength(ENTRY_TEXT)} characters)`);
}

main();
