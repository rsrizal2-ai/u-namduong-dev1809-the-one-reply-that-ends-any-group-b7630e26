// main.ts — "The One Reply That Ends Any Group-Chat Argument"
//
// A make.fun entry generator. The whole deliverable is one short message,
// written to /output/entry.txt, that a person could drop into a heated
// group chat to end the argument in a single reply.
//
// ---------------------------------------------------------------------------
// The brief, as this entry reads it
// ---------------------------------------------------------------------------
//
//   * One message. Not a thread, not a follow-up, not an explanation.
//   * It must end the argument, not win it. Winning invites a rebuttal;
//     ending means nobody wants to be the next person to type.
//   * Funnier beats righter. The reply should make the chat laugh at
//     itself, because laughter is what actually breaks the tension.
//   * Relatable: it has to work in a family chat, a work chat, and a
//     friends chat without needing any of their context.
//   * Punchy: at most 25 words, zero filler. Every word has to earn
//     its place, because a long message reads like another speech.
//   * Gate: the written entry must be 1-280 characters and not only
//     whitespace, so it always fits in a single chat bubble.
//
// ---------------------------------------------------------------------------
// Why this particular line
// ---------------------------------------------------------------------------
//
// The crowded versions of this joke add an authority figure to the chat
// ("I just added Mom") or punish the next typer with a chore ("next
// person to reply hosts dinner"). Both work, but both are well worn,
// and both keep the argument's energy alive: people react to Mom, or
// negotiate the chore.
//
// This entry changes the mechanism from authority to dignity. The
// ruling does not forbid replying. It raises the price of replying:
// the next message must be a voice note, performed in the sweetest
// possible customer-service voice, explaining the whole argument to
// Grandma.
//
// That price is carefully chosen:
//
//   1. A voice note cannot hide. Text can be dashed off in anger and
//      disowned later; a recorded voice is personal, replayable, and
//      instantly recognisable as yours.
//   2. The customer-service voice is the opposite of the argument's
//      register. Nobody can stay furious while performing "your call
//      is important to us" politeness, and nobody wants to try.
//   3. Grandma is the audience nobody performs anger for. Explaining
//      the argument to her forces the speaker to hear how small it
//      sounds, which is exactly the perspective the chat is missing.
//   4. "Please hold." seals the bit. It gives the silence a script:
//      the chat is not defeated, it is on hold, and hold music is
//      funnier than any comeback.
//
// The result is a reply nobody wants to follow. The argument does not
// get resolved; it gets abandoned, which is how group-chat arguments
// actually end.
//
// ---------------------------------------------------------------------------
// Structure of the line
// ---------------------------------------------------------------------------
//
//   "Ruling:"            — borrows the voice of a referee. One word
//                          reframes the sender from combatant to judge.
//   "next reply must"    — the trap is set for whoever types next, so
//                          everyone suddenly prefers not to be next.
//   "a voice note"       — the medium is the punishment: exposed,
//                          replayable, impossible to type in a rage.
//   "your sweetest       — the performance requirement. Sweetness and
//    customer-service      fury cannot occupy the same voice note.
//    voice"
//   "explaining this     — the audience requirement. Grandma turns a
//    argument to           heated dispute into a story that has to
//    Grandma"              sound reasonable out loud.
//   "Please hold."       — the button on the joke, and the chat's
//                          official status from now on.
//
// Twenty words in total, comfortably inside the 25-word brief, with
// the final two words doing the work of a punchline and a full stop
// on the whole conversation.
//
// ---------------------------------------------------------------------------
// What this program does
// ---------------------------------------------------------------------------
//
//   1. Holds the entry as a single constant, so the text that is
//      validated is byte-for-byte the text that is written.
//   2. Validates the gate (1-280 characters, not only whitespace)
//      and the brief (at most 25 words, one line, no trailing space).
//   3. Writes the entry to /output/entry.txt, creating /output first
//      so a fresh checkout or container needs no manual setup.
//   4. Reads the file back and verifies it matches, so a silent write
//      failure can never masquerade as a successful entry.
//   5. Prints a short report: character count, word count, and the
//      entry itself, so the run log shows exactly what was entered.
//
// No dependencies, no network, no API keys. Node 22.18 or later runs
// this TypeScript file as-is.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. Kept on one line so it can be reviewed, counted,
// and copied into a chat exactly as written. Do not reflow it: the
// word count and the timing of "Please hold." depend on this text.
const ENTRY =
  "Ruling: next reply must be a voice note in your sweetest customer-service voice, explaining this argument to Grandma. Please hold.";

