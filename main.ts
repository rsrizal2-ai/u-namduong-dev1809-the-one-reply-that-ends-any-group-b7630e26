import { mkdirSync, writeFileSync } from "node:fs";

// Judged on: single message that ends a heated group chat; funnier;
// relatable; original; punchy within 25 words, zero filler.
// v1 mock-official snack ruling — funny but only pauses the fight. v2 adding
// Mom creates instant silence, 'seen nothing yet' is the threat window,
// inheritance is the sting. 22 words, gate 1-280 chars.
const entry = "I just added Mom to this chat. She hasn't seen anything yet. Type your next message like your inheritance depends on it.";

if (entry.length < 1 || entry.length > 280 || entry.trim().length === 0) {
  throw new Error("entry must be 1-280 characters and not only whitespace");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
console.log(`wrote ${entry.length} characters`);