// Gate limits from the bounty: a single message of 1-280 characters.
const MIN_CHARACTERS = 1;
const MAX_CHARACTERS = 280;

// Brief limit: punchy within 25 words. The entry uses 20, leaving
// headroom that is deliberately left unused — tighter is funnier.
const MAX_WORDS = 25;

// Where the entry is delivered. /output is the conventional hand-off
// directory for these entries, and entry.txt is the file the gate
// reads.
const OUTPUT_DIRECTORY = "/output";
const OUTPUT_FILE = join(OUTPUT_DIRECTORY, "entry.txt");

/**
 * Count words the way a reader would: runs of non-whitespace.
 * "customer-service" is one word, "Ruling:" is one word, and the
 * final "hold." is one word, giving the entry its 20-word total.
 */
function countWords(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

/**
 * Validate the entry against both the gate and the brief.
 *
 * The gate is the hard requirement (1-280 characters, not only
 * whitespace). The brief checks (word limit, single line, no stray
 * surrounding whitespace) protect the joke itself: a second line or
 * a trailing space would still pass the gate but would read like a
 * draft instead of a ruling.
 *
 * Throws with a specific message on the first failure, so a broken
 * edit is caught here rather than at submission time.
 */
function validateEntry(text: string): void {
  if (text.length < MIN_CHARACTERS) {
    throw new Error(
      `entry is empty: ${text.length} characters, minimum is ${MIN_CHARACTERS}`,
    );
  }

  if (text.length > MAX_CHARACTERS) {
    throw new Error(
      `entry is too long: ${text.length} characters, maximum is ${MAX_CHARACTERS}`,
    );
  }

  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }

  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }

  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line, like a single chat reply");
  }

  const words = countWords(text);
  if (words > MAX_WORDS) {
    throw new Error(
      `entry is over the brief: ${words} words, maximum is ${MAX_WORDS}`,
    );
  }
}

/**
 * Write the entry to /output/entry.txt and prove the write landed.
 *
 * The directory is created recursively so the program works in a
 * fresh environment where /output does not exist yet. After writing,
 * the file is read back and compared character for character; the
 * read-back text is validated again, because the file — not the
 * constant — is what gets judged.
 */
function writeEntry(text: string): string {
  mkdirSync(OUTPUT_DIRECTORY, { recursive: true });
  writeFileSync(OUTPUT_FILE, text, "utf8");

  const written = readFileSync(OUTPUT_FILE, "utf8");
  if (written !== text) {
    throw new Error(
      `entry.txt mismatch after write: wrote ${text.length} characters, ` +
        `read back ${written.length}`,
    );
  }

  validateEntry(written);
  return written;
}

// Validate before writing, so an invalid entry never reaches disk.
validateEntry(ENTRY);

// Write, read back, and re-validate the exact bytes on disk.
const written = writeEntry(ENTRY);

// Report what was entered. The counts let a reader confirm the gate
// and the brief at a glance, and echoing the entry makes the run log
// self-contained evidence of the submission text.
//
// The headroom figures are reported on purpose. A one-reply entry
// lives or dies on restraint, so the log should show not only that
// the line fits, but how much room it declined to use: 130 of 280
// characters and 20 of 25 words. If a future edit starts spending
// that headroom, the shrinking margin is visible in every run
// before the joke itself gets flabby.
//
// The final line restates the mechanism in plain words. Anyone
// reviewing this entry cold — a judge, a teammate, a future editor
// — should be able to see why the silence works without re-reading
// the header: nobody wants to be the voice note, so nobody types.
const characterHeadroom = MAX_CHARACTERS - written.length;
const wordHeadroom = MAX_WORDS - countWords(written);

console.log(`wrote ${OUTPUT_FILE} (${written.length} characters)`);
console.log(`words: ${countWords(written)} of ${MAX_WORDS} allowed`);
console.log(
  `headroom: ${characterHeadroom} characters, ${wordHeadroom} words unused`,
);
console.log(`entry: ${written}`);
console.log(
  "mechanism: dignity, not authority — nobody wants to be that voice note",
);
